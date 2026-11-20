// Minimal serverless function: ONLY the restaurant-demo voice endpoint.
//   POST /api/v1/tts/demo-speak  { text }  ->  { audio (base64 mp3), mime, cached }
// 1) looks the sentence up in the tts_audio_cache table (Supabase Postgres)
// 2) if found -> returns it from the DB (no Sarvam call)
// 3) if not found -> calls Sarvam once, saves it to the DB, returns it
//   GET  /api/v1/menu/public  ->  { categories } read live from menu_items (royalspice); falls back to a built-in copy of the same menu
// Every other /api/* route returns 404 (the restaurant backend has been removed).
import crypto from 'crypto';
import dns from 'dns';
import pg from 'pg';
import { SarvamAIClient } from 'sarvamai';

try { dns.setDefaultResultOrder('ipv4first'); } catch {}

const MAX_CHARS = 500;

// Same fixed voice + settings as before, so existing cached rows keep matching.
const VOICE = {
  language: 'hi-IN',
  speaker: 'aditya_hi_conversational',
  model: 'bulbul:v4-flash',
  pace: 1,
  sampleRate: 24000
};
const VOICE_FINGERPRINT = [VOICE.model, VOICE.speaker, VOICE.language, VOICE.pace, VOICE.sampleRate].join('|');
const cacheKeyFor = (text) =>
  crypto.createHash('sha256').update(`${VOICE_FINGERPRINT}\n${text}`).digest('hex');
const normalize = (text) => text.replace(/\s+/g, ' ').trim().slice(0, MAX_CHARS);

// ---- Database (tolerant DATABASE_URL parser, same as the old backend) ----
function safeDecode(v) {
  try { return decodeURIComponent(v); } catch { return v; }
}
function parseDatabaseUrl(raw) {
  const url = (raw || '').trim().replace(/^['"]|['"]$/g, '');
  const m = url.match(/^postgres(?:ql)?:\/\/(.*)@([^@/?#]+)(?:\/([^?#]*))?(?:\?.*)?$/s);
  if (!m) return null;
  const [, creds, hostPort, db] = m;
  const colon = creds.indexOf(':');
  const user = safeDecode(colon === -1 ? creds : creds.slice(0, colon));
  const password = colon === -1 ? undefined : safeDecode(creds.slice(colon + 1));
  const hp = hostPort.match(/^(.*?)(?::(\d+))?$/);
  return {
    user,
    password,
    host: hp?.[1] || hostPort,
    port: hp?.[2] ? parseInt(hp[2], 10) : 5432,
    database: db ? safeDecode(db) : 'postgres'
  };
}

let pool = null;
function getPool() {
  if (pool) return pool;
  const raw = process.env.DATABASE_URL || '';
  const parsed = parseDatabaseUrl(raw);
  const host = parsed?.host || '';
  const isLocal = ['localhost', '127.0.0.1', '::1', ''].includes(host);
  pool = new pg.Pool({
    ...(parsed ? parsed : { connectionString: raw }),
    ssl: isLocal ? false : { rejectUnauthorized: false },
    max: 3,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000
  });
  pool.on('error', (err) => console.error('Idle Postgres client error', err));
  return pool;
}

// ---- Sarvam ----
let sarvamClient = null;
function getSarvamClient() {
  const key = process.env.SARVAM_API_KEY || '';
  if (!key) return null;
  if (!sarvamClient) sarvamClient = new SarvamAIClient({ apiSubscriptionKey: key });
  return sarvamClient;
}

async function generateSpeechAudio(text) {
  const client = getSarvamClient();
  if (!client) throw Object.assign(new Error('SARVAM_API_KEY missing.'), { code: 'TTS_NOT_CONFIGURED' });
  const response = await client.textToSpeech.convertStream({
    text,
    target_language_code: VOICE.language,
    speaker: VOICE.speaker,
    model: VOICE.model,
    pace: VOICE.pace,
    speech_sample_rate: VOICE.sampleRate
  });
  const ab = await response.arrayBuffer();
  const b64 = Buffer.from(ab).toString('base64');
  if (!b64) throw Object.assign(new Error('Speech service returned no audio.'), { code: 'TTS_EMPTY_AUDIO' });
  return b64;
}

// ---- DB cache ----
async function loadCachedAudio(key) {
  try {
    const r = await getPool().query(
      `UPDATE tts_audio_cache SET hit_count = hit_count + 1, last_used_at = now()
        WHERE cache_key = $1 AND audio_base64 IS NOT NULL
        RETURNING audio_base64, mime_type`,
      [key]
    );
    const row = r.rows[0];
    return row ? { audio: row.audio_base64, mime: row.mime_type || 'audio/mpeg' } : null;
  } catch (err) {
    console.error('TTS cache read failed (falling back to API):', err?.message || err);
    return null;
  }
}

async function saveCachedAudio(key, text, audio, mime) {
  try {
    await getPool().query(
      `INSERT INTO tts_audio_cache
         (cache_key, statement_text, voice_fingerprint, storage_path, mime_type, size_bytes, audio_base64, restaurant_id, api_calls)
       VALUES ($1, $2, $3, 'db', $4, $5, $6, NULL, 1)
       ON CONFLICT (cache_key) DO UPDATE
         SET audio_base64 = EXCLUDED.audio_base64, mime_type = EXCLUDED.mime_type, size_bytes = EXCLUDED.size_bytes,
             api_calls = tts_audio_cache.api_calls + 1, last_used_at = now()`,
      [key, text, VOICE_FINGERPRINT, mime, Math.floor((audio.length * 3) / 4), audio]
    );
  } catch (err) {
    console.error('TTS cache write failed (audio still served):', err?.message || err);
  }
}



// ---- Royal Spice Bistro menu: FALLBACK + source of variants/add-ons ----
// Same 7 categories / 28 dishes as the backup project. Image URLs are the Supabase storage URLs from menu_items.
// The live menu is read from the menu_items table; this is only used if the DB is unreachable/empty,
// and to supply variants / add-ons that the DB rows don't have.

const ROYAL_SPICE_DEFAULT_MENU = [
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402708825_Paneer-Tikka-Featured-500x500__e4380021481c6a72.webp',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402643751_images_jpg_e9b653bc8e8b38d4.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402774877_hara-bhara-kabab-recipe-1-500x_8895fc65250d8466.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402817082_chicken-tikka-kebab_jpg_18511fff10ba3204.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402840029_paneer-butter-masala-recipe-2__4ccc6311f9201259.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402862993_4-1_jpg_b703a47545d30ce0.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402890609_kadai-paneer-recipe_jpg_87d971c3e53cdced.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402915291_images_jpg_ad429ec393b3880d.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794402951509_Veg-Manchurian-FI-1_jpg_ff1042e6db57bec0.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403003284_Chilli-Paneer-Restaurant-Style_aa720b967ffeb57e.webp',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403022845_images_jpg_ae2bf512ccc1db52.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403040281_images_jpg_9b65629960796fb6.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403104880_amritsari-fish_jpg_351c61ea1819ba08.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403131083_images_jpg_b0757d83dd11b37e.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403153816_images_jpg_e626d6c388271904.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403190663_thumb__700_0_0_0_auto_jpg_298265e0a2f8d72f.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403311821_images_jpg_e87dfa44655fa4c9.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403364358_b0255341-7091-4e9c-bd55-9312d1_37aa0a6261d06182.webp',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403398356_IMG_3822__jpg_7b92d65701ff358e.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403424413_HARI-CHUTNEY-WALE-BREAD-PAKORA_57c0e30c0b9ae197.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403457251_images_jpg_1efc5c9e5a732b8a.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403476388_images_jpg_9b9512cd825660b0.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403516779_images_jpg_5ad06011f22e52f2.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403537092_images_jpg_98511b27b27cd46e.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403564050_Best-Pav-Bhaji-Recipe_webp_12139e24dc4f0321.webp',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403592248_chole-bhature-chandigarh_webp_a1587a9f831f37e0.webp',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403616811_images_jpg_bf42d0b79194f0a3.jpg',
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
        image_url: 'https://vmpecglmfvhtqacqomeb.supabase.co/storage/v1/object/public/menu-items/royalspice/1794403642387_Paneer-kathi-Roll-Featured-1_j_e52a766e4c1d5ab6.jpg',
        dietary_type: 'veg',
        preparation_time_minutes: 20,
        is_available: true,
        sort_order: 28
      }
    ]
  }
];

const FALLBACK_MENU = ROYAL_SPICE_DEFAULT_MENU.map((cat) => ({
  ...cat,
  is_active: true,
  items: cat.items.map((it) => ({ ...it, variants: it.variants || [], modifier_groups: it.modifier_groups || [] }))
}));
const FALLBACK_BY_NAME = {};
for (const c of FALLBACK_MENU) for (const it of c.items) FALLBACK_BY_NAME[it.name.trim().toLowerCase()] = it;

// Fill anything the DB rows are missing (image, variants, add-ons) from the fallback menu, matched by dish name.
function enrichFromFallback(categories) {
  return categories.map((cat) => ({
    ...cat,
    items: (cat.items || []).map((it) => {
      const fb = FALLBACK_BY_NAME[String(it.name || '').trim().toLowerCase()];
      if (!fb) return it;
      return {
        ...it,
        image_url: it.image_url || fb.image_url,
        variants: it.variants && it.variants.length ? it.variants : fb.variants,
        modifier_groups: it.modifier_groups && it.modifier_groups.length ? it.modifier_groups : fb.modifier_groups
      };
    })
  }));
}

// ---- Public menu (restaurant demo): categories -> items (with image_url) -> variants & modifiers ----
async function resolveDemoRestaurantId(req) {
  const wanted = String(req.headers['x-restaurant-slug'] || 'royalspice').toLowerCase();
  const r = await getPool().query(
    `SELECT id FROM restaurants
      WHERE status NOT IN ('deleted', 'suspended')
      ORDER BY CASE WHEN slug = $1 THEN 0 WHEN slug = 'royalspice' THEN 1 ELSE 2 END, created_at ASC
      LIMIT 1`,
    [wanted]
  );
  return r.rows[0]?.id || null;
}

async function fetchMenuTree(restaurantId) {
  const q = (text) => getPool().query(text, [restaurantId]);
  const optional = (text) => q(text).catch((err) => {
    console.error('Optional menu query failed (continuing):', err?.message || err);
    return { rows: [] };
  });
  const [categoriesRes, itemsRes, variantsRes, modGroupsRes, modifiersRes] = await Promise.all([
    q(`SELECT * FROM menu_categories WHERE restaurant_id = $1 AND is_active = true ORDER BY sort_order ASC, name ASC`),
    q(`SELECT * FROM menu_items WHERE restaurant_id = $1 ORDER BY sort_order ASC, name ASC`),
    optional(`SELECT * FROM menu_variants WHERE restaurant_id = $1 AND is_available = true ORDER BY price_paise ASC`),
    optional(`SELECT mg.*, mimg.menu_item_id
         FROM modifier_groups mg
         JOIN menu_item_modifier_groups mimg ON mimg.modifier_group_id = mg.id
        WHERE mg.restaurant_id = $1`),
    optional(`SELECT * FROM modifiers WHERE restaurant_id = $1 AND is_available = true ORDER BY price_paise ASC`)
  ]);

  const itemsByCategoryId = {};
  const variantsByItemId = {};
  const modGroupsByItemId = {};
  const modifiersByGroupId = {};

  for (const m of modifiersRes.rows) {
    (modifiersByGroupId[m.modifier_group_id] ||= []).push(m);
  }
  for (const mg of modGroupsRes.rows) {
    (modGroupsByItemId[mg.menu_item_id] ||= []).push({ ...mg, modifiers: modifiersByGroupId[mg.id] || [] });
  }
  for (const v of variantsRes.rows) {
    (variantsByItemId[v.menu_item_id] ||= []).push(v);
  }
  for (const item of itemsRes.rows) {
    (itemsByCategoryId[item.category_id] ||= []).push({
      ...item,
      variants: variantsByItemId[item.id] || [],
      modifier_groups: modGroupsByItemId[item.id] || []
    });
  }
  return categoriesRes.rows.map((cat) => ({ ...cat, items: itemsByCategoryId[cat.id] || [] }));
}

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch { return {}; }
  }
  try {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    return {};
  }
}

export default async function handler(req, res) {
  const url = (req.url || '').split('?')[0];

  if (req.method === 'POST' && url.endsWith('/tts/demo-speak')) {
    const body = await readBody(req);
    const text = normalize(typeof body?.text === 'string' ? body.text : '');
    if (!text) {
      return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'text is required.' });
    }
    if (!process.env.SARVAM_API_KEY) {
      return res.status(503).json({ error: 'TTS_NOT_CONFIGURED', message: 'Voice is not configured (SARVAM_API_KEY missing).' });
    }
    try {
      const key = cacheKeyFor(text);
      const cached = await loadCachedAudio(key);
      res.setHeader('Cache-Control', 'no-store');
      if (cached) {
        res.setHeader('X-TTS-Source', 'db');
        return res.status(200).json({ audio: cached.audio, mime: cached.mime, cached: true });
      }
      const audio = await generateSpeechAudio(text);
      await saveCachedAudio(key, text, audio, 'audio/mpeg');
      res.setHeader('X-TTS-Source', 'api');
      return res.status(200).json({ audio, mime: 'audio/mpeg', cached: false });
    } catch (err) {
      console.error('TTS request failed:', err?.message || err);
      if (err?.code === 'TTS_EMPTY_AUDIO') {
        return res.status(502).json({ error: err.code, message: err.message });
      }
      return res.status(502).json({ error: 'TTS_FAILED', message: 'Could not reach the speech service.' });
    }
  }

  if (req.method === 'GET' && url.endsWith('/menu/public')) {
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=300');
    // 1) Live data from the menu_items table (royalspice restaurant)
    if (process.env.DEMO_MENU_SOURCE !== 'static') {
      try {
        const restaurantId = await resolveDemoRestaurantId(req);
        if (restaurantId) {
          const tree = (await fetchMenuTree(restaurantId)).filter((c) => c.items.length > 0);
          if (tree.length > 0) {
            res.setHeader('X-Menu-Source', 'db');
            return res.status(200).json({ categories: enrichFromFallback(tree) });
          }
        }
        console.error('Public menu: no menu rows found in DB, using fallback menu.');
      } catch (err) {
        console.error('Fetch public menu error (using fallback menu):', err?.message || err);
      }
    }
    // 2) Fallback: same menu, with the Supabase image URLs
    res.setHeader('X-Menu-Source', 'fallback');
    return res.status(200).json({ categories: FALLBACK_MENU });
  }

  if (url.endsWith('/health')) {
    return res.status(200).json({ ok: true });
  }

  return res.status(404).json({ error: 'NOT_FOUND', message: 'API route not found.' });
}
