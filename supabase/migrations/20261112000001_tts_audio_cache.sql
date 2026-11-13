-- Migration: 20261112000001_tts_audio_cache.sql
-- Description: Record each announcement's audio once (storage bucket + DB row) and reuse it,
--              so the Sarvam TTS API is only called for statements never spoken before.

-- 1. Private bucket for the recorded WAV files (the API reads/writes it with the service-role key)
INSERT INTO storage.buckets (id, name, public)
VALUES ('tts-audio', 'tts-audio', false)
ON CONFLICT (id) DO NOTHING;

-- 2. One row per unique statement (+ voice settings)
CREATE TABLE IF NOT EXISTS tts_audio_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cache_key TEXT NOT NULL UNIQUE,        -- sha256(voice fingerprint + statement); also the file name
    statement_text TEXT NOT NULL,          -- the exact sentence that was spoken
    voice_fingerprint TEXT NOT NULL,       -- model|speaker|language|pace|rate|codec used to record it
    storage_path TEXT NOT NULL,            -- file inside the tts-audio bucket, e.g. <cache_key>.wav
    mime_type TEXT NOT NULL DEFAULT 'audio/wav',
    size_bytes INTEGER,
    hit_count INTEGER NOT NULL DEFAULT 0,  -- times replayed from the DB (= API calls saved)
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_used_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tts_audio_cache_last_used ON tts_audio_cache (last_used_at);

-- 3. Server-only table: RLS on with no policies = blocked for anon/authenticated, the backend bypasses it
ALTER TABLE tts_audio_cache ENABLE ROW LEVEL SECURITY;
