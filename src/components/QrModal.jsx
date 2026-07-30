import React from 'react';
import { Check, Copy, QrCode, Smartphone, X } from 'lucide-react';

export default function QrModal({ isOpen, onClose, networkInfo }) {
  const [copied, setCopied] = React.useState(false);
  if (!isOpen) return null;
  const mobileUrl = networkInfo?.mobileUrl || window.location.href;
  const copyUrl = () => { navigator.clipboard.writeText(mobileUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/55 p-4 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="qr-title" onClick={onClose}>
    <section className="surface relative w-full max-w-md rounded-2xl p-6 sm:p-8" onClick={(e) => e.stopPropagation()}>
      <button onClick={onClose} className="icon-button absolute right-4 top-4 h-10 w-10" aria-label="Fermer"><X className="h-5 w-5" /></button>
      <div className="pr-10"><div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-pink-50 text-pink-700"><Smartphone className="h-5 w-5" /></div><p className="eyebrow mb-2">Connexion mobile</p><h3 id="qr-title" className="text-2xl font-bold tracking-tight text-zinc-900">Envoyez une capture depuis votre téléphone.</h3><p className="mt-2 text-sm leading-6 text-zinc-600">Scannez ce code avec l’appareil photo de votre smartphone connecté au même réseau Wi-Fi.</p></div>
      <div className="my-6 flex justify-center rounded-2xl border border-zinc-200 bg-zinc-50 p-5"><div className="rounded-xl bg-white p-3 shadow-sm">{networkInfo?.qrCodeDataUrl ? <img src={networkInfo.qrCodeDataUrl} alt="QR code pour ouvrir la capture mobile" className="h-48 w-48" /> : <div className="flex h-48 w-48 flex-col items-center justify-center gap-2 text-center text-xs text-zinc-500"><QrCode className="h-7 w-7" /> Génération du QR code…</div>}</div></div>
      <p className="mb-2 text-xs font-semibold text-zinc-600">Lien de secours</p><div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-2"><code className="min-w-0 flex-1 truncate px-2 text-xs text-zinc-600">{mobileUrl}</code><button onClick={copyUrl} className="primary-button min-h-[40px] px-3 text-xs">{copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}{copied ? 'Copié' : 'Copier'}</button></div>
    </section>
  </div>;
}
