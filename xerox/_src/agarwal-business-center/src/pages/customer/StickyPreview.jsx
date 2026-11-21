import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RotateCw, ArrowLeftRight, X } from 'lucide-react';

const RATIO = 1.414; // A3 / A4 / A5 share the same ratio

/* ---------- Load a PDF / image and render pages on demand ---------- */
export function useDocument(file) {
  const [info, setInfo] = useState({ numPages: 0, ratio: RATIO, loading: false, error: null });
  const [urls, setUrls] = useState({});
  const docRef = useRef(null);
  const urlsRef = useRef({});
  const pendingRef = useRef(new Set());

  const revokeAll = () => {
    Object.values(urlsRef.current).forEach((u) => { try { URL.revokeObjectURL(u); } catch {} });
    urlsRef.current = {};
    pendingRef.current = new Set();
  };

  useEffect(() => () => revokeAll(), []);

  useEffect(() => {
    let alive = true;
    revokeAll();
    docRef.current = null;
    setUrls({});

    if (!file) {
      setInfo({ numPages: 0, ratio: RATIO, loading: false, error: null });
      return undefined;
    }

    setInfo({ numPages: 0, ratio: RATIO, loading: true, error: null });

    (async () => {
      try {
        const ext = (file.name || '').split('.').pop().toLowerCase();
        if (ext === 'pdf') {
          const buf = await file.arrayBuffer();
          const pdfjs = await import('pdfjs-dist');
          pdfjs.GlobalWorkerOptions.workerSrc = `${import.meta.env.BASE_URL || '/'}pdf.worker.min.mjs`;
          const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true }).promise;
          const p1 = await doc.getPage(1);
          const vp = p1.getViewport({ scale: 1 });
          if (!alive) return;
          docRef.current = doc;
          setInfo({ numPages: doc.numPages, ratio: vp.height / vp.width, loading: false, error: null });
        } else {
          const url = URL.createObjectURL(file);
          const img = await new Promise((res, rej) => {
            const i = new Image();
            i.onload = () => res(i);
            i.onerror = rej;
            i.src = url;
          });
          if (!alive) { URL.revokeObjectURL(url); return; }
          urlsRef.current = { 1: url };
          setUrls({ 1: url });
          setInfo({ numPages: 1, ratio: img.naturalHeight / img.naturalWidth, loading: false, error: null });
        }
      } catch (e) {
        if (alive) setInfo({ numPages: 0, ratio: RATIO, loading: false, error: 'Could not read this file. Please try another one.' });
      }
    })();

    return () => { alive = false; };
  }, [file]);

  const request = useCallback(async (nums) => {
    const doc = docRef.current;
    if (!doc) return;
    for (const n of nums) {
      if (!n || n < 1 || n > doc.numPages) continue;
      if (urlsRef.current[n] || pendingRef.current.has(n)) continue;
      pendingRef.current.add(n);
      try {
        const page = await doc.getPage(n);
        const v0 = page.getViewport({ scale: 1 });
        const vp = page.getViewport({ scale: Math.min(2, 900 / v0.width) });
        const c = document.createElement('canvas');
        c.width = vp.width;
        c.height = vp.height;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, c.width, c.height);
        await page.render({ canvasContext: ctx, viewport: vp }).promise;
        const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.88));
        const url = URL.createObjectURL(blob);
        if (docRef.current !== doc) { URL.revokeObjectURL(url); return; }
        urlsRef.current[n] = url;
        setUrls((u) => ({ ...u, [n]: url }));
      } catch {}
      pendingRef.current.delete(n);
    }
  }, []);

  return { ...info, urls, request };
}

/* ---------- One page slot inside a sheet ---------- */
function Cell({ page, url, ratio, rot, scaling, custom }) {
  const ref = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const pw = 595;
  const ph = Math.round(595 * ratio);
  const [w, h] = rot % 180 ? [ph, pw] : [pw, ph];
  let s = box.w && box.h ? Math.min(box.w / w, box.h / h) : 0;
  if (scaling === 'fill' && box.w) s = Math.max(box.w / w, box.h / h);
  if (scaling === 'custom') s *= custom / 100;

  return (
    <div ref={ref} className="cx-cell">
      {page ? (
        <div
          className="cx-pgi"
          style={{
            width: pw,
            height: ph,
            transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${s})`,
            visibility: s ? 'visible' : 'hidden'
          }}
        >
          {url ? <img src={url} alt="" draggable={false} /> : <div className="cx-skel" />}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- A physical sheet (front or back) ---------- */
function Sheet({ L, cfg, n, side, label, list, ratio, urls, rot, onClick }) {
  const ls = cfg.orientation === 'landscape';
  const W = ls ? L : L / RATIO;
  const H = ls ? L / RATIO : L;
  const filt = `${cfg.colorMode === 'bw' ? 'grayscale(1) ' : ''}contrast(${1 + cfg.contrast / 100})`;
  const cells = [];
  for (let j = 0; j < n.slots; j++) {
    const page = list[side * n.slots + j];
    cells.push(
      <Cell key={j} page={page} url={page ? urls[page] : null} ratio={ratio} rot={rot} scaling={cfg.scaling} custom={cfg.customScale} />
    );
  }
  return (
    <div className="cx-sheet" style={{ width: W, height: H }} onClick={onClick}>
      <div
        className="cx-grid"
        style={{ gridTemplateColumns: `repeat(${n.c},1fr)`, gridTemplateRows: `repeat(${n.r},1fr)`, filter: filt }}
      >
        {cells}
      </div>
      <span className="sl">{label}</span>
    </div>
  );
}

/* ---------- Sticky preview card ---------- */
export default function StickyPreview({ doc, cfg, pages, rotation, onRotate, name, ext, meta, onChange, onRemove, readOnly, compact }) {
  const [si, setSi] = useState(0);
  const [sc, setSc] = useState(false);
  const [zoom, setZoom] = useState(false);
  const [zs, setZs] = useState('f');
  const [win, setWin] = useState({ w: window.innerWidth, h: window.innerHeight });

  const n = useMemo(() => {
    const [c, r] = cfg.gridLayout.split('x').map(Number);
    const slots = c * r;
    const sides = Math.max(1, Math.ceil(pages.length / slots));
    const sheets = cfg.sides === 'duplex' ? Math.ceil(sides / 2) : sides;
    return { c, r, slots, sides, sheets };
  }, [cfg.gridLayout, cfg.sides, pages.length]);

  const duplex = cfg.sides === 'duplex';
  const sheetIdx = Math.min(si, n.sheets - 1);
  const front = sheetIdx * (duplex ? 2 : 1);

  useEffect(() => { setSi(0); }, [cfg.gridLayout]);
  useEffect(() => { if (si > n.sheets - 1) setSi(Math.max(0, n.sheets - 1)); }, [n.sheets, si]);

  // Collapse the card when scrolled (with hysteresis so it never flickers)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setSc((prev) => (y > 140 ? true : y < 60 ? false : prev));
    };
    const onResize = () => setWin({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  // Render only the pages the current / next sheet needs
  useEffect(() => {
    const want = [];
    const from = Math.max(0, (front - 1) * n.slots);
    const to = (front + (duplex ? 4 : 2)) * n.slots;
    for (let i = from; i < Math.min(to, pages.length); i++) want.push(pages[i]);
    doc.request(want);
  }, [front, duplex, n.slots, pages, doc.numPages]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!zoom) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') setZoom(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoom]);

  const ls = cfg.orientation === 'landscape';
  const avail = Math.min(560, win.w) - 44;
  const BASE = compact ? 112 : 170;
  const L = ls && duplex ? Math.min(BASE, (avail - 12) / 2) : BASE;

  const sheetProps = { cfg, n, list: pages, ratio: doc.ratio, urls: doc.urls, rot: rotation };
  const label = (b) => `${b ? 'BACK' : 'FRONT'} (${n.c}×${n.r})`;

  // zoom size, same maths as the reference preview
  let ZL = ls ? Math.min(win.w * 0.8, 480) : Math.min(win.h - 230, 480, win.w * 0.8 * RATIO);
  ZL = Math.max(ZL, 200);
  const zside = duplex ? zs : 'f';

  return (
    <>
      <section className={`cx-card cx-fc ${sc ? 'sc' : ''}`}>
        <div className="cx-fb">
          <span className="cx-tag">{ext}</span>
          <div className="cx-nm">
            <strong>{name}</strong>
            <small>{meta}</small>
          </div>
          <button type="button" className="cx-pl" onClick={onRotate} title="Rotate 90°">
            <RotateCw size={12} /> {rotation}°
          </button>
          {!readOnly && (
            <>
          <button type="button" className="cx-pl" onClick={onChange} title="Change document">
            <ArrowLeftRight size={12} /> <span className="lbl">Change</span>
          </button>
          <button type="button" className="cx-pl" onClick={onRemove} title="Remove" aria-label="Remove document">
            <X size={13} />
          </button>
            </>
          )}
        </div>

        <div className="cx-pv">
          {doc.loading ? (
            <div className="cx-load"><span className="cx-spin" /> Preparing preview…</div>
          ) : doc.error ? (
            <div className="cx-load" style={{ color: '#DC2626' }}>{doc.error}</div>
          ) : (
            <div className="cx-stage">
              <Sheet {...sheetProps} L={L} side={front} label={label(false)} onClick={() => { setZs('f'); setZoom(true); }} />
              {duplex && (
                <Sheet {...sheetProps} L={L} side={front + 1} label={label(true)} onClick={() => { setZs('b'); setZoom(true); }} />
              )}
            </div>
          )}

          {n.sheets > 1 && !doc.loading && (
            <div className="cx-pager">
              <button type="button" disabled={sheetIdx < 1} onClick={() => setSi(sheetIdx - 1)}>‹ Previous</button>
              <span>Sheet <b>{sheetIdx + 1}</b> / {n.sheets}</span>
              <button type="button" disabled={sheetIdx >= n.sheets - 1} onClick={() => setSi(sheetIdx + 1)}>Next ›</button>
            </div>
          )}
          {!doc.loading && !doc.error && (
            <div className="cx-cap">
              {n.sheets} physical sheet(s) · Grid {n.c}×{n.r} · {cfg.colorMode === 'bw' ? 'B&W' : 'Colour'}
              {rotation ? ` · Rotated ${rotation}°` : ''}
            </div>
          )}
        </div>
      </section>

      {zoom && createPortal(
        <div className="cx-bd" onClick={(e) => { if (e.target === e.currentTarget) setZoom(false); }}>
          <div className="cx-md">
            <div className="cx-mh">
              <strong>
                Preview <small style={{ fontWeight: 500, color: '#8492A6' }}>Sheet {sheetIdx + 1} of {n.sheets}</small>
              </strong>
              {duplex && (
                <div className="cx-seg">
                  <button type="button" className={zside === 'f' ? 'on' : ''} onClick={() => setZs('f')}>Front</button>
                  <button type="button" className={zside === 'b' ? 'on' : ''} onClick={() => setZs('b')}>Back</button>
                </div>
              )}
              <button type="button" className="x" onClick={() => setZoom(false)} aria-label="Close"><X size={15} /></button>
            </div>
            <div className="cx-mbd">
              <Sheet {...sheetProps} L={ZL} side={front + (zside === 'b' ? 1 : 0)} label={zside === 'b' ? 'BACK' : 'FRONT'} onClick={undefined} />
            </div>
            {n.sheets > 1 && (
              <div className="cx-mf">
                <button type="button" disabled={sheetIdx < 1} onClick={() => setSi(sheetIdx - 1)}>‹ Previous</button>
                <button type="button" disabled={sheetIdx >= n.sheets - 1} onClick={() => setSi(sheetIdx + 1)}>Next ›</button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
