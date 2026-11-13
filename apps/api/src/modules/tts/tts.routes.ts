import { Router, Request, Response } from 'express';
import { SarvamAIClient } from 'sarvamai';
import { env } from '../../config/env.js';
import { query } from '../../db/index.js';
import { resolveTenant } from '../../middleware/tenant.js';
import { requireStaff } from '../../middleware/auth.js';

export const ttsRouter = Router();

const MAX_CHARS = 500;

// ONE fixed voice for every announcement: Aditya. Hard-coded on purpose so a stray
// SARVAM_TTS_SPEAKER / SARVAM_TTS_MODEL value in .env can never switch to another voice.
const VOICE = {
  language: 'hi-IN',
  speaker: 'aditya_hi_conversational',
  model: 'bulbul:v4-flash',
  pace: 1,
  sampleRate: 24000
} as const;

let sarvamClient: SarvamAIClient | null = null;
function getSarvamClient(): SarvamAIClient | null {
  if (!env.SARVAM_API_KEY) return null;
  if (!sarvamClient) {
    sarvamClient = new SarvamAIClient({ apiSubscriptionKey: env.SARVAM_API_KEY });
  }
  return sarvamClient;
}

/**
 * Generate speech with the Sarvam SDK (Aditya voice). Called fresh on EVERY request:
 * no memory cache, no DB / storage cache, no other-voice fallback.
 */
async function generateSpeechAudio(text: string): Promise<string> {
  const client = getSarvamClient();
  if (!client) throw Object.assign(new Error('SARVAM_API_KEY missing.'), { code: 'TTS_NOT_CONFIGURED' });

  const response = await client.textToSpeech.convertStream({
    text,
    target_language_code: VOICE.language,
    speaker: VOICE.speaker as any,
    model: VOICE.model as any,
    pace: VOICE.pace,
    speech_sample_rate: VOICE.sampleRate
  });
  const ab = await response.arrayBuffer();
  const b64 = Buffer.from(ab).toString('base64');
  if (!b64) throw Object.assign(new Error('Speech service returned no audio.'), { code: 'TTS_EMPTY_AUDIO' });
  return b64;
}

const normalize = (text: string) => text.replace(/\s+/g, ' ').trim().slice(0, MAX_CHARS);

async function speak(req: Request, res: Response) {
  const raw = typeof req.body?.text === 'string' ? req.body.text : '';
  const text = normalize(raw);
  if (!text) {
    res.status(400).json({ error: 'VALIDATION_ERROR', message: 'text is required.' });
    return;
  }
  if (!env.SARVAM_API_KEY) {
    res.status(503).json({ error: 'TTS_NOT_CONFIGURED', message: 'Voice announcements are not configured (SARVAM_API_KEY missing).' });
    return;
  }
  try {
    const audio = await generateSpeechAudio(text);
    res.setHeader('Cache-Control', 'no-store');
    res.json({ audio, mime: 'audio/mpeg' });
  } catch (err: any) {
    console.error('TTS request failed:', err?.message || err);
    if (err?.code === 'TTS_EMPTY_AUDIO') {
      res.status(502).json({ error: err.code, message: err.message });
    } else {
      res.status(502).json({ error: 'TTS_FAILED', message: 'Could not reach the speech service.' });
    }
  }
}

// Demo page (public): always calls the Sarvam API, Aditya voice only.
ttsRouter.post('/demo-speak', speak);

// Lets the UI know whether voice announcements can work (never exposes the key)
ttsRouter.get('/status', resolveTenant, requireStaff(['kitchen', 'waiter', 'manager']), (_req: Request, res: Response) => {
  res.json({ configured: Boolean(env.SARVAM_API_KEY) });
});

// Staff kitchen/waiter: always calls the Sarvam API (Aditya voice), nothing is served from the DB.
ttsRouter.post('/speak', resolveTenant, requireStaff(['kitchen', 'waiter', 'manager']), speak);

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
