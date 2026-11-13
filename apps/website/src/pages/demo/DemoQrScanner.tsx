import React, { useState, useEffect } from 'react';
import { QrCode, Sparkles, CheckCircle2, ScanLine } from 'lucide-react';
import { useDemo } from './DemoContext.js';

export const DemoQrScanner: React.FC = () => {
  const { completeQrScan, categories, isLoadingMenu } = useDemo();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Aligning camera with Table 1 QR...');
  const [isScanned, setIsScanned] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setProgress(40);
      setStatusText('Reading Royal Spice Bistro QR Token (Table 1)...');
    }, 700);

    const t2 = setTimeout(() => {
      setProgress(85);
      setStatusText('Table 1 Verified • Opening Live Menu...');
    }, 1500);

    const t3 = setTimeout(() => {
      setProgress(100);
      setIsScanned(true);
      setStatusText('Connected to Royal Spice Bistro!');
    }, 2200);

    const t4 = setTimeout(() => {
      completeQrScan();
    }, 2800);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [completeQrScan]);

  return (
    <div className="w-full h-full min-h-[580px] bg-slate-950 text-white flex flex-col items-center justify-between p-6 select-none relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 -left-1/4 w-72 h-72 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-1/4 w-72 h-72 bg-rose-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Header */}
      <div className="text-center pt-4 z-10">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-semibold uppercase tracking-wider mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          Interactive Demo
        </div>
        <h2 className="text-lg font-black tracking-tight text-white">Scan Table QR to Order</h2>
        <p className="text-xs text-slate-400 mt-0.5">Royal Spice Bistro • Table 1</p>
      </div>

      {/* Viewfinder & QR Mockup */}
      <div className="relative my-auto flex flex-col items-center justify-center z-10">
        <div className="relative w-56 h-56 rounded-3xl p-4 bg-slate-900/80 border-2 border-slate-800 shadow-2xl flex items-center justify-center overflow-hidden">
          {/* Laser scanning bar */}
          {!isScanned && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent shadow-[0_0_15px_#f43f5e] animate-bounce duration-1000 z-20 pointer-events-none" />
          )}

          {/* Corner viewfinder brackets */}
          <div className="absolute top-2 left-2 w-5 h-5 border-t-2 border-l-2 border-rose-500 rounded-tl-lg" />
          <div className="absolute top-2 right-2 w-5 h-5 border-t-2 border-r-2 border-rose-500 rounded-tr-lg" />
          <div className="absolute bottom-2 left-2 w-5 h-5 border-b-2 border-l-2 border-rose-500 rounded-bl-lg" />
          <div className="absolute bottom-2 right-2 w-5 h-5 border-b-2 border-r-2 border-rose-500 rounded-br-lg" />

          {/* Simulated QR Code SVG Graphic */}
          <div className="w-full h-full bg-white p-3 rounded-2xl flex flex-col items-center justify-center relative">
            <QrCode className="w-36 h-36 text-slate-900" />
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center font-bold text-xs shadow-md border-2 border-white">
                RS
              </div>
            </div>
            {isScanned && (
              <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center text-emerald-400 animate-fade-in">
                <CheckCircle2 className="w-12 h-12 mb-1" />
                <span className="text-xs font-bold text-white">Table 1 Verified</span>
              </div>
            )}
          </div>
        </div>

        {/* Progress indicator */}
        <div className="w-48 mt-4 bg-slate-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="bg-rose-500 h-full transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Bottom Status & Manual Skip */}
      <div className="w-full text-center pb-2 z-10">
        <p className="text-xs font-medium text-slate-300 animate-pulse">{statusText}</p>
        <button
          onClick={completeQrScan}
          className="mt-3 text-[11px] text-slate-500 hover:text-rose-400 font-semibold underline underline-offset-4 transition-colors"
        >
          Skip animation &amp; open menu →
        </button>
      </div>
    </div>
  );
};
