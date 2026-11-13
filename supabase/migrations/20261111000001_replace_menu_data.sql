-- Migration: 20261111000001_replace_menu_data.sql
-- Description: Permanently remove previous menu data and populate the 7 new categories & 28 dishes (no images)

BEGIN;

-- 1. Permanently delete all existing menu associations, modifiers, variants, items, and categories.
--    Foreign keys on order_items (menu_item_id, variant_id) and order_item_modifiers (modifier_id)
--    use ON DELETE SET NULL, preserving all historical order snapshots and billing records.
DELETE FROM menu_item_modifier_groups;
DELETE FROM modifiers;
DELETE FROM modifier_groups;
DELETE FROM menu_variants;
DELETE FROM menu_items;
DELETE FROM menu_categories;

-- 2. Insert 7 new categories and 28 food items for the primary active restaurant (royalspice)
DO $$
DECLARE
  v_restaurant_id UUID;
  v_cat_starters UUID;
  v_cat_main_indian UUID;
  v_cat_chinese UUID;
  v_cat_nonveg UUID;
  v_cat_snacks UUID;
  v_cat_desserts UUID;
  v_cat_street UUID;
BEGIN
  SELECT id INTO v_restaurant_id
  FROM restaurants
  WHERE status != 'deleted'
  ORDER BY CASE WHEN slug = 'royalspice' THEN 0 ELSE 1 END, created_at ASC
  LIMIT 1;

  IF v_restaurant_id IS NULL THEN
    RAISE EXCEPTION 'No active restaurant found in restaurants table.';
  END IF;

  -- Create 7 Categories in exact order
  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Starters', 'Classic vegetarian and tandoori appetizers to begin your meal', 1, true)
  RETURNING id INTO v_cat_starters;

  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Main Course – Indian', 'Rich Indian curries and slow-cooked traditional gravies', 2, true)
  RETURNING id INTO v_cat_main_indian;

  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Chinese Cuisine', 'Wok-tossed Indo-Chinese favourites with bold sauces', 3, true)
  RETURNING id INTO v_cat_chinese;

  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Non-Vegetarian Specialties', 'Signature chicken and fish delicacies grilled or simmered', 4, true)
  RETURNING id INTO v_cat_nonveg;

  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Samosas & Indian Snacks', 'Crisp tea-time savouries and golden-fried Indian snacks', 5, true)
  RETURNING id INTO v_cat_snacks;

  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Desserts', 'Traditional Indian mithai and warm sweet indulgences', 6, true)
  RETURNING id INTO v_cat_desserts;

  INSERT INTO menu_categories (restaurant_id, name, description, sort_order, is_active)
  VALUES (v_restaurant_id, 'Special Indian & Street Food', 'Beloved Indian street-style specials served hot', 7, true)
  RETURNING id INTO v_cat_street;

  -- Insert 28 Dishes (image_url intentionally left NULL)
  INSERT INTO menu_items (
    restaurant_id, category_id, name, description, base_price_paise,
    image_url, dietary_type, preparation_time_minutes, is_available, sort_order
  ) VALUES
    -- CATEGORY 1: Starters
    (v_restaurant_id, v_cat_starters, 'Paneer Tikka', 'Fresh paneer cubes marinated in hung curd, ginger-garlic paste, Kashmiri chilli, roasted cumin and aromatic spices, grilled until lightly charred.', 24000, NULL, 'veg', 20, true, 1),
    (v_restaurant_id, v_cat_starters, 'Honey Chilli Potato', 'Crispy fried potato fingers tossed in honey, chilli sauce, garlic, sesame seeds and spring onions.', 19000, NULL, 'veg', 18, true, 2),
    (v_restaurant_id, v_cat_starters, 'Hara Bhara Kebab', 'Spinach, green peas, potatoes and coriander blended with mild spices, shaped into patties and shallow-fried until golden.', 18000, NULL, 'veg', 20, true, 3),
    (v_restaurant_id, v_cat_starters, 'Chicken Tikka', 'Boneless chicken chunks marinated in yoghurt, ginger, garlic, lemon juice and tandoori spices, roasted in a traditional clay oven.', 29000, NULL, 'non_veg', 25, true, 4),

    -- CATEGORY 2: Main Course – Indian
    (v_restaurant_id, v_cat_main_indian, 'Paneer Butter Masala', 'Soft paneer cubes simmered in a creamy tomato-cashew gravy with butter, fresh cream, kasuri methi and mild Indian spices.', 28000, NULL, 'veg', 25, true, 5),
    (v_restaurant_id, v_cat_main_indian, 'Dal Makhani', 'Whole black lentils and kidney beans slow-cooked with butter, tomatoes, cream and aromatic spices for a rich, smoky flavour.', 24000, NULL, 'veg', 35, true, 6),
    (v_restaurant_id, v_cat_main_indian, 'Kadai Paneer', 'Paneer cubes cooked with diced capsicum, onions, tomatoes and freshly ground coriander, red chillies and kadai masala.', 27000, NULL, 'veg', 25, true, 7),
    (v_restaurant_id, v_cat_main_indian, 'Butter Chicken', 'Tender tandoori chicken pieces simmered in a velvety tomato-butter gravy finished with cream, fenugreek and aromatic spices.', 34000, NULL, 'non_veg', 30, true, 8),

    -- CATEGORY 3: Chinese Cuisine
    (v_restaurant_id, v_cat_chinese, 'Veg Manchurian', 'Vegetable balls prepared with cabbage, carrots, capsicum and spices, fried and tossed in a tangy soy, garlic and chilli sauce.', 19000, NULL, 'veg', 20, true, 9),
    (v_restaurant_id, v_cat_chinese, 'Chilli Paneer', 'Paneer cubes coated lightly and tossed with diced onions, capsicum, green chillies, soy sauce and Indo-Chinese seasonings.', 23000, NULL, 'veg', 20, true, 10),
    (v_restaurant_id, v_cat_chinese, 'Chicken Hakka Noodles', 'Stir-fried noodles tossed with chicken strips, cabbage, carrots, spring onions, soy sauce, garlic and crushed pepper.', 24000, NULL, 'non_veg', 18, true, 11),
    (v_restaurant_id, v_cat_chinese, 'Veg Fried Rice', 'Steamed rice wok-tossed with finely chopped vegetables, spring onions, garlic, soy sauce and white pepper.', 18000, NULL, 'veg', 15, true, 12),

    -- CATEGORY 4: Non-Vegetarian Specialties
    (v_restaurant_id, v_cat_nonveg, 'Amritsari Fish Tikka', 'Boneless fish fillets infused with crushed carom seeds, ajwain, ginger, garlic, lemon and gram flour, fried or grilled until crisp and flaky.', 35000, NULL, 'non_veg', 25, true, 13),
    (v_restaurant_id, v_cat_nonveg, 'Chicken Malai Tikka', 'Boneless chicken marinated in cream, cheese, yoghurt, ginger-garlic paste, white pepper and mild spices, cooked until tender.', 32000, NULL, 'non_veg', 25, true, 14),
    (v_restaurant_id, v_cat_nonveg, 'Chicken Seekh Kebab', 'Minced chicken blended with onions, coriander, green chillies, ginger, garlic and aromatic spices, shaped onto skewers and grilled.', 29000, NULL, 'non_veg', 25, true, 15),
    (v_restaurant_id, v_cat_nonveg, 'Fish Curry', 'Fresh fish pieces simmered in an onion-tomato gravy with ginger, garlic, turmeric, coriander, chilli and regional spices.', 32000, NULL, 'non_veg', 30, true, 16),

    -- CATEGORY 5: Samosas & Indian Snacks
    (v_restaurant_id, v_cat_snacks, 'Punjabi Aloo Samosa', 'Crisp triangular pastry filled with mashed potatoes, green peas, roasted cumin, coriander seeds, fennel and green chillies.', 3000, NULL, 'veg', 15, true, 17),
    (v_restaurant_id, v_cat_snacks, 'Paneer Samosa', 'Flaky pastry stuffed with crumbled paneer, capsicum, onions, green chillies and a blend of Indian spices.', 4500, NULL, 'veg', 18, true, 18),
    (v_restaurant_id, v_cat_snacks, 'Pyaz Kachori', 'Deep-fried flaky pastry filled with spiced onions, fennel seeds, coriander and gram flour, served with tangy chutney.', 4000, NULL, 'veg', 20, true, 19),
    (v_restaurant_id, v_cat_snacks, 'Bread Pakora', 'Bread slices stuffed with spiced potato filling, dipped in seasoned gram flour batter and fried until golden and crispy.', 5000, NULL, 'veg', 15, true, 20),

    -- CATEGORY 6: Desserts
    (v_restaurant_id, v_cat_desserts, 'Gulab Jamun', 'Soft milk-solid dumplings deep-fried until golden and soaked in warm cardamom and rose-flavoured sugar syrup.', 8000, NULL, 'veg', 10, true, 21),
    (v_restaurant_id, v_cat_desserts, 'Rasmalai', 'Soft cottage-cheese discs soaked in chilled saffron-infused thickened milk, garnished with pistachios and almonds.', 11000, NULL, 'veg', 15, true, 22),
    (v_restaurant_id, v_cat_desserts, 'Sizzling Brownie', 'Warm chocolate brownie served on a hot sizzler plate with vanilla ice cream and rich chocolate sauce.', 16000, NULL, 'veg', 12, true, 23),
    (v_restaurant_id, v_cat_desserts, 'Gajar Ka Halwa', 'Fresh grated carrots slow-cooked in milk, ghee and sugar, finished with cardamom, cashews and almonds.', 10000, NULL, 'veg', 25, true, 24),

    -- CATEGORY 7: Special Indian & Street Food
    (v_restaurant_id, v_cat_street, 'Pav Bhaji', 'Mashed vegetables cooked with butter, tomatoes, onions and special pav bhaji masala, served with toasted buttered pav and lemon.', 15000, NULL, 'veg', 20, true, 25),
    (v_restaurant_id, v_cat_street, 'Chole Bhature', 'Spiced chickpea curry prepared with onions, tomatoes and Punjabi masala, served with fluffy deep-fried fermented bread.', 18000, NULL, 'veg', 25, true, 26),
    (v_restaurant_id, v_cat_street, 'Mumbai Vada Pav', 'Spiced mashed potato fritter coated in gram flour batter, fried until crisp and served inside a pav with garlic chutney and fried chilli.', 4000, NULL, 'veg', 12, true, 27),
    (v_restaurant_id, v_cat_street, 'Paneer Kathi Roll', 'Grilled paneer strips tossed with capsicum, onions, mint chutney and Indian spices, wrapped in a soft flaky paratha.', 16000, NULL, 'veg', 20, true, 28);
END $$;

COMMIT;
