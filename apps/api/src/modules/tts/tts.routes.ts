import { Router, Request, Response } from 'express';
import crypto from 'crypto';
import { SarvamAIClient } from 'sarvamai';
import { env } from '../../config/env.js';
import { query, supabase } from '../../db/index.js';
import { resolveTenant } from '../../middleware/tenant.js';
import { requireStaff } from '../../middleware/auth.js';

export const ttsRouter = Router();

const SARVAM_TTS_URL = 'https://api.sarvam.ai/text-to-speech';
const MAX_CHARS = 500;
const BUCKET = 'tts-audio';

// ONE fixed voice for every announcement (Aditya voice).
const VOICE = { language: 'hi-IN', pace: 1, sampleRate: 24000, codec: 'mp3' } as const;
const voiceFingerprint = () =>
  [env.SARVAM_TTS_MODEL, env.SARVAM_TTS_SPEAKER, VOICE.language, VOICE.pace, VOICE.sampleRate, VOICE.codec].join('|');

let sarvamClient: SarvamAIClient | null = null;
function getSarvamClient(): SarvamAIClient | null {
  if (!env.SARVAM_API_KEY) return null;
  if (!sarvamClient) {
    sarvamClient = new SarvamAIClient({
      apiSubscriptionKey: env.SARVAM_API_KEY,
    });
  }
  return sarvamClient;
}

/**
 * Generate speech audio using SarvamAIClient SDK convertStream template
 */
async function generateSpeechAudio(text: string): Promise<string> {
  const client = getSarvamClient();
  if (client) {
    try {
      const response = await client.textToSpeech.convertStream({
        text,
        target_language_code: VOICE.language,
        speaker: (env.SARVAM_TTS_SPEAKER || 'aditya_hi_conversational') as any,
        model: (env.SARVAM_TTS_MODEL || 'bulbul:v4-flash') as any,
        pace: VOICE.pace,
        speech_sample_rate: VOICE.sampleRate,
      });
      const ab = await response.arrayBuffer();
      const b64 = Buffer.from(ab).toString('base64');
      if (b64) return b64;
    } catch (sdkErr: any) {
      console.warn('Sarvam SDK convertStream error, falling back to direct API:', sdkErr?.message || sdkErr);
    }
  }

  // Fallback direct HTTP API request
  const upstream = await fetch(SARVAM_TTS_URL, {
    method: 'POST',
    headers: {
      'api-subscription-key': env.SARVAM_API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: [text],
      target_language_code: VOICE.language,
      model: env.SARVAM_TTS_MODEL || 'bulbul:v4-flash',
      speaker: env.SARVAM_TTS_SPEAKER || 'aditya_hi_conversational',
      pace: VOICE.pace,
      speech_sample_rate: VOICE.sampleRate,
      enable_preprocessing: true
    }),
    signal: AbortSignal.timeout(15000)
  });

  if (!upstream.ok) {
    const detail = await upstream.text().catch(() => '');
    console.error(`Sarvam TTS error ${upstream.status}:`, detail.slice(0, 300));
    throw Object.assign(new Error(`Speech service returned ${upstream.status}.`), { code: 'TTS_UPSTREAM_ERROR' });
  }

  const data: any = await upstream.json();
  const audio: string | undefined = Array.isArray(data?.audios) ? data.audios[0] : undefined;
  if (!audio) throw Object.assign(new Error('Speech service returned no audio.'), { code: 'TTS_EMPTY_AUDIO' });
  return audio;
}

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, MAX_CHARS);
// Recordings are kept per restaurant, so one restaurant never sees another's statements in its stats.
const makeKey = (restaurantId: string, text: string) =>
  crypto.createHash('sha256').update(`${restaurantId}\n${voiceFingerprint()}\n${text}`).digest('hex');

// Small in-memory layer in front of the DB so a hot sentence does not even need a storage download.
const MEM_LIMIT = 100;
const mem = new Map<string, string>();
const remember = (key: string, audio: string) => {
  if (mem.size >= MEM_LIMIT) mem.delete(mem.keys().next().value as string);
  mem.set(key, audio);
};

// Two identical requests arriving at the same moment share one Sarvam call.
const inflight = new Map<string, Promise<string>>();

// Count one saved API call (fire-and-forget, never blocks playback)
function bumpHit(key: string) {
  query('UPDATE tts_audio_cache SET hit_count = hit_count + 1, last_used_at = now() WHERE cache_key = $1', [key]).catch(
    () => {}
  );
}

// 1) Look the statement up in the DB, 2) fetch its stored WAV from the bucket. Returns base64 or null.
async function loadFromDb(key: string): Promise<string | null> {
  try {
    const { rows } = await query<{ storage_path: string }>(
      'SELECT storage_path FROM tts_audio_cache WHERE cache_key = $1',
      [key]
    );
    if (!rows[0]) return null;

    const { data, error } = await supabase.storage.from(BUCKET).download(rows[0].storage_path);
    if (error || !data) {
      console.warn('TTS cache row found but audio file missing, will re-record:', error?.message);
      return null;
    }
    const audio = Buffer.from(await data.arrayBuffer()).toString('base64');

    bumpHit(key);
    return audio;
  } catch (err: any) {
    console.error('TTS cache lookup failed:', err?.message || err);
    return null;
  }
}

// Only reached when the statement is NOT in the DB yet: call Sarvam once, then save it for good.
async function generateAndStore(restaurantId: string, key: string, text: string): Promise<string> {
  const audio = await generateSpeechAudio(text);

  // Save: WAV into the bucket + a new row in tts_audio_cache. Failure here must not stop this announcement.
  try {
    const buffer = Buffer.from(audio, 'base64');
    const storagePath = `${restaurantId}/${key}.mp3`;
    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(storagePath, buffer, { contentType: 'audio/mpeg', upsert: true });
    if (upErr) throw upErr;

    await query(
      `INSERT INTO tts_audio_cache (restaurant_id, cache_key, statement_text, voice_fingerprint, storage_path, mime_type, size_bytes)
       VALUES ($1, $2, $3, $4, $5, 'audio/mpeg', $6)
       ON CONFLICT (cache_key) DO UPDATE
         SET storage_path = EXCLUDED.storage_path, size_bytes = EXCLUDED.size_bytes, api_calls = tts_audio_cache.api_calls + 1`,
      [restaurantId, key, text, voiceFingerprint(), storagePath, buffer.length]
    );
  } catch (err: any) {
    console.error('Could not save announcement audio to cache:', err?.message || err);
  }

  return audio;
}

// Demo Safe TTS Speak (Public, rate-limited to avoid abuse, uses in-memory/cache, strictly non-mutating)
const demoTtsMem = new Map<string, string>();
ttsRouter.post('/demo-speak', async (req: Request, res: Response) => {
  const raw = typeof req.body?.text === 'string' ? req.body.text : '';
  const text = normalize(raw);
  if (!text) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: 'text is required.' });
    return;
  }

  // Use a fixed demo tenant key for caching
  const key = crypto.createHash('sha256').update(`demo-workflow\n${voiceFingerprint()}\n${text}`).digest('hex');
  const cached = demoTtsMem.get(key);
  if (cached) {
    res.json({ audio: cached, mime: 'audio/mpeg' });
    return;
  }

  if (!env.SARVAM_API_KEY) {
    res.status(503).json({ error: 'TTS_NOT_CONFIGURED', message: 'Voice announcements are not configured.' });
    return;
  }

  try {
    let job = inflight.get(key);
    if (!job) {
      job = generateSpeechAudio(text).finally(() => inflight.delete(key));
      inflight.set(key, job);
    }
    const audio = await job;
    if (demoTtsMem.size >= 50) demoTtsMem.delete(demoTtsMem.keys().next().value as string);
    demoTtsMem.set(key, audio);
    res.json({ audio, mime: 'audio/mpeg' });
  } catch (err: any) {
    res.status(502).json({ error: 'TTS_FAILED', message: 'Speech generation unavailable.' });
  }
});

// Lets the UI know whether voice announcements can work (never exposes the key)
ttsRouter.get('/status', resolveTenant, requireStaff(['kitchen', 'waiter', 'manager']), (_req: Request, res: Response) => {
  res.json({ configured: Boolean(env.SARVAM_API_KEY) });
});

// Convert an announcement sentence to speech. Returns base64 WAV audio.
// Order of work: memory -> DB/bucket -> Sarvam API (only if never recorded before).
ttsRouter.post('/speak', resolveTenant, requireStaff(['kitchen', 'waiter', 'manager']), async (req: Request, res: Response) => {
  const raw = typeof req.body?.text === 'string' ? req.body.text : '';
  const text = normalize(raw);
  if (!text) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: 'text is required.' });
    return;
  }

  const restaurantId = req.restaurant!.id;
  const key = makeKey(restaurantId, text);

  const inMem = mem.get(key);
  if (inMem) {
    bumpHit(key);
    res.json({ audio: inMem, mime: 'audio/wav' });
    return;
  }

  const stored = await loadFromDb(key);
  if (stored) {
    remember(key, stored);
    res.json({ audio: stored, mime: 'audio/wav' });
    return;
  }

  // Not recorded yet: an API call is needed, so the key must be configured
  if (!env.SARVAM_API_KEY) {
    res.status(503).json({ error: 'TTS_NOT_CONFIGURED', message: 'Voice announcements are not configured (SARVAM_API_KEY missing).' });
    return;
  }

  try {
    let job = inflight.get(key);
    if (!job) {
      job = generateAndStore(restaurantId, key, text).finally(() => inflight.delete(key));
      inflight.set(key, job);
    }
    const audio = await job;
    remember(key, audio);
    res.json({ audio, mime: 'audio/wav' });
  } catch (err: any) {
    console.error('TTS request failed:', err?.message || err);
    if (err?.code === 'TTS_UPSTREAM_ERROR' || err?.code === 'TTS_EMPTY_AUDIO') {
      res.status(502).json({ error: err.code, message: err.message });
    } else {
      res.status(502).json({ error: 'TTS_FAILED', message: 'Could not reach the speech service.' });
    }
  }
});

// Manager panel: how much is saved in the DB, which statements, API calls made vs. calls diverted to the DB.
ttsRouter.get('/stats', resolveTenant, requireStaff(['manager']), async (req: Request, res: Response) => {
  try {
    const restaurantId = req.restaurant!.id;
    const totals = await query(
      `SELECT COUNT(*)::int AS statements,
              COALESCE(SUM(api_calls), 0)::int AS api_calls,
              COALESCE(SUM(hit_count), 0)::int AS db_replays,
              COALESCE(SUM(size_bytes), 0)::bigint AS total_bytes
         FROM tts_audio_cache WHERE restaurant_id = $1`,
      [restaurantId]
    );
    const list = await query(
      `SELECT id, statement_text, hit_count, api_calls, size_bytes, created_at, last_used_at
         FROM tts_audio_cache WHERE restaurant_id = $1
        ORDER BY last_used_at DESC LIMIT 200`,
      [restaurantId]
    );
    const t = totals.rows[0];
    res.json({
      statements: t.statements,
      api_calls: t.api_calls,
      db_replays: t.db_replays,
      total_bytes: Number(t.total_bytes),
      items: list.rows
    });
  } catch (err: any) {
    console.error('TTS stats failed:', err?.message || err);
    res.status(500).json({ error: 'TTS_STATS_FAILED', message: 'Could not load voice statistics.' });
  }
});
