import React from 'react';
import { Laptop, Smartphone, QrCode, Wifi, WifiOff, ScanLine } from 'lucide-react';

export default function Header({ mode, setMode, isConnected, onOpenQr }) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/90 bg-[#fafaf9]/90 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900 text-white shadow-sm">
            <ScanLine className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold tracking-tight text-zinc-900 sm:text-lg">QualiRépar Express</h1>
            <p className="hidden text-xs text-zinc-500 sm:block">Collecte des justificatifs Mac</p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className={`hidden items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-semibold sm:flex ${isConnected ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-rose-200 bg-rose-50 text-rose-700'}`} aria-live="polite">
            {isConnected ? <Wifi className="h-3.5 w-3.5" /> : <WifiOff className="h-3.5 w-3.5" />}
            {isConnected ? 'Synchronisé' : 'Hors ligne'}
          </div>

          <button onClick={onOpenQr} className="icon-button" aria-label="Connecter un smartphone" title="Connecter un smartphone">
            <QrCode className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          <div className="hidden rounded-xl border border-zinc-200 bg-white p-1 sm:flex" aria-label="Choisir la vue">
            <button onClick={() => setMode('desktop')} aria-pressed={mode === 'desktop'} className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${mode === 'desktop' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'}`}>
              <Laptop className="h-3.5 w-3.5" /> Bureau
            </button>
            <button onClick={() => setMode('mobile')} aria-pressed={mode === 'mobile'} className={`flex min-h-[36px] items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-colors ${mode === 'mobile' ? 'bg-zinc-900 text-white' : 'text-zinc-500 hover:bg-zinc-50 hover:text-zinc-900'}`}>
              <Smartphone className="h-3.5 w-3.5" /> Capture
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
