import { Router, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { env } from '../../config/env.js';
import { query } from '../../db/index.js';
import { StaffUser } from '../../types/index.js';

export const demoRouter = Router();

// 1. Verify Demo Coupon Code (Customer QR & General Access)
const verifySchema = z.object({
  code: z.string().min(1, 'Coupon code is required').trim(),
  restaurantSlug: z.string().optional().default('demo')
});

demoRouter.post('/verify', async (req: Request, res: Response) => {
  try {
    const parse = verifySchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Coupon code is required.' });
      return;
    }

    const { code, restaurantSlug } = parse.data;

    const sql = `
      SELECT 
        dac.*,
        r.id as resto_id,
        r.slug as resto_slug,
        r.name as resto_name,
        r.status as resto_status
      FROM demo_access_codes dac
      JOIN restaurants r ON r.id = dac.restaurant_id
      WHERE UPPER(dac.code) = UPPER($1)
        AND r.slug = $2
        AND r.status != 'deleted'
      LIMIT 1;
    `;

    const result = await query(sql, [code, restaurantSlug.toLowerCase()]);

    if (result.rows.length === 0) {
      res.status(404).json({
        valid: false,
        error: 'INVALID_CODE',
        message: 'Invalid demo coupon code. Please check your code or request a new one from DevAdmin.'
      });
      return;
    }

    const record = result.rows[0];

    if (record.is_revoked) {
      res.status(403).json({
        valid: false,
        error: 'REVOKED_CODE',
        message: 'This demo pass has been revoked by the administrator.'
      });
      return;
    }

    const expiresAt = new Date(record.expires_at);
    const now = new Date();

    if (now >= expiresAt) {
      res.status(403).json({
        valid: false,
        error: 'EXPIRED_CODE',
        message: 'This demo coupon code has expired. Access is limited to the configured duration.'
      });
      return;
    }

    const remainingSeconds = Math.max(0, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));

    res.json({
      valid: true,
      code: record.code,
      label: record.label || 'Demo Access Pass',
      durationMinutes: record.duration_minutes,
      expiresAt: record.expires_at,
      remainingSeconds,
      restaurant: {
        id: record.resto_id,
        slug: record.resto_slug,
        name: record.resto_name
      }
    });
  } catch (err: any) {
    console.error('Demo code verify error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to verify demo pass.' });
  }
});

// 2. Demo Staff 1-Click Login (Role selection with valid coupon code)
const demoStaffLoginSchema = z.object({
  code: z.string().min(1, 'Coupon code is required').trim(),
  role: z.enum(['manager', 'waiter', 'kitchen', 'service']),
  restaurantSlug: z.string().optional().default('demo')
});

demoRouter.post('/staff-login', async (req: Request, res: Response) => {
  try {
    const parse = demoStaffLoginSchema.safeParse(req.body);
    if (!parse.success) {
      res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Invalid login payload.' });
      return;
    }

    const { code, role, restaurantSlug } = parse.data;

    // 1. Verify coupon code
    const codeRes = await query(
      `SELECT dac.*, r.id as resto_id, r.name as resto_name, r.slug as resto_slug
       FROM demo_access_codes dac
       JOIN restaurants r ON r.id = dac.restaurant_id
       WHERE UPPER(dac.code) = UPPER($1)
         AND r.slug = $2
         AND r.status = 'active'
       LIMIT 1`,
      [code, restaurantSlug.toLowerCase()]
    );

    if (codeRes.rows.length === 0) {
      res.status(401).json({
        error: 'INVALID_CODE',
        message: 'Invalid demo coupon code.'
      });
      return;
    }

    const dac = codeRes.rows[0];

    if (dac.is_revoked) {
      res.status(403).json({
        error: 'REVOKED_CODE',
        message: 'This demo pass has been revoked by the administrator.'
      });
      return;
    }

    const expiresAt = new Date(dac.expires_at);
    const now = new Date();

    if (now >= expiresAt) {
      res.status(403).json({
        error: 'EXPIRED_CODE',
        message: 'This demo coupon code has expired.'
      });
      return;
    }

    // 2. Find matching staff user for role in this demo restaurant
    // If role is 'service', resolve to waiter staff (who has permissions on both waiter floor and kitchen routes)
    const targetRole = role === 'service' ? 'waiter' : role;
    const staffRes = await query<StaffUser>(
      `SELECT id, restaurant_id, email, full_name, role, is_active
       FROM staff_users
       WHERE restaurant_id = $1 AND role = $2 AND is_active = true
       ORDER BY created_at ASC
       LIMIT 1`,
      [dac.resto_id, targetRole]
    );

    if (staffRes.rows.length === 0) {
      res.status(404).json({
        error: 'STAFF_ROLE_NOT_FOUND',
        message: `No active staff account configured for role "${role}" in this demo restaurant.`
      });
      return;
    }

    const staff = staffRes.rows[0];
    const remainingSeconds = Math.max(60, Math.floor((expiresAt.getTime() - now.getTime()) / 1000));

    // 3. Issue JWT with remaining demo seconds
    const token = jwt.sign(
      {
        userId: staff.id,
        restaurantId: dac.resto_id,
        role: staff.role,
        email: staff.email,
        fullName: role === 'service' ? 'Floor & Kitchen Staff' : staff.full_name,
        demoCode: dac.code
      },
      env.SESSION_SECRET,
      { expiresIn: remainingSeconds }
    );

    res.json({
      token,
      user: {
        id: staff.id,
        restaurantId: dac.resto_id,
        restaurantName: dac.resto_name,
        email: staff.email,
        fullName: role === 'service' ? 'Floor & Kitchen Staff' : staff.full_name,
        role: staff.role
      },
      demoPass: {
        code: dac.code,
        label: dac.label,
        durationMinutes: dac.duration_minutes,
        expiresAt: dac.expires_at,
        remainingSeconds
      }
    });
  } catch (err: any) {
    console.error('Demo staff login error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to authenticate demo staff.' });
  }
});
