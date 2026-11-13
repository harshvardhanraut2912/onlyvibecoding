import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { resolveTenant } from '../../middleware/tenant.js';
import { requireStaff } from '../../middleware/auth.js';
import { query, withTransaction } from '../../db/index.js';
import { WALKIN_PHONE_E164, WALKIN_CUSTOMER_NAME, syncSessionBill } from '../billing/billing.utils.js';

// Allowed water bottle prices (paise) a waiter can choose: free, Rs 15 or Rs 20
const WATER_PRICES_PAISE = [0, 1500, 2000];
const LIVE_SESSION_STATUSES = ['open', 'bill_requested', 'bill_generated'];

// Adds a priced water bottle to the table's bill as an already-served item (no kitchen ticket).
async function addWaterBottleToBill(
  client: any,
  restaurantId: string,
  staffId: string | null,
  sessionId: string,
  tableId: string,
  pricePaise: number,
  quantity: number
): Promise<any> {
  
  // Attach to the guest already on this table session, else the walk-in guest
  let customerId: string;
  let phoneSnapshot: string;
  const prev = await client.query(
    `SELECT o.customer_id, o.customer_phone_snapshot FROM orders o
     WHERE o.table_session_id = $1 AND o.restaurant_id = $2
     ORDER BY o.created_at ASC LIMIT 1`,
    [sessionId, restaurantId]
  );
  if (prev.rows.length > 0) {
    customerId = prev.rows[0].customer_id;
    phoneSnapshot = prev.rows[0].customer_phone_snapshot;
  } else {
    phoneSnapshot = WALKIN_PHONE_E164;
    const walkIn = await client.query(
      `INSERT INTO customers (restaurant_id, phone_e164, name)
       VALUES ($1, $2, $3)
       ON CONFLICT (restaurant_id, phone_e164) DO UPDATE SET phone_e164 = EXCLUDED.phone_e164
       RETURNING id`,
      [restaurantId, phoneSnapshot, WALKIN_CUSTOMER_NAME]
    );
    customerId = walkIn.rows[0].id;
  }

  const countRes = await client.query(
    `SELECT COUNT(*) FROM orders WHERE restaurant_id = $1 AND created_at >= CURRENT_DATE`,
    [restaurantId]
  );
  const orderNumber = `#${100 + parseInt(countRes.rows[0].count, 10) + 1}`;
  const rawToken = crypto.randomBytes(24).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  const total = pricePaise * quantity;

  const orderRes = await client.query(
    `INSERT INTO orders
      (restaurant_id, order_number, order_type, table_session_id, table_id, customer_id,
       customer_phone_snapshot, status, access_token_hash, subtotal_paise, notes, created_by_staff_id)
     VALUES ($1, $2, 'dine_in', $3, $4, $5, $6, 'served', $7, $8, 'Water bottle', $9)
     RETURNING *`,
    [restaurantId, orderNumber, sessionId, tableId, customerId, phoneSnapshot, tokenHash, total, staffId]
  );
  const order = orderRes.rows[0];

  await client.query(
    `INSERT INTO order_items (order_id, menu_item_id, variant_id, name_snapshot, variant_name_snapshot, unit_price_paise, quantity, total_price_paise)
     VALUES ($1, NULL, NULL, 'Water Bottle', NULL, $2, $3, $4)`,
    [order.id, pricePaise, quantity, total]
  );

  await client.query(
    `UPDATE dining_tables SET status = 'occupied' WHERE id = $1 AND restaurant_id = $2`,
    [tableId, restaurantId]
  );

  // Keep the table's single bill in step (unpaid bill grows; paid bill only the new bottle is unpaid)
  await syncSessionBill(client, restaurantId, sessionId);
  return order;
}

// Finds the table's live session, or opens one (same rules as the customer flow)
async function resolveLiveSession(restaurantId: string, tableId: string): Promise<string | undefined> {
  const live = await query(
    `SELECT id FROM table_sessions
     WHERE restaurant_id = $1 AND table_id = $2 AND status = ANY($3)
     ORDER BY opened_at DESC LIMIT 1`,
    [restaurantId, tableId, LIVE_SESSION_STATUSES]
  );
  if (live.rows.length > 0) return live.rows[0].id;
  await query(
    `UPDATE table_sessions SET status = 'closed', closed_at = COALESCE(closed_at, now())
     WHERE restaurant_id = $1 AND table_id = $2 AND status != 'closed'`,
    [restaurantId, tableId]
  );
  const created = await query(
    `INSERT INTO table_sessions (restaurant_id, table_id, status)
     VALUES ($1, $2, 'open')
     ON CONFLICT (restaurant_id, table_id) WHERE status != 'closed' DO NOTHING
     RETURNING id`,
    [restaurantId, tableId]
  );
  if (created.rows.length > 0) return created.rows[0].id;
  const again = await query(
    `SELECT id FROM table_sessions
     WHERE restaurant_id = $1 AND table_id = $2 AND status = ANY($3)
     ORDER BY opened_at DESC LIMIT 1`,
    [restaurantId, tableId, LIVE_SESSION_STATUSES]
  );
  return again.rows[0]?.id;
}

export const serviceRequestsRouter = Router();

// Customer creates service request (water, cutlery, waiter, bill, cleaning)
serviceRequestsRouter.post('/customer', resolveTenant, async (req: Request, res: Response) => {
  let { table_id, table_session_id, order_id, request_type = 'waiter', notes } = req.body;
  const restaurant = req.restaurant!;

  if (order_id && (!table_id || !table_session_id)) {
    const oRes = await query(
      'SELECT table_id, table_session_id FROM orders WHERE id = $1 AND restaurant_id = $2',
      [order_id, restaurant.id]
    );
    if (oRes.rows.length > 0) {
      table_id = table_id || oRes.rows[0].table_id;
      table_session_id = table_session_id || oRes.rows[0].table_session_id;
    }
  }

  // Guests may call for water before placing any order (no session yet): use the table's
  // live session, or open one, exactly like the order service does.
  if (table_id && !table_session_id) {
    try {
      const live = await query(
        `SELECT id FROM table_sessions
         WHERE restaurant_id = $1 AND table_id = $2 AND status = ANY($3)
         ORDER BY opened_at DESC LIMIT 1`,
        [restaurant.id, table_id, LIVE_SESSION_STATUSES]
      );
      if (live.rows.length > 0) {
        table_session_id = live.rows[0].id;
      } else {
        await query(
          `UPDATE table_sessions SET status = 'closed', closed_at = COALESCE(closed_at, now())
           WHERE restaurant_id = $1 AND table_id = $2 AND status != 'closed'`,
          [restaurant.id, table_id]
        );
        const created = await query(
          `INSERT INTO table_sessions (restaurant_id, table_id, status)
           VALUES ($1, $2, 'open')
           ON CONFLICT (restaurant_id, table_id) WHERE status != 'closed' DO NOTHING
           RETURNING id`,
          [restaurant.id, table_id]
        );
        if (created.rows.length > 0) {
          table_session_id = created.rows[0].id;
        } else {
          const again = await query(
            `SELECT id FROM table_sessions
             WHERE restaurant_id = $1 AND table_id = $2 AND status = ANY($3)
             ORDER BY opened_at DESC LIMIT 1`,
            [restaurant.id, table_id, LIVE_SESSION_STATUSES]
          );
          table_session_id = again.rows[0]?.id;
        }
      }
    } catch (err) {
      console.error('Resolve table session for service request failed:', err);
    }
  }

  if (!table_id || !table_session_id || !request_type) {
    res.status(400).json({ error: 'MISSING_FIELDS', message: 'Table, session, and request type are required.' });
    return;
  }

  // Do not stack identical pending requests from the same table (double taps)
  // (water bottles are exempt: a table may ask for as many bottles as it likes)
  const dup = request_type === 'water'
    ? { rows: [] as any[] }
    : await query(
        `SELECT * FROM service_requests
         WHERE restaurant_id = $1 AND table_id = $2 AND request_type = $3 AND status = 'pending'
         ORDER BY created_at DESC LIMIT 1`,
        [restaurant.id, table_id, request_type]
      );
  if (dup.rows.length > 0) {
    res.status(200).json({ request: dup.rows[0], duplicate: true });
    return;
  }

  if (!['water', 'cutlery', 'waiter', 'bill', 'cleaning', 'other'].includes(request_type)) {
    res.status(400).json({ error: 'INVALID_REQUEST_TYPE', message: 'Invalid request type.' });
    return;
  }

  try {
    const result = await query(
      `INSERT INTO service_requests (restaurant_id, table_session_id, table_id, request_type, notes, status)
       VALUES ($1, $2, $3, $4, $5, 'pending')
       RETURNING *`,
      [restaurant.id, table_session_id, table_id, request_type, notes || (request_type === 'water' ? 'Water bottle' : 'Customer called waiter')]
    );

    res.status(201).json({ request: result.rows[0] });
  } catch (err: any) {
    console.error('Create service request error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to submit service request.' });
  }
});

// Waiter lists active service requests
serviceRequestsRouter.get('/waiter', resolveTenant, requireStaff(['waiter', 'manager']), async (req: Request, res: Response) => {
  const restaurant = req.restaurant!;

  try {
    const result = await query(
      `SELECT sr.*, dt.table_number 
       FROM service_requests sr
       JOIN dining_tables dt ON dt.id = sr.table_id
       WHERE sr.restaurant_id = $1 AND sr.status = 'pending'
       ORDER BY sr.created_at ASC`,
      [restaurant.id]
    );

    res.json({ requests: result.rows });
  } catch (err: any) {
    console.error('Fetch service requests error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to fetch service requests.' });
  }
});

// Waiter resolves service request
serviceRequestsRouter.patch('/waiter/:id/resolve', resolveTenant, requireStaff(['waiter', 'manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const restaurant = req.restaurant!;

  try {
    const result = await query(
      `UPDATE service_requests 
       SET status = 'resolved', resolved_at = now(), resolved_by_staff_id = $1
       WHERE id = $2 AND restaurant_id = $3
       RETURNING *`,
      [req.staff?.userId, id, restaurant.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Service request not found.' });
      return;
    }

    res.json({ request: result.rows[0] });
  } catch (err: any) {
    console.error('Resolve service request error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to resolve service request.' });
  }
});

// Waiter serves a water bottle request: free, or Rs 15 / Rs 20.
// A priced bottle is added to the table's bill automatically (as an already-served item,
// no kitchen ticket), so it shows in the running bill, receipt and final total.
serviceRequestsRouter.post('/waiter/:id/water', resolveTenant, requireStaff(['waiter', 'manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const restaurant = req.restaurant!;
  const pricePaise = Number(req.body?.price_paise ?? 0);
  const quantity = Math.max(1, Math.min(20, parseInt(String(req.body?.quantity ?? 1), 10) || 1));

  if (!WATER_PRICES_PAISE.includes(pricePaise)) {
    res.status(400).json({ error: 'INVALID_PRICE', message: 'Water bottle price must be Free, Rs 15 or Rs 20.' });
    return;
  }

  try {
    const result = await withTransaction(async (client) => {
      const reqRes = await client.query(
        `SELECT * FROM service_requests WHERE id = $1 AND restaurant_id = $2 FOR UPDATE`,
        [id, restaurant.id]
      );
      if (reqRes.rows.length === 0) throw Object.assign(new Error('Service request not found.'), { status: 404 });
      const sr = reqRes.rows[0];
      if (sr.status === 'resolved') {
        return { request: sr, order: null, already: true };
      }

      let order: any = null;
      if (pricePaise > 0) {
        order = await addWaterBottleToBill(client, restaurant.id, req.staff?.userId || null, sr.table_session_id, sr.table_id, pricePaise, quantity);
      }

      const upd = await client.query(
        `UPDATE service_requests
         SET status = 'resolved', resolved_at = now(), resolved_by_staff_id = $1,
             notes = $2
         WHERE id = $3 RETURNING *`,
        [
          req.staff?.userId || null,
          pricePaise > 0
            ? `Water bottle x${quantity} - Rs ${(pricePaise / 100).toFixed(0)} each (added to bill)`
            : `Water bottle x${quantity} - free`,
          id
        ]
      );
      return { request: upd.rows[0], order, already: false };
    });

    res.json({
      request: result.request,
      billed: !!result.order,
      order_id: result.order?.id || null
    });
  } catch (err: any) {
    if (err?.status === 404) {
      res.status(404).json({ error: 'NOT_FOUND', message: err.message });
      return;
    }
    console.error('Serve water request error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to add water bottle.' });
  }
});

// Waiter adds a water bottle straight from the "Add Items" popup (no guest request needed).
// Free bottles are only acknowledged; Rs 15 / Rs 20 bottles go on the table's bill.
serviceRequestsRouter.post('/waiter/table/:tableId/water', resolveTenant, requireStaff(['waiter', 'manager']), async (req: Request, res: Response) => {
  const tableId = String(req.params.tableId);
  const restaurant = req.restaurant!;
  const pricePaise = Number(req.body?.price_paise ?? 0);
  const quantity = Math.max(1, Math.min(20, parseInt(String(req.body?.quantity ?? 1), 10) || 1));

  if (!WATER_PRICES_PAISE.includes(pricePaise)) {
    res.status(400).json({ error: 'INVALID_PRICE', message: 'Water bottle price must be Free, Rs 15 or Rs 20.' });
    return;
  }

  try {
    const tbl = await query('SELECT id FROM dining_tables WHERE id = $1 AND restaurant_id = $2', [tableId, restaurant.id]);
    if (tbl.rows.length === 0) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Table not found.' });
      return;
    }

    const sessionId = pricePaise > 0 ? await resolveLiveSession(restaurant.id, tableId) : undefined;
    if (pricePaise > 0 && !sessionId) {
      res.status(500).json({ error: 'SERVER_ERROR', message: 'Could not open a session for this table.' });
      return;
    }

    let orderId: string | null = null;
    if (pricePaise > 0) {
      const order = await withTransaction((client) =>
        addWaterBottleToBill(client, restaurant.id, req.staff?.userId || null, sessionId!, tableId, pricePaise, quantity)
      );
      orderId = order?.id || null;
    }

    res.json({ billed: pricePaise > 0, order_id: orderId, table_session_id: sessionId || null });
  } catch (err) {
    console.error('Waiter add water error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to add water bottle.' });
  }
});
