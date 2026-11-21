import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RotateCw, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, X, FileText, Maximize2 } from 'lucide-react';

function PageThumbnail({ item, config, rotation, customScale, compact }) {
  const isBw = config.colorMode === 'bw';
  const contrastFactor = (100 + (Number(config.contrast) || 0)) / 100;
  const filterStyle = isBw
    ? `grayscale(100%) contrast(${(contrastFactor * 1.1).toFixed(2)})`
    : `contrast(${contrastFactor.toFixed(2)})`;

  const mode = config.scaling || 'fit';
  const scalePercent = mode === 'custom' ? (customScale || 100) : 100;
  const objectFit = mode === 'fill' ? 'cover' : 'contain';

  return (
    <div className="w-full h-full flex items-center justify-center overflow-hidden relative bg-white">
      {item && item.url ? (
        <img
          src={item.url}
          alt="Page Preview"
          style={{
            width: mode === 'fill' ? '100%' : 'auto',
            height: mode === 'fill' ? '100%' : 'auto',
            maxWidth: mode === 'fill' ? '100%' : `${scalePercent}%`,
            maxHeight: mode === 'fill' ? '100%' : `${scalePercent}%`,
            transform: `rotate(${rotation}deg) scale(${mode === 'custom' ? customScale / 100 : 1})`,
            transformOrigin: 'center center',
            objectFit,
            filter: filterStyle,
            transition: 'transform 0.2s ease, filter 0.15s ease'
          }}
          className="rounded-[2px] border border-slate-200/80 shadow-xs"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 border border-dashed border-slate-200 rounded p-1">
          <FileText className="w-4 h-4 text-slate-300" />
          <span className="text-[8px] text-slate-400 mt-0.5">Empty Slot</span>
        </div>
      )}
    </div>
  );
}

export function RealDocumentPreview({
  config,
  files = [],
  rotation: externalRotation,
  setRotation: externalSetRotation,
  customScale: externalCustomScale,
  setCustomScale: externalSetCustomScale,
  compact = false
}) {
  const [internalRotation, setInternalRotation] = useState(0);
  const [internalCustomScale, setInternalCustomScale] = useState(100);

  const rotation = externalRotation !== undefined ? externalRotation : internalRotation;
  const setRotation = externalSetRotation || setInternalRotation;
  const customScale = externalCustomScale !== undefined ? externalCustomScale : internalCustomScale;
  const setCustomScale = externalSetCustomScale || setInternalCustomScale;

  const [docPages, setDocPages] = useState([]);
  const [currentSheetIndex, setCurrentSheetIndex] = useState(0);
  const [zoomSide, setZoomSide] = useState(null); // null | 'front' | 'back'
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;

    const parseFiles = async () => {
      setLoading(true);
      const list = [];
      const base = import.meta.env.BASE_URL || '/';

      for (const f of files) {
        const ext = (f.name || '').split('.').pop().toLowerCase();

        if (ext === 'pdf') {
          try {
            let buffer;
            if (f.file instanceof Blob) {
              buffer = await f.file.arrayBuffer();
            } else if (f.url) {
              const res = await fetch(f.url);
              buffer = await res.arrayBuffer();
            }

            if (buffer) {
              const pdfjs = await import('pdfjs-dist');
              pdfjs.GlobalWorkerOptions.workerSrc = `${base}pdf.worker.min.mjs`;

              const doc = await pdfjs.getDocument({
                data: new Uint8Array(buffer),
                useSystemFonts: true
              }).promise;

              const total = doc.numPages;
              for (let p = 1; p <= Math.min(total, 12); p++) {
                const page = await doc.getPage(p);
                const unscaledViewport = page.getViewport({ scale: 1.0 });
                const scale = 500 / unscaledViewport.width;
                const viewport = page.getViewport({ scale: Math.max(scale, 0.5) });

                const canvas = document.createElement('canvas');
                canvas.width = viewport.width;
                canvas.height = viewport.height;
                const ctx = canvas.getContext('2d');

                await page.render({ canvasContext: ctx, viewport }).promise;
                const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
                const objectUrl = URL.createObjectURL(blob);

                list.push({
                  type: 'image',
                  url: objectUrl,
                  pageNum: p,
                  fileName: f.name
                });
              }
            }
          } catch (e) {
            console.error('PDF preview error:', e);
          }
        } else if (['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
          list.push({
            type: 'image',
            url: f.preview || (f.file instanceof Blob ? URL.createObjectURL(f.file) : f.url),
            pageNum: 1,
            fileName: f.name
          });
        }
      }

      if (active) {
        setDocPages(list);
        setCurrentSheetIndex(0);
        setLoading(false);
      }
    };

    if (files && files.length > 0) {
      parseFiles();
    } else {
      setDocPages([]);
      setCurrentSheetIndex(0);
      setLoading(false);
    }

    return () => { active = false; };
  }, [files]);

  // Determine grid shape
  const normalizedGrid = String(config.gridLayout || '1x1').toLowerCase();
  const [rawCols, rawRows] = normalizedGrid.includes('x')
    ? normalizedGrid.split('x').map(n => parseInt(n, 10))
    : [1, 1];
  const safeCols = Math.max(1, !isNaN(rawCols) && rawCols > 0 ? rawCols : 1);
  const safeRows = Math.max(1, !isNaN(rawRows) && rawRows > 0 ? rawRows : 1);
  const slotsPerSide = safeCols * safeRows;

  useEffect(() => {
    setCurrentSheetIndex(0);
  }, [config.gridLayout, config.sides]);

  const expandedPages = [...docPages];
  const isDuplex = config.sides === 'duplex';
  const totalSlotsPerPhysicalSheet = slotsPerSide * (isDuplex ? 2 : 1);
  const totalSheets = Math.max(1, Math.ceil((expandedPages.length || 1) / totalSlotsPerPhysicalSheet));
  const safeSheetIndex = Math.min(currentSheetIndex, Math.max(0, totalSheets - 1));

  const frontStartIndex = safeSheetIndex * totalSlotsPerPhysicalSheet;
  const backStartIndex = frontStartIndex + slotsPerSide;

  const frontPages = Array.from({ length: slotsPerSide }, (_, i) => expandedPages[frontStartIndex + i] || null);
  const backPages = isDuplex ? Array.from({ length: slotsPerSide }, (_, i) => expandedPages[backStartIndex + i] || null) : [];

  const handleRotate = () => {
    setRotation(r => (r + 90) % 360);
  };

  const isLandscape = config.orientation === 'landscape';

  return (
    <div className="w-full flex flex-col items-center gap-3">
      {/* Rotation & scaling toolbar (non-compact) */}
      {!compact && (
        <div className="w-full flex items-center justify-between gap-2 p-2 px-3 rounded-xl bg-slate-100 border border-slate-200 text-xs">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleRotate}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-700 hover:text-brand flex items-center gap-1.5 shadow-2xs"
            >
              <RotateCw className="w-3.5 h-3.5" />
              <span>Rotate ({rotation}°)</span>
            </button>
            <span className="text-[11px] text-slate-500 font-medium">
              Layout: {safeCols}×{safeRows} ({slotsPerSide} slots)
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[10px] text-slate-400">Tap sheets to zoom</span>
          </div>
        </div>
      )}

      {/* Sheets Stage */}
      <div className="w-full bg-[#EBF1F7] p-3 sm:p-4 rounded-2xl border border-slate-200/90 flex flex-wrap justify-center items-center gap-3 sm:gap-4 overflow-hidden shadow-inner min-h-[170px]">
        {loading ? (
          <div className="py-8 text-center text-xs text-slate-400 flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-brand border-t-transparent rounded-full animate-spin" />
            <span>Rendering high-resolution document preview...</span>
          </div>
        ) : (
          <>
            {/* Front Sheet */}
            <div
              onClick={() => setZoomSide('front')}
              className={`relative bg-white rounded-md border border-slate-300 shadow-md p-2 flex flex-col justify-between transition-transform duration-150 hover:scale-[1.01] cursor-zoom-in ${
                isLandscape ? 'w-48 h-36' : 'w-36 h-48 sm:w-40 sm:h-52'
              }`}
            >
              <div
                className="w-full flex-1 grid gap-1 p-0.5 overflow-hidden"
                style={{
                  gridTemplateColumns: `repeat(${safeCols}, 1fr)`,
                  gridTemplateRows: `repeat(${safeRows}, 1fr)`
                }}
              >
                {frontPages.map((item, idx) => (
                  <div key={idx} className="relative rounded overflow-hidden border border-slate-100 bg-slate-50/50">
                    <span className="absolute top-0.5 left-0.5 z-10 px-1 py-0.2 bg-black/60 text-white rounded text-[8px] font-mono">
                      {item ? `P${item.pageNum}` : `#${frontStartIndex + idx + 1}`}
                    </span>
                    <PageThumbnail
                      item={item}
                      config={config}
                      rotation={rotation}
                      customScale={customScale}
                      compact={compact}
                    />
                  </div>
                ))}
              </div>
              <div className="pt-1.5 flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                <span>Front Side</span>
                <Maximize2 className="w-3 h-3 text-brand" />
              </div>
            </div>

            {/* Back Sheet if Duplex */}
            {isDuplex && (
              <div
                onClick={() => setZoomSide('back')}
                className={`relative bg-white rounded-md border border-slate-300 shadow-md p-2 flex flex-col justify-between transition-transform duration-150 hover:scale-[1.01] cursor-zoom-in ${
                  isLandscape ? 'w-48 h-36' : 'w-36 h-48 sm:w-40 sm:h-52'
                }`}
              >
                <div
                  className="w-full flex-1 grid gap-1 p-0.5 overflow-hidden"
                  style={{
                    gridTemplateColumns: `repeat(${safeCols}, 1fr)`,
                    gridTemplateRows: `repeat(${safeRows}, 1fr)`
                  }}
                >
                  {backPages.map((item, idx) => (
                    <div key={idx} className="relative rounded overflow-hidden border border-slate-100 bg-slate-50/50">
                      <span className="absolute top-0.5 left-0.5 z-10 px-1 py-0.2 bg-black/60 text-white rounded text-[8px] font-mono">
                        {item ? `P${item.pageNum}` : `#${backStartIndex + idx + 1}`}
                      </span>
                      <PageThumbnail
                        item={item}
                        config={config}
                        rotation={rotation}
                        customScale={customScale}
                        compact={compact}
                      />
                    </div>
                  ))}
                </div>
                <div className="pt-1.5 flex items-center justify-between text-[9px] font-bold text-slate-400 uppercase tracking-wider">
                  <span>Back Side (Flip)</span>
                  <Maximize2 className="w-3 h-3 text-brand" />
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Sheet Pagination */}
      {totalSheets > 1 && (
        <div className="w-full flex items-center justify-between gap-3 text-xs">
          <button
            type="button"
            disabled={safeSheetIndex === 0}
            onClick={() => setCurrentSheetIndex(i => Math.max(0, i - 1))}
            className="flex-1 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Prev Sheet
          </button>
          <span className="font-bold text-slate-600 px-2 font-mono text-[11px]">
            Sheet {safeSheetIndex + 1} of {totalSheets}
          </span>
          <button
            type="button"
            disabled={safeSheetIndex >= totalSheets - 1}
            onClick={() => setCurrentSheetIndex(i => Math.min(totalSheets - 1, i + 1))}
            className="flex-1 py-1.5 rounded-lg border border-slate-200 bg-white font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 flex items-center justify-center gap-1"
          >
            Next Sheet <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tap-To-Zoom Modal via Portal */}
      {zoomSide && typeof document !== 'undefined' && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in"
          onClick={() => setZoomSide(null)}
        >
          <div
            className="bg-white rounded-3xl max-w-xl w-full p-5 shadow-2xl flex flex-col gap-4 max-h-[90vh]"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  {zoomSide === 'front' ? 'Front Sheet Preview' : 'Back Sheet Preview'} · Sheet {safeSheetIndex + 1}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {safeCols}×{safeRows} grid layout · {config.colorMode === 'color' ? 'Full Colour' : 'Greyscale B&W'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setZoomSide(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 p-4 rounded-2xl flex items-center justify-center min-h-[360px]">
              <div
                className={`bg-white rounded-lg shadow-xl p-3 grid gap-2 border border-slate-200 ${
                  isLandscape ? 'w-full aspect-[1.414/1]' : 'w-full max-w-sm aspect-[1/1.414]'
                }`}
                style={{
                  gridTemplateColumns: `repeat(${safeCols}, 1fr)`,
                  gridTemplateRows: `repeat(${safeRows}, 1fr)`
                }}
              >
                {(zoomSide === 'front' ? frontPages : backPages).map((item, idx) => (
                  <div key={idx} className="relative rounded overflow-hidden border border-slate-200 bg-white shadow-2xs">
                    <span className="absolute top-1 left-1 z-10 px-1.5 py-0.5 bg-black/70 text-white rounded text-[10px] font-mono">
                      {item ? `Page ${item.pageNum}` : `Slot ${idx + 1}`}
                    </span>
                    <PageThumbnail
                      item={item}
                      config={config}
                      rotation={rotation}
                      customScale={customScale}
                      compact={false}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={handleRotate}
                className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-xs flex items-center gap-1.5 hover:bg-slate-50"
              >
                <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
              </button>
              <button
                type="button"
                onClick={() => setZoomSide(null)}
                className="px-5 py-2 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
