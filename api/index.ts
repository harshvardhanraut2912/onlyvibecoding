// Placeholder only. The real API function is api/server.js (bundled from apps/api/src by `npm run build:fn`).
export default function handler(_req: any, res: any) {
  res.status(200).json({ ok: true, hint: 'Use /api/health or /api/v1/*' });
}
