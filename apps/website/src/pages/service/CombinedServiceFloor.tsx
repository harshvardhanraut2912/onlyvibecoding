import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useStaffAuth } from '../../context/StaffAuthContext.js';
import { useTenant } from '../../context/TenantContext.js';
import { ThemeToggle } from '../../components/ThemeToggle.js';
import { WaiterFloor } from '../waiter/WaiterFloor.js';
import { KitchenKDS } from '../kitchen/KitchenKDS.js';
import { LogOut, LayoutGrid, Clock, ShieldCheck, ChevronRight } from 'lucide-react';

export const CombinedServiceFloor: React.FC = () => {
  const { user, logout } = useStaffAuth();
  const { restaurant } = useTenant();
  const navigate = useNavigate();

  const isDemoTenant = restaurant?.slug === 'demo';
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [remainingTime, setRemainingTime] = useState<string | null>(null);

  useEffect(() => {
    const code = sessionStorage.getItem('demo_coupon_code') || localStorage.getItem('demo_coupon_code');
    const expiresAt = sessionStorage.getItem('demo_coupon_expires_at') || localStorage.getItem('demo_coupon_expires_at');
    
    if (code) setDemoCode(code);

    if (expiresAt) {
      const updateTimer = () => {
        const diffMs = new Date(expiresAt).getTime() - Date.now();
        if (diffMs <= 0) {
          setRemainingTime('Expired');
        } else {
          const mins = Math.floor(diffMs / 60000);
          const secs = Math.floor((diffMs % 60000) / 1000);
          setRemainingTime(`${mins}m ${secs}s`);
        }
      };

      updateTimer();
      const timer = setInterval(updateTimer, 1000);
      return () => clearInterval(timer);
    }
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden font-sans select-none">
      {/* Shared Service Header */}
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 px-3 sm:px-5 py-2 flex items-center justify-between gap-3 shrink-0 shadow-sm">
        {/* Left: Branding & Page Title */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-white text-base shadow-md shrink-0"
            style={{ backgroundColor: restaurant?.primary_color || '#e11d48' }}
          >
            🍽️
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight truncate">
                {restaurant?.name || 'Restaurant'}
              </h1>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20 uppercase tracking-wider">
                Service Hub
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              Dual Operations: Waiter Floor (Left) &amp; Kitchen KDS (Right)
            </p>
          </div>
        </div>

        {/* Right: Actions, Demo Pass Indicator, Theme & Logout */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Demo Pass Timer if on Demo */}
          {isDemoTenant && demoCode && (
            <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs font-mono font-medium">
              <Clock className="w-3.5 h-3.5" />
              <span>{demoCode}</span>
              {remainingTime && (
                <span className="text-[11px] opacity-80 font-bold">({remainingTime})</span>
              )}
            </div>
          )}

          {/* Quick link to Manager if user has manager role */}
          {user?.role === 'manager' && (
            <Link
              to="/s/manager/dashboard"
              className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-400 text-xs font-semibold transition-colors"
            >
              <span>👔 Manager Console</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          )}

          <ThemeToggle />

          <button
            onClick={logout}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            title="Sign out of Service Session"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Dual Workspace: Side-by-side on laptop (lg:flex-row), One below another on mobile (flex-col) */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-y-auto lg:overflow-hidden">
        {/* Left (Upper on mobile): Waiter Floor POS */}
        <section className="w-full lg:w-1/2 flex flex-col min-h-[500px] lg:min-h-0 lg:h-full border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/40 overflow-y-auto">
          <WaiterFloor embedded={true} />
        </section>

        {/* Right (Lower on mobile): Kitchen KDS Display */}
        <section className="w-full lg:w-1/2 flex flex-col min-h-[500px] lg:min-h-0 lg:h-full bg-slate-100/50 dark:bg-slate-950 overflow-y-auto">
          <KitchenKDS embedded={true} />
        </section>
      </div>
    </div>
  );
};

export default CombinedServiceFloor;
