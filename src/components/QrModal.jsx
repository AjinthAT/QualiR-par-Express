import React from 'react';
import { X, Smartphone, Copy, Check, ExternalLink } from 'lucide-react';

export default function QrModal({ isOpen, onClose, networkInfo }) {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen) return null;

  const mobileUrl = networkInfo?.mobileUrl || window.location.href;
  const qrCodeDataUrl = networkInfo?.qrCodeDataUrl;

  const copyUrl = () => {
    navigator.clipboard.writeText(mobileUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="glass-panel w-full max-w-md rounded-2xl p-6 relative border border-slate-700/60 shadow-2xl">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="w-12 h-12 bg-cyan-500/10 text-cyan-400 rounded-2xl mx-auto flex items-center justify-center mb-3 border border-cyan-500/20">
            <Smartphone className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold text-white mb-1">
            Connecter votre Smartphone
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            Scannez ce QR Code avec l'appareil photo de votre téléphone (connecté au même Wi-Fi) pour ouvrir directement l'interface de capture photo.
          </p>

          {/* QR Code Container */}
          <div className="bg-white p-4 rounded-xl inline-block shadow-lg mb-6 border-4 border-cyan-500/20">
            {qrCodeDataUrl ? (
              <img
                src={qrCodeDataUrl}
                alt="QR Code Connexion Smartphone"
                className="w-48 h-48 mx-auto"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-slate-400 text-xs">
                Génération du QR code...
              </div>
            )}
          </div>

          {/* URL Direct Copy */}
          <div className="bg-slate-900/90 rounded-xl p-3 border border-slate-800 flex items-center justify-between text-xs gap-2">
            <span className="font-mono text-cyan-300 truncate max-w-[240px]">
              {mobileUrl}
            </span>
            <button
              onClick={copyUrl}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-semibold transition-colors shrink-0"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copié' : 'Copier'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
