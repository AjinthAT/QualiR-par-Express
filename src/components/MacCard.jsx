import React, { useState } from 'react';
import { Check, Clipboard, Download, Expand, FileText, Trash2, User } from 'lucide-react';

export default function MacCard({ capture, onUpdateStatus, onDelete, onShowToast }) {
  const [copiedSN, setCopiedSN] = useState(false);
  const [copiedImage, setCopiedImage] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const { id, serialNumber, clientRef, notes, photoUrl, status, createdAt } = capture;
  const formattedDate = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(createdAt));

  const handleCopySN = async () => {
    try { await navigator.clipboard.writeText(serialNumber); setCopiedSN(true); onShowToast?.(`Numéro de série ${serialNumber} copié`); setTimeout(() => setCopiedSN(false), 2000); } catch (err) { console.error('Failed to copy serial number:', err); }
  };
  const handleDownloadPhoto = () => {
    const link = document.createElement('a'); link.href = photoUrl; link.download = `MAC_${serialNumber}_${Date.now()}.jpg`; document.body.appendChild(link); link.click(); document.body.removeChild(link); onShowToast?.('Photo téléchargée');
  };
  const handleCopyPhoto = async () => {
    try {
      const blob = await (await fetch(photoUrl)).blob(); const img = new Image(); img.src = URL.createObjectURL(blob); await new Promise((resolve) => { img.onload = resolve; });
      const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height; canvas.getContext('2d').drawImage(img, 0, 0);
      canvas.toBlob(async (pngBlob) => { try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]); setCopiedImage(true); onShowToast?.('Photo copiée dans le presse-papier'); setTimeout(() => setCopiedImage(false), 2000); } catch { handleDownloadPhoto(); } }, 'image/png');
    } catch { handleDownloadPhoto(); }
  };

  return <article className="surface overflow-hidden rounded-2xl transition-shadow duration-200 hover:shadow-md">
    <div className="flex items-start justify-between gap-3 border-b border-zinc-100 px-4 py-4 sm:px-5">
      <div className="min-w-0">
        <p className="eyebrow mb-1.5">Réception · {formattedDate}</p>
        <h3 className="font-mono-sn break-all text-base font-bold text-zinc-900">{serialNumber}</h3>
      </div>
      <label className="sr-only" htmlFor={`status-${id}`}>Statut de la capture {serialNumber}</label>
      <select id={`status-${id}`} value={status} onChange={(e) => onUpdateStatus(id, e.target.value)} className={`shrink-0 rounded-lg border px-2.5 py-2 text-xs font-semibold focus:outline-none ${status === 'completed' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : status === 'qualirepar_submitted' ? 'border-pink-200 bg-pink-50 text-pink-800' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
        <option value="pending">À traiter</option><option value="qualirepar_submitted">Transmise</option><option value="completed">Validée</option>
      </select>
    </div>

    <div className="grid gap-4 p-4 sm:grid-cols-[9.5rem_1fr] sm:p-5">
      <button onClick={() => setShowImageModal(true)} className="group relative min-h-36 overflow-hidden rounded-xl bg-zinc-100 text-left" aria-label={`Agrandir la photo du Mac ${serialNumber}`}>
        <img src={photoUrl} alt={`Photo justificative du Mac ${serialNumber}`} className="h-full min-h-36 w-full object-cover transition duration-200 group-hover:scale-[1.03]" />
        <span className="absolute inset-0 flex items-center justify-center bg-zinc-950/45 text-white opacity-0 transition-opacity group-hover:opacity-100"><Expand className="h-5 w-5" /></span>
      </button>
      <div className="min-w-0">
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-3.5">
          <p className="eyebrow mb-2">Numéro de série</p>
          <p className="font-mono-sn break-all text-lg font-bold leading-6 text-zinc-900">{serialNumber}</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button onClick={handleCopySN} className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3 text-xs font-bold transition-colors ${copiedSN ? 'bg-emerald-700 text-white' : 'bg-zinc-900 text-white hover:bg-zinc-700'}`}>
            {copiedSN ? <Check className="h-4 w-4" /> : <Clipboard className="h-4 w-4" />} {copiedSN ? 'Copié' : 'Copier le n°'}
          </button>
          <button onClick={handleCopyPhoto} className="flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 text-xs font-bold text-zinc-700 transition-colors hover:bg-zinc-50">
            {copiedImage ? <Check className="h-4 w-4 text-emerald-700" /> : <Download className="h-4 w-4" />} {copiedImage ? 'Copiée' : 'Photo'}
          </button>
        </div>
      </div>
    </div>
    <div className="flex items-center justify-between gap-3 border-t border-zinc-100 px-4 py-3 sm:px-5">
      <p className="flex min-w-0 items-center gap-1.5 truncate text-xs text-zinc-500">{clientRef ? <><User className="h-3.5 w-3.5 shrink-0" /> {clientRef}</> : <><FileText className="h-3.5 w-3.5 shrink-0" /> {notes || 'Aucune note ajoutée'}</>}</p>
      <button onClick={() => onDelete(id)} className="flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-700" aria-label={`Supprimer la capture ${serialNumber}`} title="Supprimer">
        <Trash2 className="h-4 w-4" /> <span className="hidden sm:inline">Supprimer</span>
      </button>
    </div>

    {showImageModal && <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Photo de ${serialNumber}`} onClick={() => setShowImageModal(false)}>
      <div className="max-w-4xl" onClick={(e) => e.stopPropagation()}><img src={photoUrl} alt={`Photo justificative du Mac ${serialNumber}`} className="max-h-[80vh] max-w-full rounded-2xl shadow-2xl" /><div className="mt-3 flex flex-wrap items-center justify-center gap-2"><button onClick={handleCopySN} className="primary-button"><Clipboard className="h-4 w-4" /> Copier le n°</button><button onClick={handleDownloadPhoto} className="primary-button bg-white text-zinc-800 shadow-none hover:bg-zinc-100"><Download className="h-4 w-4" /> Télécharger</button><button onClick={() => setShowImageModal(false)} className="primary-button bg-zinc-700 shadow-none hover:bg-zinc-600">Fermer</button></div></div>
    </div>}
  </article>;
}
