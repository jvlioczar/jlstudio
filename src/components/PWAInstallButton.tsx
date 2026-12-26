import React, { useState } from 'react';
import { Download, WifiOff } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Instalar App"
        title="Instalar App"
        className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition-opacity hover:opacity-90 whitespace-nowrap shrink-0 sm:w-auto sm:px-3.5"
        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
      >
        <Download className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        <span className="hidden sm:inline">Instalar App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Instalar no iOS"
          title="Instalar no iOS"
          className="inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-primary)] whitespace-nowrap shrink-0 sm:w-auto sm:px-3"
        >
          <Download className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
          <span className="hidden sm:inline">Instalar no iOS</span>
        </button>
        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-black/60 p-4">
            <div
              className="mx-auto my-auto w-full max-w-sm rounded-2xl border border-[var(--border-hairline)] p-5 shadow-xl"
              style={{ backgroundColor: 'var(--bg-surface-solid)' }}
            >
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                Instalar no iPhone / iPad
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                1. Toque em <strong>Compartilhar</strong> na barra do Safari.<br />
                2. Selecione <strong>Adicionar à Tela de Início</strong>.
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-4 min-h-[44px] w-full rounded-xl py-2.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      className="fixed left-3 right-3 z-50 inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-[#1c1610] px-3 py-2 text-xs font-medium text-amber-300 shadow-lg sm:left-4 sm:right-auto sm:justify-start lg:bottom-4"
      style={{ bottom: 'max(5.5rem, calc(env(safe-area-inset-bottom) + 4.75rem))' }}
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">Modo Offline · Salvo localmente</span>
    </div>
  );
};
