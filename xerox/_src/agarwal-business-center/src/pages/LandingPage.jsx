import React from 'react';
import { Link } from 'react-router-dom';
import { 
  Printer, 
  Smartphone, 
  MonitorCheck, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Phone, 
  RotateCcw,
  BookOpen,
  Camera,
  Layers,
  FileCheck2
} from 'lucide-react';
import { clientConfig } from '../client.config.js';
import { useDemoStore } from '../store/demoStore.jsx';

export default function LandingPage() {
  const { resetDemoData } = useDemoStore();

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-slate-900 selection:bg-brand selection:text-white flex flex-col font-sans">
      {/* Top Banner Ribbon */}
      <div className="bg-gradient-to-r from-brand-d via-brand to-brand-d text-white py-2 px-4 text-center text-xs font-semibold flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
        <span>Client Showcase Demo — Prepared for <strong>{clientConfig.name}</strong></span>
        <span className="hidden sm:inline opacity-75">· Zero DB/Backend Writes (Pure Simulated Sandbox)</span>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-xl backdrop-saturate-150 border-b border-slate-200/70 px-4 sm:px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={clientConfig.logo}
            alt={clientConfig.name}
            className="w-11 h-11 object-contain rounded-[14px] border border-slate-200/80 p-0.5 bg-white shadow-sm"
          />
          <div>
            <h1 className="font-extrabold text-base sm:text-lg leading-tight text-slate-900 tracking-tight">
              {clientConfig.name}
            </h1>
            <p className="text-[11px] text-slate-500 font-medium">
              {clientConfig.tagline}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset all demo orders and store state back to initial seed data?')) {
                resetDemoData();
                alert('Demo data has been reset to seed defaults.');
              }
            }}
            className="px-3.5 py-2 rounded-full bg-brand/10 hover:bg-brand/15 text-brand text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95"
            title="Reset demo data to default seed state"
          >
            <RotateCcw className="w-3.5 h-3.5 text-brand" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-bold flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
            <span>Counter Online</span>
          </span>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-8 space-y-8 sm:space-y-12">
        <section className="relative overflow-hidden rounded-[32px] p-6 sm:p-12 text-white bg-gradient-to-br from-brand-d via-[#0B4FC2] to-brand shadow-[0_30px_60px_-24px_rgba(0,70,190,0.55)]">
          <div className="relative z-10 max-w-2xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-xs font-bold text-sky-200">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Next-Generation Automated Print Counter</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08]">
              Instant Print & Xerox Desk for {clientConfig.name}
            </h2>
            <p className="text-sm sm:text-base text-sky-100/90 leading-relaxed max-w-xl">
              Experience the end-to-end connected workflow: customers upload and customize documents on their phones, while the service counter receives and prints tickets automatically.
            </p>

            <div className="pt-2 flex flex-wrap gap-4 items-center">
              <Link
                to="/customer"
                className="px-6 py-3.5 rounded-2xl bg-white text-brand-d hover:bg-sky-50 active:scale-[0.97] font-bold text-sm flex items-center gap-2 shadow-xl shadow-black/15 transition-all"
              >
                <Smartphone className="w-4 h-4 text-brand" />
                <span>Open Customer Print Desk</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/service"
                className="px-6 py-3.5 rounded-2xl ios-glass-dark hover:bg-white/20 active:scale-[0.97] text-white font-semibold text-sm flex items-center gap-2 transition-all"
              >
                <MonitorCheck className="w-4 h-4 text-sky-300" />
                <span>Open Service Management Panel</span>
              </Link>
            </div>
          </div>

          {/* iOS glass widget illustration (pure CSS) */}
          <div className="hidden lg:block absolute right-10 bottom-8 w-[380px] pointer-events-none">
            <div className="rounded-[28px] ios-glass-dark shadow-2xl overflow-hidden rotate-[-3deg]">
              <div className="px-5 pt-4 pb-3 flex items-center justify-between border-b border-white/15">
                <span className="text-[13px] font-semibold text-white">Print Counter</span>
                <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-300" /> Live
                </span>
              </div>
              <div className="p-3 space-y-2 text-xs text-white">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/12">
                  <span className="font-semibold">Canon imageRUNNER 2625</span>
                  <span className="text-[10px] text-sky-100/80">Ready · B&W</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-white/12">
                  <span className="font-semibold">Epson EcoTank L3250</span>
                  <span className="text-[10px] text-sky-100/80">Printing #A-108</span>
                </div>
                <div className="p-3 rounded-2xl bg-white text-[11px] text-slate-700">
                  Incoming order: <strong className="text-slate-900">Project_Synopsis.pdf</strong> (18 pages duplex)
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Two Big Primary Action Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Card 1: Customer View */}
          <Link
            to="/customer"
            className="group block p-6 sm:p-8 rounded-[28px] bg-white border border-slate-200/70 hover:border-brand/50 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-brand/5 rounded-full blur-2xl group-hover:bg-brand/10 transition-all pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-brand-l text-brand flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <Smartphone className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand">Customer Experience</span>
              <span className="text-xs font-semibold text-slate-400 group-hover:text-brand transition-colors flex items-center gap-1">
                Launch View <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-brand-d transition-colors">
              I'm a Customer (Print & Pay)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              Upload PDF or photo documents, customize B&W/Colour, paper size (A4/A3), grid layout, binding, inspect real page preview, and checkout with fake UPI or Cash.
            </p>
            <ul className="mt-5 space-y-2 text-xs text-slate-600 font-medium">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Live multi-page canvas preview with front/back duplex</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Instant price calculation from shop rates</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Simulated instant checkout with auto-advancing token</span>
              </li>
            </ul>
          </Link>

          {/* Card 2: Service Panel */}
          <Link
            to="/service"
            className="group block p-6 sm:p-8 rounded-[28px] bg-white border border-slate-200/70 hover:border-brand-d/50 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/5 rounded-full blur-2xl group-hover:bg-sky-500/10 transition-all pointer-events-none" />
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-brand-d flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
              <MonitorCheck className="w-6 h-6" />
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-brand-d">Counter Staff / Owner</span>
              <span className="text-xs font-semibold text-slate-400 group-hover:text-brand-d transition-colors flex items-center gap-1">
                Enter Panel <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 group-hover:text-brand-d transition-colors">
              I Run the Print Counter (Admin Desk)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-2 leading-relaxed">
              Desktop-first iOS-styled management dashboard: live orders queue, printer fleet monitors with toner levels, editable pricing rates, customer records and daily reports.
            </p>
            <ul className="mt-5 space-y-2 text-xs text-slate-600 font-medium">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-d shrink-0" />
                <span>Live orders auto-sync across tabs via BroadcastChannel</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-d shrink-0" />
                <span>Printer fleet status: Canon, HP, Epson & Photo Desk</span>
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-brand-d shrink-0" />
                <span>Editable pricing table: changing a rate updates customer total live</span>
              </li>
            </ul>
          </Link>
        </section>

        {/* Shop Services Highlight */}
        <section className="bg-white rounded-[28px] p-6 sm:p-8 border border-slate-200/70 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900">
                Available Counter Services at {clientConfig.name}
              </h3>
              <p className="text-xs text-slate-500">
                All printing and finishing is processed in-house on high-speed commercial machines.
              </p>
            </div>
            <span className="text-xs font-semibold text-brand">Walk-in & Online Orders</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
            {clientConfig.services.map((svc) => (
              <div
                key={svc.id}
                className="p-3.5 rounded-[20px] bg-slate-50/80 border border-slate-100 flex flex-col justify-between hover:border-brand/40 transition-colors"
              >
                <div>
                  <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-brand mb-2 shadow-2xs">
                    {svc.id === 'xerox' && <Printer className="w-4 h-4" />}
                    {svc.id === 'binding' && <BookOpen className="w-4 h-4" />}
                    {svc.id === 'lamination' && <Layers className="w-4 h-4" />}
                    {svc.id === 'scanning' && <FileCheck2 className="w-4 h-4" />}
                    {svc.id === 'passport' && <Camera className="w-4 h-4" />}
                    {svc.id === 'visiting' && <ShieldCheck className="w-4 h-4" />}
                  </div>
                  <h4 className="font-bold text-xs text-slate-900 leading-snug">{svc.name}</h4>
                  <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{svc.desc}</p>
                </div>
                <div className="mt-3 pt-2 border-t border-slate-200/60 text-[11px] font-black text-brand-d">
                  From ₹{svc.startingAt}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Shop Location & Contact Info */}
        <section className="p-6 rounded-[28px] bg-white/70 border border-slate-200/70 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-600">
          <div className="space-y-1 text-center sm:text-left">
            <div className="font-bold text-slate-900 flex items-center gap-1.5 justify-center sm:justify-start">
              <MapPin className="w-4 h-4 text-brand" />
              <span>{clientConfig.contact.address}</span>
            </div>
            <div className="text-[11px] text-slate-500 flex items-center gap-3 justify-center sm:justify-start">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {clientConfig.contact.hours}
              </span>
              <span className="flex items-center gap-1">
                <Phone className="w-3.5 h-3.5" /> {clientConfig.contact.phone}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/customer"
              className="px-5 py-2.5 rounded-full bg-brand text-white font-semibold hover:bg-brand-d transition-colors active:scale-95"
            >
              Order Online
            </Link>
            <Link
              to="/service"
              className="px-5 py-2.5 rounded-full bg-brand/10 text-brand font-semibold hover:bg-brand/15 transition-colors active:scale-95"
            >
              Staff Login
            </Link>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 px-4 text-center text-xs text-slate-400">
        <p>
          © {new Date().getFullYear()} {clientConfig.name} · Interactive Xerox & Print Counter Demo
        </p>
        <p className="mt-1 text-[11px] text-slate-400">
          Crafted with care by <strong>Only vibecoding</strong> (<a href="https://vibecoding.in" className="underline hover:text-brand">vibecoding.in</a>)
        </p>
      </footer>
    </div>
  );
}
