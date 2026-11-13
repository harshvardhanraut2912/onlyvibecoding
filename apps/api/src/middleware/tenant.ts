import { Request, Response, NextFunction } from 'express';
import { query } from '../db/index.js';
import { Restaurant, RestaurantSettings } from '../types/index.js';

// ---- In-memory tenant cache (per warm serverless instance) ----------------
// Tenant + settings rarely change. Without this, EVERY request (including the 4s polling
// calls) spent 3-4 sequential database round trips just to find out which restaurant it is.
const TENANT_TTL_MS = 30_000;
const tenantCache = new Map<string, { at: number; restaurant: Restaurant; settings: RestaurantSettings }>();

export function clearTenantCache(): void {
  tenantCache.clear();
}

export async function resolveTenant(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const customId = req.headers['x-restaurant-id'] as string;
    const customSlug = (req.headers['x-restaurant-slug'] || req.query.resto) as string;
    const hostHeader = (req.headers['x-forwarded-host'] || req.headers.host || req.hostname || '') as string;
    const hostClean = hostHeader.split(':')[0].toLowerCase();

    // Fast path: serve tenant + settings from memory
    const cacheKey = `${hostClean}|${customSlug || ''}|${customId || ''}`;
    const hit = tenantCache.get(cacheKey);
    if (hit && Date.now() - hit.at < TENANT_TTL_MS) {
      if (hit.restaurant.status === 'suspended') {
        res.status(403).json({
          error: 'RESTAURANT_SUSPENDED',
          message: `Service for "${hit.restaurant.name}" is temporarily suspended. Please contact management.`
        });
        return;
      }
      req.restaurant = hit.restaurant;
      req.restaurantSettings = hit.settings;
      next();
      return;
    }

    let restaurant: Restaurant | null = null;

    // 1. Authoritative Host & Subdomain Matching FIRST
    if (hostClean) {
      // Direct primary_domain match (e.g. "urbancrust.localhost", "royalspice.localhost", or production FQDN)
      let result = await query<Restaurant>('SELECT * FROM restaurants WHERE primary_domain = $1 AND status != \'deleted\'', [hostClean]);
      if (result.rows.length > 0) {
        restaurant = result.rows[0];
      } else {
        const isTunnelOrGeneric = 
          hostClean.includes('trycloudflare.com') ||
          hostClean.includes('loca.lt') ||
          hostClean.includes('ngrok') ||
          hostClean.includes('serveo.net') ||
          hostClean.includes('pinggy') ||
          hostClean.endsWith('.vercel.app') ||
          /^\d+\.\d+\.\d+\.\d+$/.test(hostClean);

        if (!isTunnelOrGeneric) {
          // Subdomain extraction e.g. "urbancrust.localhost" -> "urbancrust"
          const parts = hostClean.split('.');
          const minParts = hostClean.endsWith('localhost') ? 2 : 3;
          if (parts.length >= minParts && parts[0] !== 'www' && parts[0] !== 'localhost') {
            const subSlug = parts[0];
            result = await query<Restaurant>('SELECT * FROM restaurants WHERE slug = $1 AND status != \'deleted\'', [subSlug]);
            if (result.rows.length > 0) {
              restaurant = result.rows[0];
            }
          }
        }
      }
    }

    // 2. Header or query param matching if no domain-level tenant resolved
    if (!restaurant && customSlug) {
      const result = await query<Restaurant>('SELECT * FROM restaurants WHERE slug = $1 AND status != \'deleted\'', [customSlug.toLowerCase()]);
      if (result.rows.length > 0) {
        restaurant = result.rows[0];
      }
    }

    if (!restaurant && customId) {
      const result = await query<Restaurant>('SELECT * FROM restaurants WHERE id = $1 AND status != \'deleted\'', [customId]);
      if (result.rows.length > 0) {
        restaurant = result.rows[0];
      }
    }

    // 3. Fallback for root development on bare localhost or generic tunnel
    if (!restaurant) {
      const countRes = await query<Restaurant>(
        `SELECT * FROM restaurants 
         WHERE status != 'deleted' 
         ORDER BY CASE WHEN slug = 'royalspice' THEN 0 ELSE 1 END, created_at ASC 
         LIMIT 1`
      );
      if (countRes.rows.length > 0) {
        restaurant = countRes.rows[0];
      }
    }

    if (!restaurant) {
      res.status(404).json({
        error: 'RESTAURANT_NOT_FOUND',
        message: 'No active restaurant found for this domain or identifier.'
      });
      return;
    }

    // Check restaurant status (Pausing/Suspended capability requested by user)
    if (restaurant.status === 'suspended') {
      res.status(403).json({
        error: 'RESTAURANT_SUSPENDED',
        message: `Service for "${restaurant.name}" is temporarily suspended. Please contact management.`
      });
      return;
    }

    if (restaurant.status === 'deleted') {
      res.status(404).json({
        error: 'RESTAURANT_DELETED',
        message: 'This restaurant is no longer available.'
      });
      return;
    }

    // Load restaurant settings
    const settingsRes = await query<RestaurantSettings>(
      'SELECT * FROM restaurant_settings WHERE restaurant_id = $1',
      [restaurant.id]
    );

    req.restaurant = restaurant;
    req.restaurantSettings = settingsRes.rows[0] || {
      restaurant_id: restaurant.id,
      tax_rate_percent: 5.0,
      service_charge_percent: 0.0,
      packaging_charge_paise: 0,
      dine_in_enabled: true,
      takeaway_enabled: true,
      auto_accept_orders: false,
      loyalty_enabled: true,
      loyalty_earn_ratio: 1.0
    };

    tenantCache.set(cacheKey, { at: Date.now(), restaurant, settings: req.restaurantSettings as RestaurantSettings });
    next();
  } catch (err: any) {
    const dbDown = ['ECONNREFUSED', 'ENOTFOUND', 'ENETUNREACH', 'ETIMEDOUT', 'EHOSTUNREACH'].includes(err?.code);
    console.error('Tenant resolution error:', dbDown ? `${err.code} - database unreachable (check DATABASE_URL)` : err);
    if (dbDown) {
      res.status(503).json({ error: 'DATABASE_UNAVAILABLE', message: 'Database is unreachable. Check DATABASE_URL.' });
      return;
    }
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to resolve restaurant tenant.' });
  }
}
