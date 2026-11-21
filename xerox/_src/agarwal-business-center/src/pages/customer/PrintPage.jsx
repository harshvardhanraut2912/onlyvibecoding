import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import confetti from 'canvas-confetti';
import { 
  UploadCloud, 
  FileText, 
  Image as ImageIcon, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  Printer, 
  Layers, 
  BookOpen, 
  ShieldCheck, 
  ArrowRight, 
  Sparkles, 
  AlertCircle,
  X,
  CreditCard,
  QrCode,
  DollarSign
} from 'lucide-react';
import { clientConfig } from '../../client.config.js';
import { useDemoStore } from '../../store/demoStore.jsx';
import { calculateOrderPrice } from '@shared/engine/priceCalculator.js';
import { RealDocumentPreview } from '@shared/components/DocumentPreview.jsx';
import { GridTemplatePicker } from '@shared/components/GridTemplatePicker.jsx';

export default function PrintPage() {
  const navigate = useNavigate();
  const { pricing, createOrder } = useDemoStore();

  // File upload state
  const [file, setFile] = useState(null);
  const [fileList, setFileList] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Print settings
  const [colorMode, setColorMode] = useState('bw');             // 'bw' | 'color'
  const [paperSize, setPaperSize] = useState('a4');             // 'a4' | 'a3' | 'a5'
  const [sides, setSides] = useState('single');                 // 'single' | 'duplex'
  const [gridLayout, setGridLayout] = useState('1x1');          // '1x1', '2x1', '2x2', etc.
  const [pagesPerSheet, setPagesPerSheet] = useState(1);
  const [copies, setCopies] = useState(1);
  const [pageRange, setPageRange] = useState('all');            // 'all' | 'custom'
  const [customRangeText, setCustomRangeText] = useState('1-5');
  const [paperType, setPaperType] = useState('standard75');     // 'standard75' | 'premium85' | 'bond100' | 'glossy180'
  const [binding, setBinding] = useState('none');               // 'none' | 'spiral' | 'thermal' | 'hardcover'
  const [lamination, setLamination] = useState('none');         // 'none' | 'a4' | 'a3'
  const [orientation, setOrientation] = useState('portrait');   // 'portrait' | 'landscape'

  // Document adjustments
  const [rotation, setRotation] = useState(0);
  const [scaling, setScaling] = useState('fit');
  const [contrast, setContrast] = useState(0);

  // Customer info for order
  const [customerName, setCustomerName] = useState('Rohan Agarwal');
  const [customerPhone, setCustomerPhone] = useState('+91 98224 56789');

  // Payment modal state
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('upi');    // 'upi' | 'card' | 'counter'
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [successOrder, setSuccessOrder] = useState(null);

  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    setIsUploading(true);
    setUploadProgress(25);
    const interval = setInterval(() => {
      setUploadProgress((p) => {
        if (p >= 90) {
          clearInterval(interval);
          return 90;
        }
        return p + 25;
      });
    }, 120);

    setTimeout(() => {
      clearInterval(interval);
      setUploadProgress(100);
      setFile(selected);
      setFileList([{
        name: selected.name,
        file: selected,
        type: selected.name.split('.').pop().toLowerCase(),
        size: selected.size,
        printable: true
      }]);
      setIsUploading(false);
    }, 600);
  };

  const removeFile = () => {
    setFile(null);
    setFileList([]);
  };

  // Calculate live order pricing
  const effectivePageCount = file?.name?.endsWith('.pdf') ? 3 : 1;
  const priceResult = useMemo(() => {
    return calculateOrderPrice(
      {
        pageCount: effectivePageCount,
        pageRange: pageRange === 'custom' ? customRangeText : 'all',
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
    );
  }, [effectivePageCount, pageRange, customRangeText, colorMode, paperSize, sides, pagesPerSheet, copies, paperType, binding, lamination, pricing]);

  const handleConfirmPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      const newOrder = createOrder({
        customerName,
        customerPhone,
        fileName: file?.name || 'Document.pdf',
        fileType: file?.name?.split('.').pop().toLowerCase() || 'pdf',
        fileSizeMb: file?.size ? Math.round((file.size / 1024 / 1024) * 10) / 10 : 1.2,
        pageCount: effectivePageCount,
        settings: {
          colorMode,
          paperSize,
          sides,
          pagesPerSheet,
          copies,
          paperType,
          binding,
          lamination,
          orientation,
          rotation
        },
        totalAmount: priceResult.grandTotal,
        paymentMethod: paymentMethod === 'upi' ? 'UPI QR' : paymentMethod === 'card' ? 'Online Card' : 'Cash at Counter'
      });

      setSuccessOrder(newOrder);

      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch {}
    }, 1400);
  };

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900 pb-28 font-sans selection:bg-brand selection:text-white">
      {/* Brand Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Link to="/" className="flex items-center gap-2">
            <img
              src={clientConfig.logo}
              alt={clientConfig.name}
              className="w-8 h-8 object-contain rounded-lg border border-slate-200 bg-white p-0.5"
            />
            <div>
              <span className="font-extrabold text-sm sm:text-base text-slate-900 block leading-tight">
                {clientConfig.name}
              </span>
              <span className="text-[10px] text-slate-400 font-medium">Smart Online Print Desk</span>
            </div>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-600 border border-slate-200 text-[10px] sm:text-xs font-semibold flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-brand" />
            <span>Encrypted Counter Checkout</span>
          </span>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[560px] w-full mx-auto p-3.5 sm:p-5 space-y-4">
        {/* 3-Step Stepper */}
        <div className="flex items-center justify-between text-xs font-bold text-slate-400 px-1 pt-1">
          <div className="flex items-center gap-1.5 text-brand-d">
            <span className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center text-[10px]">1</span>
            <span>Document</span>
          </div>
          <div className="flex-1 h-0.5 bg-brand mx-2" />
          <div className="flex items-center gap-1.5 text-brand-d">
            <span className="w-5 h-5 rounded-full bg-brand text-white flex items-center justify-center text-[10px]">2</span>
            <span>Customize</span>
          </div>
          <div className="flex-1 h-0.5 bg-slate-200 mx-2" />
          <div className="flex items-center gap-1.5 text-slate-400">
            <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px]">3</span>
            <span>Pay</span>
          </div>
        </div>

        {/* Hero Banner */}
        <section className="rounded-2xl p-4 sm:p-5 text-white bg-gradient-to-r from-brand-d via-[#07306D] to-brand shadow-md relative overflow-hidden">
          <div className="relative z-10 space-y-1">
            <h2 className="text-xl sm:text-2xl font-black tracking-tight leading-tight">
              Order Prints Online, Collect at Counter
            </h2>
            <p className="text-xs text-sky-100/90 leading-relaxed max-w-sm">
              Zero waiting time. Pick options, preview sheets, pay via UPI, and your order prints automatically at {clientConfig.shortName}.
            </p>
          </div>
        </section>

        {/* File Dropzone or Upload Progress */}
        {!file && (
          <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-6 sm:p-8 text-center space-y-3 hover:border-brand transition-colors">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-brand-l text-brand flex items-center justify-center mx-auto">
              <UploadCloud className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-sm text-slate-900">Drag & drop your files, or browse</p>
              <p className="text-xs text-slate-400 mt-0.5">Supports PDF, JPG, PNG & Word documents (up to 50 MB)</p>
            </div>
            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-5 py-2.5 rounded-xl bg-brand hover:bg-brand-d text-white font-bold text-xs transition-colors shadow-sm"
              >
                Choose Local File
              </button>
            </div>
          </div>
        )}

        {/* Upload Progress Indicator */}
        {isUploading && (
          <div className="bg-white rounded-2xl p-4 border border-slate-200 text-center space-y-2 shadow-xs">
            <div className="flex justify-between text-xs font-semibold text-slate-600">
              <span>Preparing file for printing...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-brand transition-all duration-200"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Sticky File Action Card + Live Document Preview */}
        {file && !isUploading && (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            {/* File info bar */}
            <div className="p-3 px-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="px-2 py-0.5 rounded bg-brand-l text-brand-d font-black text-[10px] uppercase tracking-wider shrink-0">
                  {file.name?.split('.').pop() || 'PDF'}
                </span>
                <div className="min-w-0">
                  <h4 className="font-bold text-xs text-slate-900 truncate max-w-[210px] sm:max-w-xs">
                    {file.name}
                  </h4>
                  <p className="text-[10px] text-slate-400">
                    {effectivePageCount} page(s) · {file.size ? (file.size / 1024).toFixed(0) + ' KB' : '240 KB'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={removeFile}
                  title="Remove document"
                  className="p-1.5 rounded-lg border border-slate-200 hover:bg-red-50 text-red-600 text-xs font-semibold"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Document Preview Component */}
            <div className="p-3">
              <RealDocumentPreview
                config={{
                  colorMode,
                  orientation,
                  gridLayout,
                  sides,
                  scaling,
                  contrast
                }}
                files={fileList}
                rotation={rotation}
                setRotation={setRotation}
                compact={false}
              />
            </div>
          </div>
        )}

        {/* Print Settings Card */}
        {file && !isUploading && (
          <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-black text-sm text-slate-900 uppercase tracking-wider flex items-center gap-2">
                <Printer className="w-4 h-4 text-brand" />
                <span>Print & Finish Settings</span>
              </h3>
              <span className="text-[11px] text-slate-400">Live rate applied</span>
            </div>

            {/* 1. Colour Mode */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">Print Colour</label>
              <div className="xf-seg">
                <button
                  type="button"
                  className={colorMode === 'bw' ? 'on' : ''}
                  onClick={() => setColorMode('bw')}
                >
                  B&W (Black & White) · ₹{pricing.bwPerA4Page}/pg
                </button>
                <button
                  type="button"
                  className={colorMode === 'color' ? 'on' : ''}
                  onClick={() => setColorMode('color')}
                >
                  Full Colour · ₹{pricing.colorPerA4Page}/pg
                </button>
              </div>
            </div>

            {/* 2. Paper Size & Orientation */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Paper Size</label>
                <div className="flex gap-1.5">
                  {['a4', 'a3', 'a5'].map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setPaperSize(size)}
                      className={`flex-1 py-1.5 rounded-xl border text-xs font-bold uppercase transition-all ${
                        paperSize === size
                          ? 'border-brand bg-brand-l text-brand-d'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Orientation</label>
                <div className="xf-seg">
                  <button
                    type="button"
                    className={orientation === 'portrait' ? 'on' : ''}
                    onClick={() => setOrientation('portrait')}
                  >
                    Portrait
                  </button>
                  <button
                    type="button"
                    className={orientation === 'landscape' ? 'on' : ''}
                    onClick={() => setOrientation('landscape')}
                  >
                    Landscape
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Sides (Duplex vs Single) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">Print Sides</label>
                <span className="text-[10px] text-emerald-600 font-bold">10% Duplex Discount</span>
              </div>
              <div className="xf-seg">
                <button
                  type="button"
                  className={sides === 'single' ? 'on' : ''}
                  onClick={() => setSides('single')}
                >
                  Single-Sided (1 Side / Sheet)
                </button>
                <button
                  type="button"
                  className={sides === 'duplex' ? 'on' : ''}
                  onClick={() => setSides('duplex')}
                >
                  Two-Sided (Duplex / Back-to-Back)
                </button>
              </div>
            </div>

            {/* 4. Pages Per Sheet Grid Layout */}
            <div className="pt-1">
              <GridTemplatePicker
                value={gridLayout}
                onChange={(tplId, pps) => {
                  setGridLayout(tplId);
                  setPagesPerSheet(pps);
                }}
              />
            </div>

            {/* 5. Copies Stepper & Page Range */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Number of Copies</label>
                <div className="xf-qty w-fit">
                  <button
                    type="button"
                    onClick={() => setCopies(c => Math.max(1, c - 1))}
                    disabled={copies <= 1}
                  >
                    -
                  </button>
                  <span>{copies}</span>
                  <button
                    type="button"
                    onClick={() => setCopies(c => c + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Pages to Print</label>
                <div className="xf-seg">
                  <button
                    type="button"
                    className={pageRange === 'all' ? 'on' : ''}
                    onClick={() => setPageRange('all')}
                  >
                    All ({effectivePageCount})
                  </button>
                  <button
                    type="button"
                    className={pageRange === 'custom' ? 'on' : ''}
                    onClick={() => setPageRange('custom')}
                  >
                    Custom Range
                  </button>
                </div>
                {pageRange === 'custom' && (
                  <input
                    type="text"
                    value={customRangeText}
                    onChange={e => setCustomRangeText(e.target.value)}
                    placeholder="e.g. 1-3 or 1,2"
                    className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg mt-1 font-mono"
                  />
                )}
              </div>
            </div>

            {/* 6. Paper Type Premium */}
            <div className="space-y-1.5 pt-1">
              <label className="block text-xs font-bold text-slate-700">Paper GSM & Type</label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { id: 'standard75', name: '75 GSM Standard (Xerox)', cost: 'Regular' },
                  { id: 'premium85', name: '85 GSM Premium Executive', cost: '+₹1/sheet' },
                  { id: 'bond100', name: '100 GSM Bond Paper', cost: '+₹2.5/sheet' },
                  { id: 'glossy180', name: '180 GSM Glossy Photo Card', cost: '+₹8/sheet' }
                ].map(p => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPaperType(p.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      paperType === p.id
                        ? 'border-brand bg-brand-l/70 text-brand-d font-bold'
                        : 'border-slate-200 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div className="font-semibold text-xs leading-tight">{p.name}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{p.cost}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 7. Finishing (Binding & Lamination) */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Binding Option</label>
                <select
                  value={binding}
                  onChange={e => setBinding(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  <option value="none">No Binding</option>
                  <option value="spiral">Spiral Binding (+₹40)</option>
                  <option value="thermal">Thermal Soft (+₹70)</option>
                  <option value="hardcover">Hardcover Gold (+₹150)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700">Lamination</label>
                <select
                  value={lamination}
                  onChange={e => setLamination(e.target.value)}
                  className="w-full p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  <option value="none">No Lamination</option>
                  <option value="a4">Gloss A4 (+₹25/sheet)</option>
                  <option value="a3">Gloss A3 (+₹50/sheet)</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Pay Bar */}
      {file && !isUploading && (
        <div className="fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 p-3 sm:px-6 shadow-2xl flex items-center justify-between max-w-[560px] mx-auto">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block leading-tight">
              Total ({copies} {copies === 1 ? 'copy' : 'copies'} · {priceResult.totalPhysicalSheets} sheets)
            </span>
            <div className="text-xl sm:text-2xl font-black text-brand-d font-mono leading-tight">
              ₹{priceResult.grandTotal.toFixed(2)}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsPayModalOpen(true)}
            className="px-6 sm:px-8 py-3 rounded-2xl bg-gradient-to-r from-brand to-brand-d hover:from-brand-d hover:to-brand text-white font-extrabold text-sm shadow-lg shadow-brand/30 active:scale-98 transition-all flex items-center gap-2"
          >
            <span>Proceed to Pay</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Payment & Order Placement Modal */}
      {isPayModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-black text-base text-slate-900">Confirm Print Order</h3>
                <p className="text-[11px] text-slate-400">{clientConfig.name}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsPayModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Customer Contact */}
            <div className="space-y-2">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Your Name</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase">Phone (for Token SMS)</label>
                <input
                  type="text"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold"
                />
              </div>
            </div>

            {/* Order Summary Box */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Document:</span>
                <span className="font-bold text-slate-800 truncate max-w-[180px]">{file?.name}</span>
              </div>
              <div className="flex justify-between">
                <span>Color & Sides:</span>
                <span className="font-semibold">{colorMode === 'color' ? 'Colour' : 'B&W'} · {sides === 'duplex' ? 'Duplex' : 'Single'}</span>
              </div>
              <div className="flex justify-between">
                <span>Physical Sheets:</span>
                <span className="font-semibold">{priceResult.totalPhysicalSheets} sheets ({copies} copies)</span>
              </div>
              <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-sm text-slate-900">
                <span>Payable Amount:</span>
                <span className="text-brand-d font-mono text-base">₹{priceResult.grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Payment Options */}
            <div className="space-y-2">
              <label className="block text-[11px] font-bold text-slate-500 uppercase">Select Payment Mode</label>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('upi')}
                  className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition-all ${
                    paymentMethod === 'upi'
                      ? 'border-brand bg-brand-l/50 text-brand-d font-bold ring-1 ring-brand'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-brand" />
                    <span>Instant UPI QR (GPay / PhonePe / Paytm)</span>
                  </div>
                  <span className="text-[10px] text-emerald-600 font-bold">Fastest</span>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('card')}
                  className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition-all ${
                    paymentMethod === 'card'
                      ? 'border-brand bg-brand-l/50 text-brand-d font-bold ring-1 ring-brand'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-brand" />
                    <span>Debit / Credit Card / NetBanking</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('counter')}
                  className={`w-full p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition-all ${
                    paymentMethod === 'counter'
                      ? 'border-brand bg-brand-l/50 text-brand-d font-bold ring-1 ring-brand'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-brand" />
                    <span>Pay Cash at Counter on Pickup</span>
                  </div>
                </button>
              </div>
            </div>

            {/* Action */}
            <button
              type="button"
              disabled={isProcessingPayment}
              onClick={handleConfirmPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-brand to-brand-d hover:from-brand-d hover:to-brand active:scale-98 text-white font-extrabold text-sm shadow-lg shadow-brand/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isProcessingPayment ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing Simulated Payment...</span>
                </>
              ) : (
                <>
                  <span>Pay ₹{priceResult.grandTotal.toFixed(2)} & Dispatch Order</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Payment Success & Token Modal */}
      {successOrder && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div
            className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl space-y-4"
            onClick={e => e.stopPropagation()}
          >
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-widest">
                Payment Successful
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1">
                Order Sent to Printer Desk!
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Your file is queued at {clientConfig.name}. Please quote your token number at the counter.
              </p>
            </div>

            {/* Big Token Number */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-brand-d to-brand text-white shadow-md space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-sky-200 font-bold">Counter Pickup Token</span>
              <div className="text-4xl font-black tracking-widest font-mono">
                {successOrder.token}
              </div>
              <span className="text-[10px] text-sky-100">Estimated pickup: ~3 minutes</span>
            </div>

            <div className="pt-2 space-y-2">
              <Link
                to={`/customer/order?order=${successOrder.id}`}
                className="w-full py-3.5 rounded-2xl bg-brand text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md hover:bg-brand-d transition-colors"
              >
                <span>Track Order Live Status</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={() => {
                  setSuccessOrder(null);
                  setIsPayModalOpen(false);
                }}
                className="w-full py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Print Another Document
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
