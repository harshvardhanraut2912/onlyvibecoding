import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { UploadCloud, ShieldCheck, ArrowRight, ArrowLeft, ChevronDown, ChevronsDown, QrCode, CreditCard, Banknote } from 'lucide-react';
import { clientConfig } from '../../client.config.js';
import { useDemoStore } from '../../store/demoStore.jsx';
import { calculateOrderPrice } from '@shared/engine/priceCalculator.js';
import StickyPreview, { useDocument } from './StickyPreview.jsx';
import './customer.css';

const MAX_MB = 30;
const GRIDS = ['1x1', '2x1', '1x2', '2x2', '3x2', '3x3'];
const PAPER_TYPES = [
  { id: 'standard75', name: '75 GSM' },
  { id: 'premium85', name: '85 GSM' },
  { id: 'bond100', name: '100 GSM' },
  { id: 'glossy180', name: '180 GSM Gloss' },
  { id: 'matte180', name: '180 GSM Matte' }
];
const BINDINGS = [
  { id: 'none', name: 'None' },
  { id: 'spiral', name: 'Spiral' },
  { id: 'thermal', name: 'Thermal' },
  { id: 'hardcover', name: 'Hardcover' }
];
const LAMS = [
  { id: 'none', name: 'None' },
  { id: 'a4', name: 'A4 gloss' },
  { id: 'a3', name: 'A3 gloss' }
];

/** "1-3, 5, 8-9" -> [1,2,3,5,8,9] (clamped to the document) */
function parseRange(text, total) {
  const out = new Set();
  String(text || '').split(',').forEach((part) => {
    const p = part.trim();
    if (!p) return;
    const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      let a = parseInt(m[1], 10);
      let b = parseInt(m[2], 10);
      if (a > b) [a, b] = [b, a];
      for (let i = Math.max(1, a); i <= Math.min(total, b); i++) out.add(i);
    } else if (/^\d+$/.test(p)) {
      const v = parseInt(p, 10);
      if (v >= 1 && v <= total) out.add(v);
    }
  });
  return [...out].sort((x, y) => x - y);
}

const fmtSize = (b) => (b >= 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export default function PrintPage() {
  const navigate = useNavigate();
  const { pricing, createOrder } = useDemoStore();

  // File
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);
  const doc = useDocument(file);

  // Print settings
  const [colorMode, setColorMode] = useState('bw');
  const [paperSize, setPaperSize] = useState('a4');
  const [sides, setSides] = useState('single');
  const [gridLayout, setGridLayout] = useState('1x1');
  const [copies, setCopies] = useState(1);
  const [paperType, setPaperType] = useState('standard75');
  const [binding, setBinding] = useState('none');
  const [lamination, setLamination] = useState('none');
  const [pageRange, setPageRange] = useState('all');
  const [rangeText, setRangeText] = useState('1-3');
  const [orientation, setOrientation] = useState('portrait');
  const [scaling, setScaling] = useState('fit');
  const [customScale, setCustomScale] = useState(100);
  const [contrast, setContrast] = useState(0);
  const [rotation, setRotation] = useState(0);

  // Checkout
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [isPayOpen, setIsPayOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [isPaying, setIsPaying] = useState(false);
  const [toast, setToast] = useState('');
  const [advOpen, setAdvOpen] = useState(false);
  const ckRef = useRef(null);
  const [moreBelow, setMoreBelow] = useState(false);

  const showToast = (t) => {
    setToast(t);
    setTimeout(() => setToast(''), 2200);
  };

  // Pages that will actually be printed
  const allPages = useMemo(() => Array.from({ length: doc.numPages }, (_, i) => i + 1), [doc.numPages]);
  const rangeList = useMemo(() => parseRange(rangeText, doc.numPages), [rangeText, doc.numPages]);
  const rangeInvalid = pageRange === 'custom' && rangeList.length === 0;
  const pages = pageRange === 'custom' && rangeList.length ? rangeList : allPages;

  const [c, r] = gridLayout.split('x').map(Number);
  const pagesPerSheet = c * r;

  const price = useMemo(
    () =>
      calculateOrderPrice(
        {
          pageCount: Math.max(1, pages.length),
          pageRange: 'all',
          colorMode,
          paperSize,
          sides,
          pagesPerSheet,
          copies,
          paperType,
          binding,
          lamination
        },
        pricing
      ),
    [pages.length, colorMode, paperSize, sides, pagesPerSheet, copies, paperType, binding, lamination, pricing]
  );

  const hasFile = !!file && !isUploading;
  const ready = hasFile && !doc.loading && !doc.error && doc.numPages > 0;
  const step = isPayOpen ? 3 : file ? 2 : 1;

  // Announce when the document is ready
  const announced = useRef(null);
  useEffect(() => {
    if (ready && announced.current !== file) {
      announced.current = file;
      showToast(`Document ready · ${doc.numPages} page${doc.numPages > 1 ? 's' : ''}`);
    }
  }, [ready, file, doc.numPages]);

  useEffect(() => {
    if (!isPayOpen) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isPayOpen]);

  // "scroll down" hint on the checkout screen
  useEffect(() => {
    if (!isPayOpen) return undefined;
    const el = ckRef.current;
    if (!el) return undefined;
    const check = () => setMoreBelow(el.scrollHeight - el.scrollTop - el.clientHeight > 24);
    check();
    el.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(check) : null;
    if (ro) { ro.observe(el); Array.from(el.children).forEach((c) => ro.observe(c)); }
    return () => { el.removeEventListener('scroll', check); window.removeEventListener('resize', check); ro && ro.disconnect(); };
  }, [isPayOpen, paymentMethod, doc.numPages]);

  /* ---------- file handling ---------- */
  const resetSettings = () => {
    setColorMode('bw'); setPaperSize('a4'); setSides('single'); setGridLayout('1x1'); setCopies(1);
    setPaperType('standard75'); setBinding('none'); setLamination('none'); setPageRange('all');
    setOrientation('portrait'); setScaling('fit'); setCustomScale(100); setContrast(0); setRotation(0);
  };

  const acceptFile = (selected) => {
    if (!selected) return;
    const ext = selected.name.split('.').pop().toLowerCase();
    if (!['pdf', 'jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
      setUploadError('Please choose a PDF, JPG or PNG file.');
      return;
    }
    if (selected.size > MAX_MB * 1024 * 1024) {
      setUploadError(`That file is larger than ${MAX_MB} MB.`);
      return;
    }
    setUploadError('');
    setIsUploading(true);
    setUploadProgress(0);
    let p = 0;
    const t = setInterval(() => {
      p = Math.min(100, p + Math.random() * 18 + 10);
      setUploadProgress(Math.round(p));
      if (p >= 100) {
        clearInterval(t);
        setTimeout(() => {
          setFile(selected);
          setRotation(0);
          setIsUploading(false);
          window.scrollTo({ top: 0 });
        }, 200);
      }
    }, 80);
  };

  const onInput = (e) => {
    acceptFile(e.target.files?.[0]);
    e.target.value = '';
  };

  const removeFile = () => {
    setFile(null);
    resetSettings();
    setCustomerName('');
    setCustomerPhone('');
    window.scrollTo({ top: 0 });
  };

  /* ---------- payment ---------- */
  const confirmPayment = () => {
    setIsPaying(true);
    setTimeout(() => {
      const ext = file.name.split('.').pop().toLowerCase();
      const order = createOrder({
        customerName: customerName.trim() || 'Walk-in Guest',
        customerPhone: customerPhone.trim() || undefined,
        fileName: file.name,
        fileType: ext,
        fileSizeMb: Math.round((file.size / 1024 / 1024) * 10) / 10,
        pageCount: pages.length,
        settings: {
          colorMode, paperSize, sides, pagesPerSheet, copies, paperType, binding, lamination, orientation, rotation
        },
        totalAmount: price.grandTotal,
        paymentMethod: paymentMethod === 'upi' ? 'UPI QR' : paymentMethod === 'card' ? 'Online Card' : 'Cash at Counter'
      });
      navigate(`/customer/thanks?order=${order.id}&token=${encodeURIComponent(order.token)}`);
    }, 1400);
  };

  const cfg = { colorMode, sides, gridLayout, orientation, scaling, customScale, contrast };
  const ext = file ? file.name.split('.').pop().toLowerCase() : '';
  const rate = (v) => (v ? `+₹${v}` : 'Included');

  return (
    <div className="cx-root">
      <header className="cx-top">
        <Link to="/" className="cx-brand">
          <img src={clientConfig.logo} alt="" />
          <span>{clientConfig.name}</span>
        </Link>
        <span className="cx-sec"><ShieldCheck size={14} color="var(--brand)" /> Secure checkout</span>
      </header>

      <main className="cx-page">
        {/* Stepper */}
        <div className="cx-steps">
          {['Upload', 'Settings', 'Pay'].map((l, i) => {
            const num = i + 1;
            const cls = step > num ? 'dn' : step === num ? 'on' : '';
            return (
              <React.Fragment key={l}>
                <span className={cls}><b>{step > num ? '✓' : num}</b>{l}</span>
                {i < 2 && <hr className={step > num ? 'on' : ''} />}
              </React.Fragment>
            );
          })}
        </div>

        {/* Hidden file input (always mounted so "Change" works) */}
        <input ref={fileInputRef} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" className="hidden" onChange={onInput} />

        {!file && !isUploading && (
          <>
            <section className="cx-hero">
              <h1>Print it.<br />Skip the queue.</h1>
              <p>Upload your file, choose how it should look, and send your order straight to the counter at {clientConfig.shortName}.</p>
            </section>

            <div
              className={`cx-dz ${dragOver ? 'drag' : ''}`}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => { e.preventDefault(); setDragOver(false); acceptFile(e.dataTransfer.files?.[0]); }}
            >
              <span className="ic"><UploadCloud size={24} /></span>
              <strong>Tap to select your file</strong>
              <small>PDF, JPG, PNG · up to {MAX_MB} MB</small>
              <button type="button" className="cx-btn" style={{ marginTop: 10 }} onClick={() => fileInputRef.current?.click()}>
                Browse files
              </button>
              {uploadError && <p className="cx-err">{uploadError}</p>}
            </div>
          </>
        )}

        {isUploading && (
          <div className="cx-up">
            <strong>Uploading…</strong>
            <div className="cx-bar"><i style={{ width: `${uploadProgress}%` }} /></div>
            <small style={{ color: '#8492A6' }}>{uploadProgress}%</small>
          </div>
        )}

        {hasFile && (
          <>
            <StickyPreview
              doc={doc}
              cfg={cfg}
              pages={pages}
              rotation={rotation}
              onRotate={() => setRotation((v) => (v + 90) % 360)}
              name={file.name}
              ext={ext}
              meta={doc.numPages ? `${doc.numPages} page${doc.numPages > 1 ? 's' : ''} · ${fmtSize(file.size)}` : fmtSize(file.size)}
              onChange={() => fileInputRef.current?.click()}
              onRemove={removeFile}
            />

            <section className="cx-card cx-set">
              <h2>Print settings<small>Preview updates instantly</small></h2>

              <div className="cx-fl">
                <label>Colour</label>
                <div className="cx-seg">
                  <button type="button" className={colorMode === 'bw' ? 'on' : ''} onClick={() => setColorMode('bw')}>Black &amp; white</button>
                  <button type="button" className={colorMode === 'color' ? 'on' : ''} onClick={() => setColorMode('color')}>Full colour</button>
                </div>
              </div>

              <div className="cx-fl">
                <label>Paper size</label>
                <div className="cx-chips">
                  {['a4', 'a3', 'a5'].map((s) => (
                    <button key={s} type="button" className={paperSize === s ? 'on' : ''} onClick={() => setPaperSize(s)}>{s.toUpperCase()}</button>
                  ))}
                </div>
              </div>

              <div className="cx-ln">
                <div><b>Double-sided</b><small>Print on both sides · {pricing.duplexDiscountPercent}% off</small></div>
                <button
                  type="button"
                  className={`cx-tog ${sides === 'duplex' ? 'on' : ''}`}
                  aria-label="Double-sided"
                  aria-pressed={sides === 'duplex'}
                  onClick={() => setSides(sides === 'duplex' ? 'single' : 'duplex')}
                />
              </div>

              <div className="cx-ln">
                <div><b>Copies</b><small>Of the entire document</small></div>
                <div className="cx-qty">
                  <button type="button" disabled={copies <= 1} onClick={() => setCopies((v) => Math.max(1, v - 1))}>−</button>
                  <b>{copies}</b>
                  <button type="button" onClick={() => setCopies((v) => Math.min(99, v + 1))}>+</button>
                </div>
              </div>

              <div className="cx-fl">
                <label>Pages per sheet</label>
                <div className="cx-gp">
                  {GRIDS.map((g) => {
                    const [gc, gr] = g.split('x').map(Number);
                    return (
                      <button key={g} type="button" className={gridLayout === g ? 'on' : ''} onClick={() => setGridLayout(g)}>
                        <span className="cx-gm" style={{ gridTemplateColumns: `repeat(${gc},1fr)`, gridTemplateRows: `repeat(${gr},1fr)` }}>
                          {Array.from({ length: gc * gr }).map((_, i) => <i key={i} />)}
                        </span>
                        {gc}×{gr}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className={`cx-adv ${advOpen ? 'open' : ''}`}>
                <button type="button" className="cx-advb" aria-expanded={advOpen} onClick={() => setAdvOpen((v) => !v)}>
                  <span>Advanced details</span>
                  <i><ChevronDown size={16} /></i>
                </button>
                <div className="cx-acc"><div className="cx-acc-in">
                <div className="cx-mb">
                  <div className="cx-fl">
                    <label>Paper type</label>
                    <div className="cx-chips">
                      {PAPER_TYPES.map((pt) => (
                        <button key={pt.id} type="button" className={paperType === pt.id ? 'on' : ''} onClick={() => setPaperType(pt.id)}>{pt.name}</button>
                      ))}
                    </div>
                  </div>

                  <div className="cx-fl">
                    <label>Binding</label>
                    <div className="cx-chips">
                      {BINDINGS.map((b) => (
                        <button key={b.id} type="button" className={binding === b.id ? 'on' : ''} onClick={() => setBinding(b.id)}>
                          {b.name}
                          <small>{pricing.binding?.[b.id] ? `+₹${pricing.binding[b.id]}` : 'No charge'}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="cx-fl">
                    <label>Lamination</label>
                    <div className="cx-chips">
                      {LAMS.map((l) => (
                        <button key={l.id} type="button" className={lamination === l.id ? 'on' : ''} onClick={() => setLamination(l.id)}>
                          {l.name}
                          <small>{pricing.lamination?.[l.id] ? `+₹${pricing.lamination[l.id]} / sheet` : 'No charge'}</small>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="cx-fl">
                    <label>Pages to print <em>· {pages.length} of {doc.numPages}</em></label>
                    <div className="cx-seg">
                      <button type="button" className={pageRange === 'all' ? 'on' : ''} onClick={() => setPageRange('all')}>All pages</button>
                      <button type="button" className={pageRange === 'custom' ? 'on' : ''} onClick={() => setPageRange('custom')}>Custom range</button>
                    </div>
                    {pageRange === 'custom' && (
                      <>
                        <input type="text" inputMode="numeric" value={rangeText} onChange={(e) => setRangeText(e.target.value)} placeholder="e.g. 1-3, 5, 8-10" />
                        {rangeInvalid && <p className="cx-err">Enter page numbers between 1 and {doc.numPages}. Printing all pages for now.</p>}
                      </>
                    )}
                  </div>

                  <div className="cx-fl">
                    <label>Orientation</label>
                    <div className="cx-seg">
                      <button type="button" className={orientation === 'portrait' ? 'on' : ''} onClick={() => setOrientation('portrait')}>Portrait</button>
                      <button type="button" className={orientation === 'landscape' ? 'on' : ''} onClick={() => setOrientation('landscape')}>Landscape</button>
                    </div>
                  </div>

                  <div className="cx-fl">
                    <label>Scaling mode</label>
                    <div className="cx-seg">
                      {[['fit', 'Fit'], ['fill', 'Fill'], ['custom', 'Custom']].map(([v, l]) => (
                        <button key={v} type="button" className={scaling === v ? 'on' : ''} onClick={() => setScaling(v)}>{l}</button>
                      ))}
                    </div>
                  </div>

                  {scaling === 'custom' && (
                    <div className="cx-fl">
                      <label>Custom size · {customScale}%</label>
                      <input type="range" min={30} max={200} value={customScale} onChange={(e) => setCustomScale(+e.target.value)} />
                    </div>
                  )}

                  <div className="cx-fl">
                    <label>Contrast <em>· {contrast > 0 ? `+${contrast}` : contrast}</em></label>
                    <input type="range" min={-50} max={50} value={contrast} onChange={(e) => setContrast(+e.target.value)} />
                  </div>
                </div>
                </div></div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* Sticky pay bar */}
      {ready && (
        <aside className="cx-pay">
          <div className="t">
            <strong>₹{price.grandTotal}</strong>
            <span>
              {price.totalPhysicalSheets} sheet{price.totalPhysicalSheets > 1 ? 's' : ''} · {pages.length} page{pages.length > 1 ? 's' : ''} × {copies} cop{copies > 1 ? 'ies' : 'y'}
            </span>
          </div>
          <button type="button" className="cx-btn" onClick={() => setIsPayOpen(true)}>
            Pay &amp; send <ArrowRight size={16} />
          </button>
        </aside>
      )}

      {/* Confirm & pay: full screen, preview on top */}
      {isPayOpen && (
        <div className="cx-ck">
          <div className="cx-ckh">
            <button type="button" className="cx-pl" disabled={isPaying} onClick={() => setIsPayOpen(false)} aria-label="Back"><ArrowLeft size={14} /> Back</button>
            <strong>Confirm &amp; pay</strong>
            <span style={{ width: 62 }} />
          </div>
          <div className="cx-ckb" ref={ckRef}>
            <StickyPreview
              readOnly
              compact
              doc={doc}
              cfg={cfg}
              pages={pages}
              rotation={rotation}
              onRotate={() => {}}
              name={file?.name}
              ext={ext}
              meta={`${pages.length} page${pages.length > 1 ? 's' : ''} · ${price.totalPhysicalSheets} sheet${price.totalPhysicalSheets > 1 ? 's' : ''}`}
              onChange={() => {}}
              onRemove={() => {}}
            />

            <section className="cx-card cx-pm">
              <div className="cx-in">
                <div>
                  <label>Your name</label>
                  <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Enter your name" autoComplete="name" />
                </div>
                <div>
                  <label>Mobile number</label>
                  <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="Enter mobile number" inputMode="tel" autoComplete="tel" />
                </div>
              </div>

              <div className="cx-sum">
                <div className="cx-rw"><span>Print</span><b>{colorMode === 'bw' ? 'B&W' : 'Colour'} · {paperSize.toUpperCase()} · {sides === 'duplex' ? 'Double' : 'Single'}-sided</b></div>
                <div className="cx-rw"><span>Pages</span><b>{pages.length} × {copies} cop{copies > 1 ? 'ies' : 'y'}</b></div>
                <div className="cx-rw"><span>Sheets</span><b>{price.totalPhysicalSheets}</b></div>
                <div className="cx-rw tot"><span>Total</span><b>₹{price.grandTotal}</b></div>
              </div>

              {[
                { id: 'upi', icon: QrCode, label: 'Pay by UPI', tag: 'Fastest' },
                { id: 'card', icon: CreditCard, label: 'Card / NetBanking' },
                { id: 'counter', icon: Banknote, label: 'Pay cash at counter' }
              ].map((o) => {
                const Icon = o.icon;
                return (
                  <button key={o.id} type="button" className={`cx-opt ${paymentMethod === o.id ? 'on' : ''}`} onClick={() => setPaymentMethod(o.id)}>
                    <Icon size={18} color="var(--brand)" /> {o.label} {o.tag && <em>{o.tag}</em>}
                  </button>
                );
              })}
            </section>
          </div>

          {moreBelow && (
            <button type="button" className="cx-more" aria-label="Scroll down to see payment methods" onClick={() => ckRef.current?.scrollBy({ top: 220, behavior: 'smooth' })}>
              <ChevronsDown size={18} />
            </button>
          )}

          <div className="cx-ckpay">
            <div className="t"><strong>₹{price.grandTotal}</strong><span>{price.totalPhysicalSheets} sheet{price.totalPhysicalSheets > 1 ? 's' : ''} · {pages.length} page{pages.length > 1 ? 's' : ''}</span></div>
            <button type="button" className="cx-btn cx-ios" disabled={isPaying} onClick={confirmPayment}>
              {isPaying ? (<><span className="cx-spin" style={{ borderColor: 'rgba(255,255,255,.4)', borderTopColor: '#fff' }} /> Processing…</>) : paymentMethod === 'counter' ? 'Send to counter' : `Pay ₹${price.grandTotal}`}
            </button>
          </div>
        </div>
      )}

      {toast && <div className="cx-toast">{toast}</div>}
    </div>
  );
}
