import { MenuCategory } from '../../types/index.js';

export const ROYAL_SPICE_DEFAULT_MENU: MenuCategory[] = [
  {
    id: 'cat-starters',
    name: 'Starters',
    description: 'Classic vegetarian and tandoori appetizers to begin your meal',
    sort_order: 1,
    items: [
      {
        id: 'dish-paneer-tikka',
        category_id: 'cat-starters',
        name: 'Paneer Tikka',
        description: 'Fresh paneer cubes marinated in hung curd, ginger-garlic paste, Kashmiri chilli, roasted cumin and aromatic spices, grilled until lightly charred.',
        base_price_paise: 24000,
        image_url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 1,
        variants: [
          { id: 'v-pt-half', name: 'Regular (4 pcs)', price_paise: 24000 },
          { id: 'v-pt-full', name: 'Large (8 pcs)', price_paise: 38000 }
        ],
        modifier_groups: [
          {
            id: 'mg-spice',
            name: 'Spice Level',
            min_selection: 1,
            max_selection: 1,
            is_required: true,
            modifiers: [
              { id: 'm-mild', name: 'Mild & Creamy', price_paise: 0 },
              { id: 'm-med', name: 'Medium Spicy (Chef Special)', price_paise: 0 },
              { id: 'm-hot', name: 'Extra Spicy', price_paise: 0 }
            ]
          }
        ]
      },
      {
        id: 'dish-honey-chilli-potato',
        category_id: 'cat-starters',
        name: 'Honey Chilli Potato',
        description: 'Crispy fried potato fingers tossed in honey, chilli sauce, garlic, sesame seeds and spring onions.',
        base_price_paise: 19000,
        image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 18,
        is_available: true,
        sort_order: 2
      },
      {
        id: 'dish-hara-bhara-kebab',
        category_id: 'cat-starters',
        name: 'Hara Bhara Kebab',
        description: 'Spinach, green peas, potatoes and coriander blended with mild spices, shaped into patties and shallow-fried until golden.',
        base_price_paise: 18000,
        image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 3
      },
      {
        id: 'dish-chicken-tikka',
        category_id: 'cat-starters',
        name: 'Chicken Tikka',
        description: 'Boneless chicken chunks marinated in yoghurt, ginger, garlic, lemon juice and tandoori spices, roasted in a traditional clay oven.',
        base_price_paise: 29000,
        image_url: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 4
      }
    ]
  },
  {
    id: 'cat-main-indian',
    name: 'Main Course – Indian',
    description: 'Rich Indian curries and slow-cooked traditional gravies',
    sort_order: 2,
    items: [
      {
        id: 'dish-paneer-butter-masala',
        category_id: 'cat-main-indian',
        name: 'Paneer Butter Masala',
        description: 'Soft paneer cubes simmered in a creamy tomato-cashew gravy with butter, fresh cream, kasuri methi and mild Indian spices.',
        base_price_paise: 28000,
        image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 5
      },
      {
        id: 'dish-dal-makhani',
        category_id: 'cat-main-indian',
        name: 'Dal Makhani',
        description: 'Whole black lentils and kidney beans slow-cooked with butter, tomatoes, cream and aromatic spices for a rich, smoky flavour.',
        base_price_paise: 24000,
        image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 35,
        is_available: true,
        sort_order: 6
      },
      {
        id: 'dish-kadai-paneer',
        category_id: 'cat-main-indian',
        name: 'Kadai Paneer',
        description: 'Paneer cubes cooked with diced capsicum, onions, tomatoes and freshly ground coriander, red chillies and kadai masala.',
        base_price_paise: 27000,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 7
      },
      {
        id: 'dish-butter-chicken',
        category_id: 'cat-main-indian',
        name: 'Butter Chicken',
        description: 'Tender tandoori chicken pieces simmered in a velvety tomato-butter gravy finished with cream, fenugreek and aromatic spices.',
        base_price_paise: 34000,
        image_url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 30,
        is_available: true,
        sort_order: 8
      }
    ]
  },
  {
    id: 'cat-chinese',
    name: 'Chinese Cuisine',
    description: 'Wok-tossed Indo-Chinese favourites with bold sauces',
    sort_order: 3,
    items: [
      {
        id: 'dish-veg-manchurian',
        category_id: 'cat-chinese',
        name: 'Veg Manchurian',
        description: 'Vegetable balls prepared with cabbage, carrots, capsicum and spices, fried and tossed in a tangy soy, garlic and chilli sauce.',
        base_price_paise: 19000,
        image_url: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 9
      },
      {
        id: 'dish-chilli-paneer',
        category_id: 'cat-chinese',
        name: 'Chilli Paneer',
        description: 'Paneer cubes coated lightly and tossed with diced onions, capsicum, green chillies, soy sauce and Indo-Chinese seasonings.',
        base_price_paise: 23000,
        image_url: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 10
      },
      {
        id: 'dish-chicken-hakka-noodles',
        category_id: 'cat-chinese',
        name: 'Chicken Hakka Noodles',
        description: 'Stir-fried noodles tossed with chicken strips, cabbage, carrots, spring onions, soy sauce, garlic and crushed pepper.',
        base_price_paise: 24000,
        image_url: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 18,
        is_available: true,
        sort_order: 11
      },
      {
        id: 'dish-veg-fried-rice',
        category_id: 'cat-chinese',
        name: 'Veg Fried Rice',
        description: 'Steamed rice wok-tossed with finely chopped vegetables, spring onions, garlic, soy sauce and white pepper.',
        base_price_paise: 18000,
        image_url: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 15,
        is_available: true,
        sort_order: 12
      }
    ]
  },
  {
    id: 'cat-nonveg',
    name: 'Non-Vegetarian Specialties',
    description: 'Signature chicken and fish delicacies grilled or simmered',
    sort_order: 4,
    items: [
      {
        id: 'dish-amritsari-fish-tikka',
        category_id: 'cat-nonveg',
        name: 'Amritsari Fish Tikka',
        description: 'Boneless fish fillets infused with crushed carom seeds, ajwain, ginger, garlic, lemon and gram flour, fried or grilled until crisp and flaky.',
        base_price_paise: 35000,
        image_url: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 13
      },
      {
        id: 'dish-chicken-malai-tikka',
        category_id: 'cat-nonveg',
        name: 'Chicken Malai Tikka',
        description: 'Boneless chicken marinated in cream, cheese, yoghurt, ginger-garlic paste, white pepper and mild spices, cooked until tender.',
        base_price_paise: 32000,
        image_url: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 14
      },
      {
        id: 'dish-chicken-seekh-kebab',
        category_id: 'cat-nonveg',
        name: 'Chicken Seekh Kebab',
        description: 'Minced chicken blended with onions, coriander, green chillies, ginger, garlic and aromatic spices, shaped onto skewers and grilled.',
        base_price_paise: 29000,
        image_url: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 15
      },
      {
        id: 'dish-fish-curry',
        category_id: 'cat-nonveg',
        name: 'Fish Curry',
        description: 'Fresh fish pieces simmered in an onion-tomato gravy with ginger, garlic, turmeric, coriander, chilli and regional spices.',
        base_price_paise: 32000,
        image_url: 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'non_veg',
        preparation_time_minutes: 30,
        is_available: true,
        sort_order: 16
      }
    ]
  },
  {
    id: 'cat-snacks',
    name: 'Samosas & Indian Snacks',
    description: 'Crisp tea-time savouries and golden-fried Indian snacks',
    sort_order: 5,
    items: [
      {
        id: 'dish-punjabi-samosa',
        category_id: 'cat-snacks',
        name: 'Punjabi Aloo Samosa',
        description: 'Crisp triangular pastry filled with mashed potatoes, green peas, roasted cumin, coriander seeds, fennel and green chillies.',
        base_price_paise: 3000,
        image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 15,
        is_available: true,
        sort_order: 17
      },
      {
        id: 'dish-paneer-samosa',
        category_id: 'cat-snacks',
        name: 'Paneer Samosa',
        description: 'Flaky pastry stuffed with crumbled paneer, capsicum, onions, green chillies and a blend of Indian spices.',
        base_price_paise: 4500,
        image_url: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 18,
        is_available: true,
        sort_order: 18
      },
      {
        id: 'dish-pyaz-kachori',
        category_id: 'cat-snacks',
        name: 'Pyaz Kachori',
        description: 'Deep-fried flaky pastry filled with spiced onions, fennel seeds, coriander and gram flour, served with tangy chutney.',
        base_price_paise: 4000,
        image_url: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 19
      },
      {
        id: 'dish-bread-pakora',
        category_id: 'cat-snacks',
        name: 'Bread Pakora',
        description: 'Bread slices stuffed with spiced potato filling, dipped in seasoned gram flour batter and fried until golden and crispy.',
        base_price_paise: 5000,
        image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 15,
        is_available: true,
        sort_order: 20
      }
    ]
  },
  {
    id: 'cat-desserts',
    name: 'Desserts',
    description: 'Traditional Indian mithai and warm sweet indulgences',
    sort_order: 6,
    items: [
      {
        id: 'dish-gulab-jamun',
        category_id: 'cat-desserts',
        name: 'Gulab Jamun',
        description: 'Soft milk-solid dumplings deep-fried until golden and soaked in warm cardamom and rose-flavoured sugar syrup.',
        base_price_paise: 8000,
        image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 10,
        is_available: true,
        sort_order: 21
      },
      {
        id: 'dish-rasmalai',
        category_id: 'cat-desserts',
        name: 'Rasmalai',
        description: 'Soft cottage-cheese discs soaked in chilled saffron-infused thickened milk, garnished with pistachios and almonds.',
        base_price_paise: 11000,
        image_url: 'https://images.unsplash.com/photo-1505253758473-96b3015f21c9?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 15,
        is_available: true,
        sort_order: 22
      },
      {
        id: 'dish-sizzling-brownie',
        category_id: 'cat-desserts',
        name: 'Sizzling Brownie',
        description: 'Warm chocolate brownie served on a hot sizzler plate with vanilla ice cream and rich chocolate sauce.',
        base_price_paise: 16000,
        image_url: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 12,
        is_available: true,
        sort_order: 23
      },
      {
        id: 'dish-gajar-halwa',
        category_id: 'cat-desserts',
        name: 'Gajar Ka Halwa',
        description: 'Fresh grated carrots slow-cooked in milk, ghee and sugar, finished with cardamom, cashews and almonds.',
        base_price_paise: 10000,
        image_url: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 24
      }
    ]
  },
  {
    id: 'cat-street',
    name: 'Special Indian & Street Food',
    description: 'Beloved Indian street-style specials served hot',
    sort_order: 7,
    items: [
      {
        id: 'dish-pav-bhaji',
        category_id: 'cat-street',
        name: 'Pav Bhaji',
        description: 'Mashed vegetables cooked with butter, tomatoes, onions and special pav bhaji masala, served with toasted buttered pav and lemon.',
        base_price_paise: 15000,
        image_url: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 25
      },
      {
        id: 'dish-chole-bhature',
        category_id: 'cat-street',
        name: 'Chole Bhature',
        description: 'Spiced chickpea curry prepared with onions, tomatoes and Punjabi masala, served with fluffy deep-fried fermented bread.',
        base_price_paise: 18000,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 25,
        is_available: true,
        sort_order: 26
      },
      {
        id: 'dish-mumbai-vada-pav',
        category_id: 'cat-street',
        name: 'Mumbai Vada Pav',
        description: 'Spiced mashed potato fritter coated in gram flour batter, fried until crisp and served inside a pav with garlic chutney and fried chilli.',
        base_price_paise: 4000,
        image_url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 12,
        is_available: true,
        sort_order: 27
      },
      {
        id: 'dish-paneer-kathi-roll',
        category_id: 'cat-street',
        name: 'Paneer Kathi Roll',
        description: 'Grilled paneer strips tossed with capsicum, onions, mint chutney and Indian spices, wrapped in a soft flaky paratha.',
        base_price_paise: 16000,
        image_url: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=800&auto=format&fit=crop&q=80',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 28
      }
    ]
  }
];
