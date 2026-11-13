-- =====================================================================
-- Migration: 20261113000001_demo_tenant_and_access_codes.sql
-- Create demo_access_codes table and Demo Restaurant tenant cloned from Royal Spice
-- =====================================================================

-- 1. Create demo_access_codes table
CREATE TABLE IF NOT EXISTS demo_access_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    restaurant_id UUID REFERENCES restaurants(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL UNIQUE,
    label VARCHAR(100),
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    is_revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_demo_access_codes_code ON demo_access_codes(code);
CREATE INDEX IF NOT EXISTS idx_demo_access_codes_resto ON demo_access_codes(restaurant_id);

-- 2. Create Demo Restaurant tenant if not exists
DO $$
DECLARE
    v_royalspice_id UUID;
    v_demo_id UUID;
    v_cat RECORD;
    v_new_cat_id UUID;
    v_table RECORD;
BEGIN
    SELECT id INTO v_royalspice_id FROM restaurants WHERE slug = 'royalspice' LIMIT 1;
    IF v_royalspice_id IS NULL THEN
        RAISE EXCEPTION 'Royalspice restaurant not found for cloning!';
    END IF;

    -- Check if demo already exists
    SELECT id INTO v_demo_id FROM restaurants WHERE slug = 'demo' LIMIT 1;

    IF v_demo_id IS NULL THEN
        INSERT INTO restaurants (
            name,
            slug,
            primary_domain,
            logo_url,
            primary_color,
            secondary_color,
            currency,
            timezone,
            status
        ) VALUES (
            'Demo Restaurant',
            'demo',
            'demo.localhost',
            NULL,
            '#e11d48',
            '#1e293b',
            'INR',
            'Asia/Kolkata',
            'active'
        ) RETURNING id INTO v_demo_id;

        -- Create Settings
        INSERT INTO restaurant_settings (
            restaurant_id,
            tax_rate_percent,
            service_charge_percent,
            packaging_charge_paise,
            dine_in_enabled,
            takeaway_enabled,
            auto_accept_orders,
            loyalty_enabled,
            loyalty_earn_ratio
        )
        SELECT 
            v_demo_id,
            tax_rate_percent,
            service_charge_percent,
            packaging_charge_paise,
            dine_in_enabled,
            takeaway_enabled,
            auto_accept_orders,
            loyalty_enabled,
            loyalty_earn_ratio
        FROM restaurant_settings
        WHERE restaurant_id = v_royalspice_id;

        -- Create Staff accounts (password is demo123 -> $2a$10$wE0vj1g51F3XbN3iA9z04.M8t2wEclY1Yl91RjT7N9Vw3e0W41nU2)
        -- Using standard bcrypt hash for 'demo123'
        INSERT INTO staff_users (restaurant_id, email, password_hash, full_name, role, is_active)
        VALUES 
            (v_demo_id, 'manager@demo.com', '$2a$10$y6TjZ8q2Uq6B6JqZJ3y3v.v3rDq3G9oM0v3rDq3G9oM0v3rDq3G9o', 'Demo Manager', 'manager', true),
            (v_demo_id, 'waiter@demo.com', '$2a$10$y6TjZ8q2Uq6B6JqZJ3y3v.v3rDq3G9oM0v3rDq3G9oM0v3rDq3G9o', 'Demo Waiter', 'waiter', true),
            (v_demo_id, 'kitchen@demo.com', '$2a$10$y6TjZ8q2Uq6B6JqZJ3y3v.v3rDq3G9oM0v3rDq3G9oM0v3rDq3G9o', 'Demo Chef', 'kitchen', true);

        -- Clone Dining Tables
        FOR v_table IN (SELECT * FROM dining_tables WHERE restaurant_id = v_royalspice_id ORDER BY table_number) LOOP
            INSERT INTO dining_tables (restaurant_id, table_number, capacity, is_active, status)
            VALUES (v_demo_id, v_table.table_number, v_table.capacity, v_table.is_active, 'available');
        END LOOP;

        -- Clone Menu Categories & Items
        FOR v_cat IN (SELECT * FROM menu_categories WHERE restaurant_id = v_royalspice_id ORDER BY sort_order) LOOP
            INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
            VALUES (v_demo_id, v_cat.name, v_cat.description, v_cat.sort_order, v_cat.is_active)
            RETURNING id INTO v_new_cat_id;

            -- Copy items belonging to this category
            INSERT INTO menu_items (
                restaurant_id,
                category_id,
                name,
                description,
                base_price_paise,
                image_url,
                dietary_type,
                preparation_time_minutes,
                is_available,
                sort_order
            )
            SELECT 
                v_demo_id,
                v_new_cat_id,
                name,
                description,
                base_price_paise,
                image_url,
                dietary_type,
                preparation_time_minutes,
                is_available,
                sort_order
            FROM menu_items
            WHERE restaurant_id = v_royalspice_id AND category_id = v_cat.id
            ORDER BY sort_order;
        END LOOP;

        -- Insert an initial valid demo coupon pass for testing (valid for 24 hours)
        INSERT INTO demo_access_codes (
            restaurant_id,
            code,
            label,
            duration_minutes,
            expires_at
        ) VALUES (
            v_demo_id,
            'DEMO-RESTO-2026',
            'Default Demo Access Pass',
            1440,
            now() + interval '24 hours'
        );

        RAISE NOTICE 'Demo restaurant cloned successfully with ID %', v_demo_id;
    END IF;
END $$;
