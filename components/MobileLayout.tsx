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
    <div className="h-full bg-[var(--bg)] flex flex-col mx-auto max-w-md w-full relative border-x border-[var(--border)] overflow-hidden">
      {children}
    </div>
  );
}
