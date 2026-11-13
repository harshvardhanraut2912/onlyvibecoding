import { Router, Request, Response } from 'express';
import { z } from 'zod';
import crypto from 'crypto';
import { resolveTenant } from '../../middleware/tenant.js';
import { requireStaff } from '../../middleware/auth.js';
import { query, withTransaction, supabase } from '../../db/index.js';

export const menuRouter = Router();

/** Assemble hierarchical categories -> items -> variants & modifier groups for a tenant. */
async function fetchMenuTree(restaurantId: string, includeInactiveCategories: boolean) {
  const catFilter = includeInactiveCategories ? '' : 'AND is_active = true';
  const categoriesRes = await query(
    `SELECT * FROM menu_categories 
     WHERE restaurant_id = $1 ${catFilter}
     ORDER BY sort_order ASC, name ASC`,
    [restaurantId]
  );

  const itemsRes = await query(
    `SELECT * FROM menu_items 
     WHERE restaurant_id = $1 
     ORDER BY sort_order ASC, name ASC`,
    [restaurantId]
  );

  const variantsRes = await query(
    `SELECT * FROM menu_variants 
     WHERE restaurant_id = $1 AND is_available = true 
     ORDER BY price_paise ASC`,
    [restaurantId]
  );

  const modGroupsRes = await query(
    `SELECT mg.*, mimg.menu_item_id 
     FROM modifier_groups mg
     JOIN menu_item_modifier_groups mimg ON mimg.modifier_group_id = mg.id
     WHERE mg.restaurant_id = $1`,
    [restaurantId]
  );

  const modifiersRes = await query(
    `SELECT * FROM modifiers 
     WHERE restaurant_id = $1 AND is_available = true 
     ORDER BY price_paise ASC`,
    [restaurantId]
  );

  const itemsByCategoryId: Record<string, any[]> = {};
  const variantsByItemId: Record<string, any[]> = {};
  const modGroupsByItemId: Record<string, any[]> = {};
  const modifiersByGroupId: Record<string, any[]> = {};

  for (const m of modifiersRes.rows) {
    if (!modifiersByGroupId[m.modifier_group_id]) modifiersByGroupId[m.modifier_group_id] = [];
    modifiersByGroupId[m.modifier_group_id].push(m);
  }

  for (const mg of modGroupsRes.rows) {
    if (!modGroupsByItemId[mg.menu_item_id]) modGroupsByItemId[mg.menu_item_id] = [];
    modGroupsByItemId[mg.menu_item_id].push({
      ...mg,
      modifiers: modifiersByGroupId[mg.id] || []
    });
  }

  for (const v of variantsRes.rows) {
    if (!variantsByItemId[v.menu_item_id]) variantsByItemId[v.menu_item_id] = [];
    variantsByItemId[v.menu_item_id].push(v);
  }

  for (const item of itemsRes.rows) {
    if (!itemsByCategoryId[item.category_id]) itemsByCategoryId[item.category_id] = [];
    itemsByCategoryId[item.category_id].push({
      ...item,
      variants: variantsByItemId[item.id] || [],
      modifier_groups: modGroupsByItemId[item.id] || []
    });
  }

  return categoriesRes.rows.map((cat) => ({
    ...cat,
    items: itemsByCategoryId[cat.id] || []
  }));
}

// ==========================================
// PUBLIC MENU (For Customer QR & Waiter POS)
// ==========================================
menuRouter.get('/public', resolveTenant, async (req: Request, res: Response) => {
  const restaurant = req.restaurant!;

  try {
    const fullMenu = await fetchMenuTree(restaurant.id, false);
    res.json({ categories: fullMenu });
  } catch (err: any) {
    console.error('Fetch public menu error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to load menu.' });
  }
});

// ==========================================
// MANAGER MENU ENDPOINTS (Protected)
// ==========================================

menuRouter.get('/manage', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const restaurant = req.restaurant!;

  try {
    const fullMenu = await fetchMenuTree(restaurant.id, true);
    res.json({ categories: fullMenu });
  } catch (err: any) {
    console.error('Fetch manager menu error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to load menu.' });
  }
});

// 1. Categories
menuRouter.post('/categories', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const { name, description, sort_order } = req.body;
  const restaurant = req.restaurant!;

  if (!name || !name.trim()) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Category name is required.' });
    return;
  }

  try {
    const result = await query(
      `INSERT INTO menu_categories (restaurant_id, name, description, sort_order)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [restaurant.id, name.trim(), description || null, sort_order || 0]
    );

    res.status(201).json({ category: result.rows[0] });
  } catch (err: any) {
    console.error('Create category error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to create category.' });
  }
});

const updateCategorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required'),
  description: z.string().optional().nullable(),
  sort_order: z.number().int().optional(),
  is_active: z.boolean().optional()
});

menuRouter.put('/categories/:id', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const restaurant = req.restaurant!;
  const parsed = updateCategorySchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.format() });
    return;
  }

  const { name, description, sort_order, is_active } = parsed.data;

  try {
    const result = await query(
      `UPDATE menu_categories
       SET name = $1,
           description = $2,
           sort_order = COALESCE($3, sort_order),
           is_active = COALESCE($4, is_active),
           updated_at = now()
       WHERE id = $5 AND restaurant_id = $6
       RETURNING *`,
      [name, description?.trim() || null, sort_order ?? null, is_active ?? null, id, restaurant.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Category not found.' });
      return;
    }

    res.json({ category: result.rows[0] });
  } catch (err: any) {
    console.error('Update category error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to update category.' });
  }
});

menuRouter.delete('/categories/:id', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const restaurant = req.restaurant!;

  try {
    await query('DELETE FROM menu_categories WHERE id = $1 AND restaurant_id = $2', [id, restaurant.id]);
    res.json({ message: 'Category deleted successfully.' });
  } catch (err: any) {
    console.error('Delete category error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to delete category.' });
  }
});

// 2. Menu Item Creation & Full Editing (Dish + Recipe + Image URL + Variants + Modifiers)
const itemPayloadSchema = z.object({
  category_id: z.string().uuid(),
  name: z.string().trim().min(1),
  description: z.string().optional().nullable(),
  base_price_paise: z.number().int().min(0),
  image_url: z.string().optional().nullable(),
  dietary_type: z.enum(['veg', 'non_veg', 'egg', 'vegan']).default('veg'),
  preparation_time_minutes: z.number().int().min(1).default(15),
  is_available: z.boolean().default(true),
  sort_order: z.number().int().default(0),
  variants: z.array(z.object({
    name: z.string().trim().min(1),
    price_paise: z.number().int().min(0)
  })).optional().default([]),
  modifier_groups: z.array(z.object({
    name: z.string().trim().min(1),
    min_selection: z.number().int().default(0),
    max_selection: z.number().int().default(1),
    is_required: z.boolean().default(false),
    modifiers: z.array(z.object({
      name: z.string().trim().min(1),
      price_paise: z.number().int().default(0)
    }))
  })).optional().default([])
});

async function insertItemCustomizations(
  client: any,
  restaurantId: string,
  menuItemId: string,
  variants: Array<{ name: string; price_paise: number }>,
  modifier_groups: Array<{
    name: string;
    min_selection: number;
    max_selection: number;
    is_required: boolean;
    modifiers: Array<{ name: string; price_paise: number }>;
  }>
) {
  const savedVariants: any[] = [];
  for (const v of variants) {
    const vRes = await client.query(
      `INSERT INTO menu_variants (restaurant_id, menu_item_id, name, price_paise)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [restaurantId, menuItemId, v.name, v.price_paise]
    );
    savedVariants.push(vRes.rows[0]);
  }

  const savedGroups: any[] = [];
  for (const mg of modifier_groups) {
    const mgRes = await client.query(
      `INSERT INTO modifier_groups (restaurant_id, name, min_selection, max_selection, is_required)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [restaurantId, mg.name, mg.min_selection, mg.max_selection, mg.is_required]
    );
    const newGroup = mgRes.rows[0];

    await client.query(
      `INSERT INTO menu_item_modifier_groups (menu_item_id, modifier_group_id)
       VALUES ($1, $2)`,
      [menuItemId, newGroup.id]
    );

    const savedModifiers: any[] = [];
    for (const m of mg.modifiers) {
      const mRes = await client.query(
        `INSERT INTO modifiers (restaurant_id, modifier_group_id, name, price_paise)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [restaurantId, newGroup.id, m.name, m.price_paise]
      );
      savedModifiers.push(mRes.rows[0]);
    }

    savedGroups.push({
      ...newGroup,
      modifiers: savedModifiers
    });
  }

  return { savedVariants, savedGroups };
}

menuRouter.post('/items', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const restaurant = req.restaurant!;
  const parsed = itemPayloadSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.format() });
    return;
  }

  const {
    category_id,
    name,
    description,
    base_price_paise,
    image_url,
    dietary_type,
    preparation_time_minutes,
    is_available,
    sort_order,
    variants,
    modifier_groups
  } = parsed.data;

  try {
    const item = await withTransaction(async (client) => {
      const itemRes = await client.query(
        `INSERT INTO menu_items 
          (restaurant_id, category_id, name, description, base_price_paise, image_url, dietary_type, preparation_time_minutes, is_available, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         RETURNING *`,
        [
          restaurant.id,
          category_id,
          name,
          description?.trim() || null,
          base_price_paise,
          image_url?.trim() || null,
          dietary_type,
          preparation_time_minutes,
          is_available,
          sort_order
        ]
      );
      const newItem = itemRes.rows[0];
      const { savedVariants, savedGroups } = await insertItemCustomizations(
        client,
        restaurant.id,
        newItem.id,
        variants,
        modifier_groups
      );

      return {
        ...newItem,
        variants: savedVariants,
        modifier_groups: savedGroups
      };
    });

    res.status(201).json({ item });
  } catch (err: any) {
    console.error('Create menu item error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to create menu item.' });
  }
});

menuRouter.put('/items/:id', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const restaurant = req.restaurant!;
  const parsed = itemPayloadSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.format() });
    return;
  }

  const {
    category_id,
    name,
    description,
    base_price_paise,
    image_url,
    dietary_type,
    preparation_time_minutes,
    is_available,
    sort_order,
    variants,
    modifier_groups
  } = parsed.data;

  try {
    const updatedItem = await withTransaction(async (client) => {
      const catCheck = await client.query(
        'SELECT id FROM menu_categories WHERE id = $1 AND restaurant_id = $2',
        [category_id, restaurant.id]
      );
      if (catCheck.rows.length === 0) {
        return { errorStatus: 400, errorMessage: 'Selected category does not belong to this restaurant.' };
      }

      const itemRes = await client.query(
        `UPDATE menu_items
         SET category_id = $1,
             name = $2,
             description = $3,
             base_price_paise = $4,
             image_url = $5,
             dietary_type = $6,
             preparation_time_minutes = $7,
             is_available = $8,
             sort_order = $9,
             updated_at = now()
         WHERE id = $10 AND restaurant_id = $11
         RETURNING *`,
        [
          category_id,
          name,
          description?.trim() || null,
          base_price_paise,
          image_url?.trim() || null,
          dietary_type,
          preparation_time_minutes,
          is_available,
          sort_order,
          id,
          restaurant.id
        ]
      );

      if (itemRes.rows.length === 0) {
        return { errorStatus: 404, errorMessage: 'Menu item not found.' };
      }

      const savedItem = itemRes.rows[0];

      // Replace variants & modifier group links cleanly for this item
      await client.query(
        'DELETE FROM menu_variants WHERE menu_item_id = $1 AND restaurant_id = $2',
        [id, restaurant.id]
      );

      const oldGroupLinks = await client.query(
        'SELECT modifier_group_id FROM menu_item_modifier_groups WHERE menu_item_id = $1',
        [id]
      );
      await client.query('DELETE FROM menu_item_modifier_groups WHERE menu_item_id = $1', [id]);

      // Remove unlinked modifier groups owned by this restaurant
      for (const row of oldGroupLinks.rows) {
        await client.query(
          `DELETE FROM modifier_groups mg
           WHERE mg.id = $1 AND mg.restaurant_id = $2
             AND NOT EXISTS (
               SELECT 1 FROM menu_item_modifier_groups mimg WHERE mimg.modifier_group_id = mg.id
             )`,
          [row.modifier_group_id, restaurant.id]
        );
      }

      const { savedVariants, savedGroups } = await insertItemCustomizations(
        client,
        restaurant.id,
        savedItem.id,
        variants,
        modifier_groups
      );

      return {
        item: {
          ...savedItem,
          variants: savedVariants,
          modifier_groups: savedGroups
        }
      };
    });

    if ('errorStatus' in updatedItem) {
      res.status(updatedItem.errorStatus as number).json({
        error: updatedItem.errorStatus === 404 ? 'NOT_FOUND' : 'VALIDATION_ERROR',
        message: updatedItem.errorMessage
      });
      return;
    }

    res.json({ item: updatedItem.item });
  } catch (err: any) {
    console.error('Update menu item error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to update menu item.' });
  }
});

// 3. Toggle Availability (Sold Out / Available)
menuRouter.patch('/items/:id/availability', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const { is_available } = req.body;
  const restaurant = req.restaurant!;

  try {
    const result = await query(
      `UPDATE menu_items 
       SET is_available = $1, updated_at = now()
       WHERE id = $2 AND restaurant_id = $3
       RETURNING *`,
      [Boolean(is_available), id, restaurant.id]
    );

    if (result.rows.length === 0) {
      res.status(404).json({ error: 'NOT_FOUND', message: 'Menu item not found.' });
      return;
    }

    res.json({ item: result.rows[0] });
  } catch (err: any) {
    console.error('Toggle availability error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to update availability.' });
  }
});

// 4. Delete Menu Item
menuRouter.delete('/items/:id', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const { id } = req.params;
  const restaurant = req.restaurant!;

  try {
    await query('DELETE FROM menu_items WHERE id = $1 AND restaurant_id = $2', [id, restaurant.id]);
    res.json({ message: 'Menu item deleted successfully.' });
  } catch (err: any) {
    console.error('Delete item error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: 'Failed to delete menu item.' });
  }
});

// 5. Upload Item Image to Supabase Storage Bucket
const uploadImageSchema = z.object({
  base64Data: z.string().min(1, 'Image data is required'),
  fileName: z.string().optional().default('dish.jpg'),
  contentType: z.string().regex(/^image\/(jpeg|jpg|png|webp|gif)$/, 'Supported formats: JPEG, PNG, WEBP, GIF')
});

menuRouter.post('/items/upload-image', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  const restaurant = req.restaurant!;
  const parsed = uploadImageSchema.safeParse(req.body);

  if (!parsed.success) {
    res.status(400).json({ error: 'VALIDATION_ERROR', details: parsed.error.format() });
    return;
  }

  const { base64Data, fileName, contentType } = parsed.data;

  try {
    // Strip optional data URI prefix if present (e.g., data:image/png;base64,...)
    const cleanBase64 = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;
    const buffer = Buffer.from(cleanBase64, 'base64');

    if (buffer.length > 5 * 1024 * 1024) {
      res.status(400).json({ error: 'FILE_TOO_LARGE', message: 'Image size cannot exceed 5MB.' });
      return;
    }

    // Determine extension
    const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') || 'jpg';
    const uniqueId = crypto.randomBytes(8).toString('hex');
    const safeBaseName = (fileName || 'dish')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .replace(/\.[^/.]+$/, '')
      .substring(0, 30);
    const storagePath = `${restaurant.slug || restaurant.id}/${Date.now()}_${safeBaseName}_${uniqueId}.${ext}`;

    // Upload to Supabase Storage "menu-items" bucket
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('menu-items')
      .upload(storagePath, buffer, {
        contentType,
        upsert: true
      });

    if (uploadError) {
      console.error('Supabase storage upload error:', uploadError);
      res.status(500).json({ error: 'UPLOAD_FAILED', message: uploadError.message || 'Failed to upload image to storage.' });
      return;
    }

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('menu-items')
      .getPublicUrl(storagePath);

    res.json({
      success: true,
      url: publicUrlData.publicUrl,
      path: uploadData.path
    });
  } catch (err: any) {
    console.error('Upload processing error:', err);
    res.status(500).json({ error: 'SERVER_ERROR', message: err.message || 'Image upload failed.' });
  }
});
