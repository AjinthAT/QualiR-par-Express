import React, { useState } from 'react';
import { Copy, Download, Check, Trash2, ExternalLink, Calendar, User, FileText, CheckCircle2, Clock } from 'lucide-react';

export default function MacCard({ capture, onUpdateStatus, onDelete, onShowToast }) {
  const [copiedSN, setCopiedSN] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);

  const { id, serialNumber, clientRef, notes, photoUrl, status, createdAt } = capture;

  // 1-Click Copy Serial Number
  const handleCopySN = async () => {
    try {
      await navigator.clipboard.writeText(serialNumber);
      setCopiedSN(true);
      if (onShowToast) onShowToast(`N° de série ${serialNumber} copié !`);
      setTimeout(() => setCopiedSN(false), 2000);
    } catch (err) {
      console.error('Failed to copy serial number:', err);
    }
  };

  // Download photo directly
  const handleDownloadPhoto = () => {
    const link = document.createElement('a');
    link.href = photoUrl;
    link.download = `MAC_${serialNumber}_${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    if (onShowToast) onShowToast(`Photo téléchargée pour QualiRépar`);
  };

  // Copy photo blob to clipboard (if browser supports ClipboardItem for images)
  const handleCopyPhoto = async () => {
    try {
      const response = await fetch(photoUrl);
      const blob = await response.blob();
      
      const canvas = document.createElement('canvas');
      const img = new Image();
      img.src = URL.createObjectURL(blob);
      await new Promise(resolve => { img.onload = resolve; });
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      
      canvas.toBlob(async (pngBlob) => {
        try {
          await navigator.clipboard.write([
            new ClipboardItem({ 'image/png': pngBlob })
          ]);
          setCopiedImage(true);
          if (onShowToast) onShowToast(`Photo copiée dans le presse-papier !`);
          setTimeout(() => setCopiedImage(false), 2000);
        } catch (e) {
          handleDownloadPhoto();
        }
      }, 'image/png');
    } catch (err) {
      handleDownloadPhoto();
    }
  };

  // Format relative time
  const formattedDate = new Date(createdAt).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <>
      <div className="glass-card rounded-2xl p-5 border border-slate-800 flex flex-col justify-between space-y-4 hover:border-cyan-500/40 relative group">
        
        {/* Top Info Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white text-base font-mono-sn tracking-wide">{serialNumber}</span>
              {clientRef && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 font-medium flex items-center gap-1">
                  <User className="w-3 h-3 text-cyan-400" />
                  {clientRef}
                </span>
              )}
            </div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-2">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-slate-500" />
                {formattedDate}
              </span>
            </div>
          </div>

          {/* Status Dropdown */}
          <select
            value={status}
            onChange={(e) => onUpdateStatus(id, e.target.value)}
            className={`text-xs font-semibold px-3 py-1 rounded-full border focus:outline-none cursor-pointer transition-all ${
              status === 'completed'
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                : status === 'qualirepar_submitted'
                ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30'
                : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
            }`}
          >
            <option value="pending" className="bg-slate-900 text-amber-400">⚡ À traiter QualiRépar</option>
            <option value="qualirepar_submitted" className="bg-slate-900 text-cyan-400">📤 Soumis QualiRépar</option>
            <option value="completed" className="bg-slate-900 text-emerald-400">✅ Dossier Validé</option>
          </select>
        </div>

        {/* Middle Section: Serial Number Card & Photo */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          
          {/* Photo Thumbnail */}
          <div className="sm:col-span-1 relative group/img cursor-pointer" onClick={() => setShowImageModal(true)}>
            <img
              src={photoUrl}
              alt={`Mac ${serialNumber}`}
              className="w-full h-32 object-cover rounded-xl border border-slate-700/80 group-hover/img:brightness-110 transition-all shadow-md"
            />
            <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover/img:opacity-100 transition-opacity rounded-xl flex items-center justify-center text-white text-xs font-semibold">
              🔍 Agrandir
            </div>
          </div>

          {/* Serial Number Display */}
          <div className="sm:col-span-2 bg-slate-900/90 rounded-xl p-3.5 border border-slate-800/80 flex flex-col justify-between h-full space-y-3">
            <div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
                Numéro de Série Mac
              </span>
              <div className="font-mono-sn text-xl font-extrabold text-cyan-300 tracking-wider break-all">
                {serialNumber}
              </div>
            </div>

            {/* Quick 1-Click Action Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              
              {/* Copy Serial Button */}
              <button
                onClick={handleCopySN}
                className={`py-2 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm ${
                  copiedSN
                    ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                    : 'bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-400 hover:to-cyan-500 text-white shadow-cyan-500/20 active:scale-95'
                }`}
              >
                {copiedSN ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>N° Copié !</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier N°</span>
                  </>
                )}
              </button>

              {/* Copy / Download Image Button */}
              <button
                onClick={handleCopyPhoto}
                className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                  copiedImage
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 active:scale-95'
                }`}
              >
                {copiedImage ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Photo Copiée</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Télécharger Photo</span>
                  </>
                )}
              </button>

            </div>
          </div>

        </div>

        {/* Footer info & delete */}
        <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-400">
          <span className="truncate max-w-[280px]">
            {notes || 'Aucune note supplémentaire'}
          </span>

          <button
            onClick={() => onDelete(id)}
            className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition-colors"
            title="Supprimer cette capture"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

      </div>

      {/* Image Lightbox Modal */}
      {showImageModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setShowImageModal(false)}
        >
          <div className="relative max-w-4xl w-full" onClick={(e) => e.stopPropagation()}>
            <img
              src={photoUrl}
              alt={`Grand format ${serialNumber}`}
              className="max-h-[85vh] w-auto mx-auto rounded-2xl border-2 border-cyan-500/30 shadow-2xl"
            />
            <div className="mt-3 text-center flex items-center justify-center gap-4">
              <span className="font-mono-sn text-cyan-300 text-lg font-bold">
                {serialNumber}
              </span>
              <button
                onClick={handleCopySN}
                className="px-4 py-2 bg-cyan-500 text-white text-xs font-bold rounded-lg flex items-center gap-1.5"
              >
                <Copy className="w-4 h-4" /> Copier N° de série
              </button>
              <button
                onClick={handleDownloadPhoto}
                className="px-4 py-2 bg-slate-800 text-slate-200 text-xs font-bold rounded-lg flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" /> Télécharger Image
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
