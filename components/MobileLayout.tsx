'use client';
import React, { useEffect } from 'react';
import { useAuthStore } from '@/lib/store';
import { Loader2 } from 'lucide-react';

export default function MobileLayout({ children }: { children: React.ReactNode }) {
  const { initialize, isInitializing } = useAuthStore();
  useEffect(() => { initialize(); }, [initialize]);

  if (isInitializing) {
    return (
      <div className="min-h-screen bg-[var(--bg)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[var(--emerald)]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col w-full relative">
      <div className="flex-1 flex flex-col mx-auto w-full max-w-md md:max-w-4xl lg:max-w-6xl xl:max-w-7xl md:my-6 md:bg-white md:rounded-[24px] md:shadow-xl md:border md:border-[var(--border)] relative overflow-hidden transition-all duration-300 min-h-[100vh] md:min-h-[90vh]">
        {children}
      </div>
    </div>
  );
}
