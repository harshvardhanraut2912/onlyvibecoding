import React, { useEffect } from 'react';
import { 
  Smartphone, 
  ChefHat, 
  Users, 
  RotateCcw, 
  Sparkles, 
  Flame, 
  Bell, 
  Utensils, 
  ExternalLink,
  Volume2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { DemoProvider, useDemo } from './DemoContext.js';
import { DemoCustomerView } from './DemoCustomerView.js';
import { DemoKitchenView } from './DemoKitchenView.js';
import { DemoWaiterView } from './DemoWaiterView.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';

/** Animated speaker shown on a tab while that screen is playing audio */
const AudioBadge: React.FC<{ className?: string }> = ({ className = '' }) => (
  <span
    className={`demo-audio-badge pointer-events-none inline-flex items-center justify-center rounded-full bg-emerald-500 text-white shadow-lg shadow-emerald-500/50 ${className}`}
    aria-label="Audio playing"
    role="img"
  >
    <span className="demo-audio-ring" />
    <span className="demo-audio-emoji">🔊</span>
  </span>
);

const DEMO_AUDIO_CSS = `
@keyframes demoAudioWiggle { 0%,100% { transform: scale(1) rotate(0deg); } 25% { transform: scale(1.25) rotate(-10deg); } 75% { transform: scale(1.25) rotate(10deg); } }
@keyframes demoAudioRing { 0% { transform: scale(1); opacity: .7; } 100% { transform: scale(2.2); opacity: 0; } }
@keyframes demoHintIn { from { opacity: 0; transform: translateY(12px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
.demo-audio-badge { position: relative; width: 20px; height: 20px; font-size: 11px; line-height: 1; }
.demo-audio-emoji { position: relative; z-index: 1; display: inline-block; animation: demoAudioWiggle .7s ease-in-out infinite; }
.demo-audio-ring { position: absolute; inset: 0; border-radius: 9999px; background: #10b981; animation: demoAudioRing 1.1s ease-out infinite; }
.demo-hint-in { animation: demoHintIn .35s ease-out both; }
`;

const DemoRestaurantMain: React.FC = () => {
  const {
    kitchenTickets,
    serviceRequests,
    notifications,
    mobileTab,
    setMobileTab,
    desktopTab,
    setDesktopTab,
    flyingCardData,
    restartDemo,
    workflowStage,
    audioPlaying,
    hint,
    dismissHint
  } = useDemo();

  const newKitchenCount = kitchenTickets.filter((t) => t.ticket_status === 'new').length;
  const pendingRequestsCount = serviceRequests.filter((r) => r.status === 'pending').length;
  const isCooking = workflowStage === 'kitchen_cooking';
  const isReady = workflowStage === 'waiter_serving';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans selection:bg-rose-500 selection:text-white relative overflow-x-hidden transition-colors duration-200">
      {/* Top Navigation Bar with exact Brand & ThemeToggle */}
      <header className="h-16 px-4 sm:px-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 z-40 shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 to-amber-500 flex items-center justify-center font-black text-white shadow-lg shadow-rose-600/20">
            RS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-black tracking-tight text-slate-900 dark:text-white">
                Royal Spice Bistro
              </h1>
              <span className="px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 text-[10px] font-bold uppercase tracking-wider hidden sm:inline-block">
                Interactive Operations Demo
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
              Full End-to-End Simulation: Customer QR ➔ Kitchen Screen ➔ Waiter Screen
            </p>
          </div>
        </div>

        {/* Action Controls & Bright/Dark Mode Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700/80 text-xs font-semibold text-slate-600 dark:text-slate-300 hidden md:flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span>Strictly Read-Only (Zero DB Writes)</span>
          </div>

          {/* ThemeToggle component - exact same bright/dark toggle */}
          <ThemeToggle />

          <button
            onClick={restartDemo}
            className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-colors shadow-sm"
            title="Restart demo to QR scan"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </header>

      <style>{DEMO_AUDIO_CSS}</style>

      {/* SMART HINT (suggestion) - floats above the mobile tab bar / bottom of desktop */}
      {hint && (
        <div className="fixed inset-x-4 bottom-28 lg:bottom-8 lg:inset-x-auto lg:left-1/2 lg:-translate-x-1/2 z-50 flex justify-center pointer-events-none">
          <div className="demo-hint-in pointer-events-auto max-w-sm w-full flex items-start gap-3 p-3.5 rounded-2xl bg-slate-900/95 dark:bg-white/95 text-white dark:text-slate-900 shadow-2xl shadow-black/40 border border-white/10 dark:border-slate-200 backdrop-blur-md">
            <span className="text-lg leading-none mt-0.5">💡</span>
            <p className="flex-1 text-xs font-semibold leading-snug">{hint.text}</p>
            {hint.targetTab && hint.id === 'switch_tab' && (
              <button
                onClick={() => { setMobileTab('kitchen'); setDesktopTab('kitchen'); dismissHint(); }}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-black active:scale-95"
              >
                Go
              </button>
            )}
            <button
              onClick={dismissHint}
              className="shrink-0 w-6 h-6 rounded-full bg-white/10 dark:bg-slate-900/10 text-xs font-black flex items-center justify-center"
              aria-label="Dismiss hint"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* FLYING ORDER ANIMATION OVERLAY (Toast at Top-Right so it NEVER hides the kitchen tickets) */}
      {flyingCardData && (
        <div className="fixed top-20 right-6 pointer-events-none z-50 animate-bounce-short">
          <div className="p-4 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-rose-500 shadow-[0_10px_35px_rgba(244,63,94,0.4)] text-slate-900 dark:text-white max-w-sm">
            <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 text-xs font-black uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>Sending Order to Kitchen...</span>
            </div>
            <h4 className="text-sm font-black">
              Order #{flyingCardData.orderNumber.replace(/^#+/, '')}
            </h4>
            <p className="text-[11px] text-slate-500 dark:text-slate-300 mt-0.5 line-clamp-1">{flyingCardData.itemsSummary}</p>
          </div>
        </div>
      )}

      {/* DESKTOP LAYOUT (>= 1024px) */}
      <main className="hidden lg:flex flex-1 p-6 gap-6 max-w-[1680px] w-full mx-auto items-start">
        {/* LEFT COLUMN: Static Smartphone Mockup with Fixed Viewport Height */}
        <section className="w-[410px] shrink-0 sticky top-20 h-[calc(100vh-7rem)] max-h-[820px] min-h-[620px] flex flex-col">
          <div className="flex items-center justify-between pb-2 shrink-0">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
              <Smartphone className="w-4 h-4 text-rose-600" />
              <span>Table 1 Guest Mobile Device</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">Interactive Screen</span>
          </div>

          {/* Smartphone Hardware Frame - Bottom Fixed */}
          <div className="relative w-full flex-1 rounded-[44px] p-3 bg-gradient-to-b from-slate-700 via-slate-800 to-slate-900 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.1)] border-[4px] border-slate-700/80 flex flex-col overflow-hidden">
            {/* Phone Speaker & Camera Dynamic Island */}
            <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30 w-28 h-5 bg-black rounded-full flex items-center justify-end pr-2 gap-1.5 shadow-md pointer-events-none">
              <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-700" />
              <div className="w-1.5 h-1.5 rounded-full bg-blue-950/80" />
            </div>

            {/* Inner Phone Display */}
            <div className="w-full flex-1 rounded-[32px] overflow-hidden bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 shadow-inner flex flex-col relative pt-6">
              <DemoCustomerView />
            </div>

            {/* Phone Home Bar */}
            <div className="w-32 h-1 bg-slate-600 rounded-full mx-auto mt-2 mb-0.5 shrink-0" />
          </div>
        </section>

        {/* RIGHT COLUMN: Switchable Kitchen & Waiter Operations with matching height */}
        <section className="flex-1 flex flex-col bg-white/80 dark:bg-slate-900/60 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden h-[calc(100vh-7rem)] max-h-[820px] min-h-[620px]">
          {/* Operations Header with Tabs */}
          <div className="p-3 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setDesktopTab('kitchen')}
                className={`px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 transition-all ${
                  desktopTab === 'kitchen'
                    ? 'bg-rose-600 text-white shadow-lg shadow-rose-600/30'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700'
                }`}
              >
                <ChefHat className="w-4 h-4" />
                <span>Kitchen Screen</span>
                {audioPlaying.kitchen && <AudioBadge />}
                {newKitchenCount > 0 && (
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                )}
              </button>

              <button
                onClick={() => setDesktopTab('waiter')}
                className={`px-4 py-2 rounded-2xl text-xs font-black flex items-center gap-2 transition-all ${
                  desktopTab === 'waiter'
                    ? 'bg-sky-600 text-white shadow-lg shadow-sky-600/30'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white border border-slate-200 dark:border-slate-700'
                }`}
              >
                <Users className="w-4 h-4" />
                <span>Waiter Screen</span>
                {audioPlaying.waiter && <AudioBadge />}
                {(isReady || pendingRequestsCount > 0) && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
              </button>
            </div>

            <div className="text-right hidden sm:block pr-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Live Operations Panel
              </span>
              <p className="text-xs font-mono text-slate-600 dark:text-slate-300">
                {desktopTab === 'kitchen' ? 'Chef Order Queue' : 'Floor Staff Console'}
              </p>
            </div>
          </div>

          {/* Active Panel View */}
          <div className="flex-1 overflow-y-auto">
            {desktopTab === 'kitchen' ? <DemoKitchenView /> : <DemoWaiterView />}
          </div>
        </section>
      </main>

      {/* MOBILE LAYOUT (< 1024px) */}
      <main className="lg:hidden flex-1 flex flex-col pb-28">
        <div className="flex-1 flex flex-col min-h-[calc(100vh-8rem)]">
          {mobileTab === 'user' && <DemoCustomerView />}
          {mobileTab === 'kitchen' && <DemoKitchenView />}
          {mobileTab === 'waiter' && <DemoWaiterView />}
        </div>

        {/* Floating Bottom Navigation: rounded pill, hovers over the page with a gap from every edge */}
        <nav
          className="fixed inset-x-4 z-40 select-none rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-2xl border border-slate-200/80 dark:border-slate-700/70 shadow-[0_12px_35px_rgba(0,0,0,0.25)] p-1.5"
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          aria-label="Demo screens"
        >
          <div className="relative grid grid-cols-3">
            {/* Animated Sliding Pill Highlight */}
            <div
              className="absolute inset-y-0 left-0 w-1/3 rounded-full bg-gradient-to-tr from-rose-500/20 via-rose-500/10 to-amber-500/20 dark:from-rose-500/30 dark:via-rose-500/15 dark:to-amber-500/25 border border-rose-500/30 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] pointer-events-none"
              style={{ transform: `translateX(${mobileTab === 'user' ? 0 : mobileTab === 'kitchen' ? 100 : 200}%)` }}
            />

            {([
              { key: 'user', label: 'User Screen', Icon: Smartphone, active: 'text-rose-600 dark:text-rose-400', dot: 'bg-rose-600 dark:bg-rose-400' },
              { key: 'kitchen', label: 'Kitchen Screen', Icon: ChefHat, active: 'text-amber-500', dot: 'bg-amber-500' },
              { key: 'waiter', label: 'Waiter Screen', Icon: Users, active: 'text-sky-500', dot: 'bg-sky-500' }
            ] as const).map(({ key, label, Icon, active, dot }) => {
              const isActive = mobileTab === key;
              return (
                <button
                  key={key}
                  onClick={() => setMobileTab(key)}
                  className={`relative z-10 h-12 rounded-full flex flex-col items-center justify-center gap-0.5 active:scale-95 transition-all ${
                    isActive
                      ? `${active} font-black`
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-semibold'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
                  <span className="text-[10px] leading-tight whitespace-nowrap">{label}</span>

                  {audioPlaying[key] && <AudioBadge className="absolute top-0 right-[14%]" />}

                  {!audioPlaying[key] && notifications[key] && (
                    <span className="absolute top-1 right-[22%] w-2.5 h-2.5 bg-pink-500 rounded-full shadow-lg shadow-pink-500/50 animate-ping" />
                  )}
                  {isActive && !audioPlaying[key] && <span className={`absolute bottom-0.5 w-1 h-1 rounded-full ${dot} animate-pulse`} />}
                </button>
              );
            })}
          </div>
        </nav>
      </main>
    </div>
  );
};

export const DemoRestaurantPage: React.FC = () => {
  return (
    <DemoProvider>
      <DemoRestaurantMain />
    </DemoProvider>
  );
};

export default DemoRestaurantPage;
