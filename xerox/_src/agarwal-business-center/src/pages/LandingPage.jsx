import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Printer,
  BookOpen,
  ShieldCheck,
  ScanLine,
  Camera,
  CreditCard,
  ArrowRight,
  ArrowUpRight,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Check,
  Menu,
  X,
  Upload,
  SlidersHorizontal,
  PackageCheck
} from 'lucide-react';
import { clientConfig } from '../client.config.js';
import { useDemoStore } from '../store/demoStore.jsx';

const MAPS_URL = 'https://share.google/saWwgprxiDJboCjKx';

const SERVICE_ICONS = { xerox: Printer, binding: BookOpen, lamination: ShieldCheck, scanning: ScanLine, passport: Camera, visiting: CreditCard };

const STEPS = [
  { icon: Upload, title: 'Upload your file', text: 'Send a PDF or image from your phone. No app or login needed.' },
  { icon: SlidersHorizontal, title: 'Choose print options', text: 'Pick colour, paper size, copies and finishing. The price updates as you go.' },
  { icon: PackageCheck, title: 'Collect at the counter', text: 'Pay online, get a token number, and pick up your prints when they are ready.' }
];

const NAV = [
  { href: '#services', label: 'Services' },
  { href: '#how', label: 'How it works' },
  { href: '#rates', label: 'Rates' },
  { href: '#visit', label: 'Visit us' }
];

export default function LandingPage() {
  const { resetDemoData, pricing: storedPricing } = useDemoStore();
  // Merge with defaults so old/partial saved data in the browser can never break this page
  const pricing = {
    ...clientConfig.pricing,
    ...(storedPricing || {}),
    binding: { ...clientConfig.pricing.binding, ...(storedPricing?.binding || {}) },
    lamination: { ...clientConfig.pricing.lamination, ...(storedPricing?.lamination || {}) }
  };
  const [menuOpen, setMenuOpen] = useState(false);
  const c = clientConfig.contact;

  const rates = [
    { label: 'Black & white', a4: pricing.bwPerA4Page, a3: pricing.bwPerA3Page },
    { label: 'Colour', a4: pricing.colorPerA4Page, a3: pricing.colorPerA3Page }
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-brand selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#top" className="flex items-center gap-3 min-w-0">
            <img src={clientConfig.logo} alt={clientConfig.name} className="w-9 h-9 object-contain" />
            <span className="font-bold text-[15px] text-slate-900 truncate">{clientConfig.name}</span>
          </a>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} className="hover:text-brand-d transition-colors">{n.label}</a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/customer"
              className="hidden sm:inline-flex items-center gap-2 px-4 py-2 rounded-md bg-brand text-white text-sm font-semibold hover:bg-brand-d transition-colors"
            >
              Order online
            </Link>
            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMenuOpen((v) => !v)}
              className="md:hidden p-2 -mr-2 text-slate-700"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-5 py-3">
            {NAV.map((n) => (
              <a key={n.href} href={n.href} onClick={() => setMenuOpen(false)} className="block py-3 text-sm font-medium text-slate-700 border-b border-slate-100">
                {n.label}
              </a>
            ))}
            <Link to="/customer" className="block mt-3 text-center px-4 py-3 rounded-md bg-brand text-white text-sm font-semibold">
              Order online
            </Link>
          </div>
        )}
      </header>

      <main id="top">
        {/* Hero */}
        <section className="bg-slate-50 border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-5 py-14 md:py-20 grid md:grid-cols-2 gap-10 md:gap-14 items-center">
            <div>
              <p className="text-sm font-semibold text-brand-d">Xerox · Printing · Binding · Scanning</p>
              <h1 className="mt-3 text-4xl md:text-5xl font-bold leading-[1.1] text-slate-900">
                Your documents, printed and ready when you arrive.
              </h1>
              <p className="mt-5 text-base text-slate-600 leading-relaxed max-w-lg">
                {clientConfig.name} is a print and document shop for students, offices and families.
                Upload your file online, choose your options, and collect it from our counter without waiting in line.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/customer" className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-brand text-white text-sm font-semibold hover:bg-brand-d transition-colors">
                  Start a print order <ArrowRight className="w-4 h-4" />
                </Link>
                <a
                  href={`https://wa.me/${c.whatsapp}?text=${encodeURIComponent('Hi, I need help with a print job.')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:border-slate-400 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-emerald-600" /> WhatsApp us
                </a>
              </div>

              <ul className="mt-8 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-slate-600">
                {['Pay online by UPI', 'Token number for pickup', 'Typical turnaround under 5 minutes', 'Open 7 days a week'].map((t) => (
                  <li key={t} className="flex items-center gap-2"><Check className="w-4 h-4 text-brand shrink-0" />{t}</li>
                ))}
              </ul>
            </div>

            {/* Order ticket illustration */}
            <div className="relative">
              <div className="bg-white border border-slate-200 rounded-lg shadow-sm">
                <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Your order</p>
                    <p className="text-lg font-bold text-slate-900">Token A-114</p>
                  </div>
                  <span className="px-2.5 py-1 rounded bg-amber-100 text-amber-800 text-xs font-semibold">Printing</span>
                </div>
                <dl className="px-5 py-4 text-sm space-y-3">
                  {[
                    ['File', 'Project_Report_Final.pdf'],
                    ['Options', 'B&W · A4 · Double-sided'],
                    ['Copies', '2'],
                    ['Finishing', 'Spiral binding']
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4">
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="font-medium text-slate-900 text-right">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="px-5 pb-5">
                  <div className="h-2 rounded bg-slate-100 overflow-hidden">
                    <div className="h-full w-2/3 bg-brand" />
                  </div>
                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>Estimated pickup in 3 minutes</span>
                    <span className="font-semibold text-slate-900">₹148</span>
                  </div>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">Sample order shown for illustration.</p>
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="scroll-mt-16 py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-5">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Our services</h2>
            <p className="mt-2 text-slate-600 max-w-xl">Everyday document work done in one place, with clear starting prices.</p>

            <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {clientConfig.services.map((s) => {
                const Icon = SERVICE_ICONS[s.id] || Printer;
                return (
                  <div key={s.id} className="p-5 border border-slate-200 rounded-lg bg-white hover:border-brand/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <span className="w-10 h-10 rounded-md bg-brand-l text-brand-d flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </span>
                      <span className="text-xs text-slate-500">from <strong className="text-slate-900 text-sm">₹{s.startingAt}</strong></span>
                    </div>
                    <h3 className="mt-4 font-semibold text-slate-900">{s.name}</h3>
                    <p className="mt-1 text-sm text-slate-600 leading-relaxed">{s.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="scroll-mt-16 py-16 md:py-20 bg-slate-50 border-y border-slate-200">
          <div className="max-w-6xl mx-auto px-5">
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">How online ordering works</h2>
            <div className="mt-8 grid md:grid-cols-3 gap-8">
              {STEPS.map((s, i) => {
                const Icon = s.icon;
                return (
                  <div key={s.title} className="flex gap-4">
                    <div className="shrink-0 w-10 h-10 rounded-full bg-white border border-slate-300 text-slate-700 font-bold text-sm flex items-center justify-center">
                      {i + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 flex items-center gap-2">
                        <Icon className="w-4 h-4 text-brand" /> {s.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600 leading-relaxed">{s.text}</p>
                    </div>
                  </div>
                );
              })}
            </div>
            <Link to="/customer" className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-brand-d hover:underline">
              Place an order now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Rates */}
        <section id="rates" className="scroll-mt-16 py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10 items-start">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Simple, upfront rates</h2>
              <p className="mt-2 text-slate-600 max-w-md">
                Prices per page on standard paper. Double-sided pages get {pricing.duplexDiscountPercent}% off, and your total is shown before you pay.
              </p>
            </div>

            <div>
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-slate-50 text-slate-500 text-left">
                    <tr>
                      <th className="px-4 py-3 font-medium">Print type</th>
                      <th className="px-4 py-3 font-medium text-right">A4 / page</th>
                      <th className="px-4 py-3 font-medium text-right">A3 / page</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {rates.map((r) => (
                      <tr key={r.label}>
                        <td className="px-4 py-3 font-medium text-slate-900">{r.label}</td>
                        <td className="px-4 py-3 text-right">₹{r.a4}</td>
                        <td className="px-4 py-3 text-right">₹{r.a3}</td>
                      </tr>
                    ))}
                    <tr>
                      <td className="px-4 py-3 font-medium text-slate-900">Spiral binding</td>
                      <td className="px-4 py-3 text-right" colSpan={2}>₹{pricing.binding.spiral}</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-3 font-medium text-slate-900">Lamination (A4)</td>
                      <td className="px-4 py-3 text-right" colSpan={2}>₹{pricing.lamination.a4}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="mt-3 text-xs text-slate-500">Rates may change for special paper or bulk jobs. Ask at the counter.</p>
            </div>
          </div>
        </section>

        {/* Visit */}
        <section id="visit" className="scroll-mt-16 py-16 md:py-20 bg-slate-50 border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-5 grid md:grid-cols-2 gap-10">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Visit the shop</h2>
              <dl className="mt-6 space-y-5 text-sm">
                <div className="flex gap-3">
                  <MapPin className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                  <div>
                    <dt className="font-semibold text-slate-900">Address</dt>
                    <dd className="text-slate-600">{c.address}</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Clock className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                  <div>
                    <dt className="font-semibold text-slate-900">Opening hours</dt>
                    <dd className="text-slate-600">Monday to Saturday, 8:30 AM – 9:30 PM</dd>
                    <dd className="text-slate-600">Sunday, 10:00 AM – 6:00 PM</dd>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="w-5 h-5 text-brand shrink-0 mt-0.5" />
                  <div>
                    <dt className="font-semibold text-slate-900">Phone</dt>
                    <dd><a href={`tel:${c.phone.replace(/\s/g, '')}`} className="text-slate-600 hover:text-brand-d">{c.phone}</a></dd>
                  </div>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap gap-3">
                <a href={MAPS_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-brand text-white text-sm font-semibold hover:bg-brand-d transition-colors">
                  <MapPin className="w-4 h-4" /> Get directions <ArrowUpRight className="w-4 h-4" />
                </a>
                <a href={`tel:${c.phone.replace(/\s/g, '')}`} className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:border-slate-400 transition-colors">
                  <Phone className="w-4 h-4" /> Call us
                </a>
              </div>
            </div>

            <a
              href={MAPS_URL}
              target="_blank"
              rel="noreferrer"
              className="relative min-h-[260px] rounded-lg border border-slate-200 bg-[#E8EEF6] overflow-hidden flex items-center justify-center group"
              aria-label="Open location in Google Maps"
            >
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    'linear-gradient(#fff 2px, transparent 2px), linear-gradient(90deg, #fff 2px, transparent 2px)',
                  backgroundSize: '56px 56px'
                }}
              />
              <div className="relative text-center">
                <span className="mx-auto w-11 h-11 rounded-full bg-brand text-white flex items-center justify-center shadow">
                  <MapPin className="w-5 h-5" />
                </span>
                <p className="mt-3 text-sm font-semibold text-slate-800">{clientConfig.name}</p>
                <p className="text-xs text-slate-600 group-hover:underline">Open in Google Maps</p>
              </div>
            </a>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300">
        <div className="max-w-6xl mx-auto px-5 py-10 grid sm:grid-cols-3 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-3">
              <img src={clientConfig.logo} alt="" className="w-8 h-8 object-contain bg-white rounded p-0.5" />
              <span className="font-semibold text-white">{clientConfig.name}</span>
            </div>
            <p className="mt-3 text-slate-400 leading-relaxed">Print, copy, scan and binding services for students and businesses.</p>
          </div>

          <div>
            <p className="font-semibold text-white mb-3">Quick links</p>
            <ul className="space-y-2">
              {NAV.map((n) => (
                <li key={n.href}><a href={n.href} className="hover:text-white">{n.label}</a></li>
              ))}
              <li><Link to="/customer" className="hover:text-white">Order online</Link></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-white mb-3">Shop staff</p>
            <Link to="/service" className="inline-flex items-center gap-2 hover:text-white">
              Counter management login <ArrowUpRight className="w-4 h-4" />
            </Link>
            <p className="mt-4 text-slate-400">{c.email}</p>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-6xl mx-auto px-5 py-4 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-xs text-slate-500">
            <span>© {new Date().getFullYear()} {clientConfig.name}. All rights reserved.</span>
            <span className="flex items-center gap-3">
              <span>Website by <a href="https://vibecoding.in" className="underline hover:text-slate-300">Only vibecoding</a></span>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all demo orders and settings to the starting data?')) {
                    resetDemoData();
                  }
                }}
                className="text-slate-500 hover:text-slate-300 underline"
              >
                Reset demo data
              </button>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
