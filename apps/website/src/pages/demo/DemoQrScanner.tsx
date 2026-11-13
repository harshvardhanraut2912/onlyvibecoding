import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, Camera, Zap, ShieldCheck, Focus, QrCode } from 'lucide-react';
import { useDemo } from './DemoContext.js';

export const DemoQrScanner: React.FC = () => {
  const { completeQrScan } = useDemo();
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'seeking' | 'locking' | 'verifying' | 'connected'>('seeking');
  const [statusText, setStatusText] = useState('Aligning camera viewfinder with Table 1 QR stand...');
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => {
      setProgress(40);
      setStage('locking');
      setStatusText('QR Matrix Locked: Royal Spice Bistro • Table 1');
    }, 700);

    const t2 = setTimeout(() => {
      setProgress(75);
      setStage('verifying');
      setFlash(true);
      setTimeout(() => setFlash(false), 200);
      setStatusText('Validating Cryptographic Session Token & GPS Geofence...');
    }, 1500);

    const t3 = setTimeout(() => {
      setProgress(100);
      setStage('connected');
      setStatusText('Table 1 Verified ✓ Opening Live Digital Menu...');
    }, 2200);

    const t4 = setTimeout(() => {
      completeQrScan();
    }, 2900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [completeQrScan]);

  const isConnected = stage === 'connected';

  return (
    <div className="w-full h-full bg-slate-950 text-white flex flex-col items-center justify-between p-4 select-none relative overflow-hidden font-sans">
      {/* Flash shutter overlay */}
      {flash && (
        <div className="absolute inset-0 bg-white z-50 pointer-events-none animate-ping opacity-75" />
      )}

      {/* Optical lens vignette & dark camera grid background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_40%,rgba(0,0,0,0.85)_100%)] pointer-events-none z-10" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-25 pointer-events-none" />
      <div className="absolute top-1/4 -left-1/4 w-80 h-80 bg-rose-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-1/4 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top Camera HUD Telemetry */}
      <div className="w-full flex items-center justify-between px-2 pt-1 z-20 shrink-0">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-[10px] font-mono font-bold text-slate-300 shadow-md">
          <Camera className="w-3 h-3 text-rose-500" />
          <span>4K 60FPS • 24mm f/1.8</span>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-[10px] font-mono font-bold text-slate-300 shadow-md">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          <span>AF-C • ISO 200</span>
        </div>
      </div>

      {/* Center Viewfinder with Real Table 1 QR & Stand Mockup */}
      <div className="relative my-auto flex flex-col items-center justify-center z-20 w-full max-w-[290px]">
        {/* Holographic targeting reticle */}
        <div className="relative w-64 h-68 rounded-3xl p-3 bg-slate-900/60 backdrop-blur-md border border-slate-800 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
          {/* Laser scanning beam */}
          {!isConnected && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-rose-500 to-transparent shadow-[0_0_20px_#f43f5e] animate-bounce duration-1000 z-30 pointer-events-none" />
          )}

          {/* 4 Animated Corner Viewfinder Brackets */}
          <div className={`absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 rounded-tl-xl transition-all duration-300 z-30 ${
            isConnected ? 'border-emerald-400 scale-95' : stage === 'locking' ? 'border-rose-400 scale-100 animate-pulse' : 'border-rose-500 scale-105'
          }`} />
          <div className={`absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 rounded-tr-xl transition-all duration-300 z-30 ${
            isConnected ? 'border-emerald-400 scale-95' : stage === 'locking' ? 'border-rose-400 scale-100 animate-pulse' : 'border-rose-500 scale-105'
          }`} />
          <div className={`absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 rounded-bl-xl transition-all duration-300 z-30 ${
            isConnected ? 'border-emerald-400 scale-95' : stage === 'locking' ? 'border-rose-400 scale-100 animate-pulse' : 'border-rose-500 scale-105'
          }`} />
          <div className={`absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 rounded-br-xl transition-all duration-300 z-30 ${
            isConnected ? 'border-emerald-400 scale-95' : stage === 'locking' ? 'border-rose-400 scale-100 animate-pulse' : 'border-rose-500 scale-105'
          }`} />

          {/* Center Crosshair Target */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20 opacity-25">
            <Focus className="w-16 h-16 text-white stroke-[1]" />
          </div>

          {/* Realistic Physical Restaurant Table Stand Mockup */}
          <div className="w-full bg-[#fffdf8] rounded-2xl p-3 flex flex-col items-center justify-between relative shadow-inner text-slate-900 border border-slate-200">
            {/* Glossy Reflection Highlight */}
            <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white/60 to-transparent rounded-t-2xl pointer-events-none" />

            {/* Stand Header */}
            <div className="text-center pt-0.5">
              <div className="flex items-center justify-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600" />
                <h4 className="text-[10px] font-black tracking-wider text-slate-950 uppercase font-sans">
                  Royal Spice Bistro
                </h4>
              </div>
              <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-0.5">
                Scan to Order &amp; Dine
              </p>
            </div>

            {/* Actual Table 1 QR Code Graphic */}
            <div className="relative my-1.5 p-1 bg-white rounded-xl shadow-sm border border-slate-200/80">
              <img
                src="/table1_qr.png"
                alt="Table 1 QR Code"
                className="w-28 h-28 object-contain"
                onError={(e) => {
                  // Fallback to vector icon if image fails
                  e.currentTarget.style.display = 'none';
                  const fallback = e.currentTarget.parentElement?.querySelector('.qr-fallback');
                  if (fallback) fallback.classList.remove('hidden');
                }}
              />
              <div className="qr-fallback hidden flex items-center justify-center w-28 h-28">
                <QrCode className="w-24 h-24 text-slate-900" />
              </div>

              {/* Center Royal Spice Logo Badge */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="w-7 h-7 rounded-lg bg-rose-600 text-white flex items-center justify-center font-black text-[10px] shadow-lg border-2 border-white">
                  RS
                </div>
              </div>

              {/* Verified Lock-on Overlay */}
              {isConnected && (
                <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center text-emerald-400 animate-fade-in z-30">
                  <CheckCircle2 className="w-9 h-9 mb-1 animate-bounce text-emerald-400" />
                  <span className="text-[11px] font-black text-white">Table 1 Verified</span>
                  <span className="text-[8px] text-emerald-300 font-mono">TOKEN: RS-T1-VALID</span>
                </div>
              )}
            </div>

            {/* Table Stand Wooden Base Mockup */}
            <div className="w-full px-2 py-1 rounded-lg bg-slate-900 text-white flex items-center justify-between text-[9px] font-bold shadow-md">
              <div className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>TABLE 01</span>
              </div>
              <span className="text-rose-400 font-mono text-[8px] uppercase tracking-wider">FINE DINING</span>
            </div>
          </div>
        </div>

        {/* Progress Bar & Telemetry Readout */}
        <div className="w-60 mt-3 space-y-1.5">
          <div className="flex justify-between text-[10px] font-mono text-slate-400">
            <span className="flex items-center gap-1">
              <Zap className="w-3 h-3 text-rose-500" />
              <span>{stage.toUpperCase()}</span>
            </span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ease-out ${
                isConnected ? 'bg-emerald-500' : 'bg-gradient-to-r from-rose-600 to-amber-500'
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Bottom Status & Manual Skip Button */}
      <div className="w-full text-center pb-2 z-20 shrink-0 space-y-2">
        <p className="text-xs font-semibold text-slate-300 animate-pulse flex items-center justify-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-rose-500" />
          <span>{statusText}</span>
        </p>

        <button
          onClick={completeQrScan}
          className="text-[11px] font-bold text-slate-400 hover:text-white underline underline-offset-4 decoration-rose-500 transition-colors"
        >
          Skip scanning &amp; enter Table 1 Menu →
        </button>
      </div>
    </div>
  );
};
