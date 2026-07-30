import React, { useState, useRef } from 'react';
import { Camera, Upload, RefreshCw, Send, CheckCircle2, AlertCircle, Sparkles, Laptop, ShieldCheck, Image as ImageIcon, Zap, History, Check, Lightbulb } from 'lucide-react';
import { runOcrOnImage } from '../utils/ocr';

export default function MobileCapture({ onUploadSuccess, captures = [] }) {
  const [photoPreview, setPhotoPreview] = useState(null);
  const [photoFile, setPhotoFile] = useState(null);
  const [serialNumber, setSerialNumber] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [clientRef, setClientRef] = useState('');
  const [notes, setNotes] = useState('');
  
  const [isScanningOcr, setIsScanningOcr] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [showHistory, setShowHistory] = useState(false);

  const fileInputRef = useRef(null);

  // Serial Number Validation check (Apple serials: 10-12 alphanumeric characters)
  const isValidSerial = serialNumber.length >= 10 && serialNumber.length <= 12 && /^[A-Z0-9]+$/.test(serialNumber);

  // Handle photo selection or camera snapshot
  const handlePhotoSelect = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPhotoFile(file);
    const objectUrl = URL.createObjectURL(file);
    setPhotoPreview(objectUrl);
    setError(null);
    setSentSuccess(false);

    // Trigger OCR scanning
    setIsScanningOcr(true);
    setOcrProgress(0.15);

    try {
      const result = await runOcrOnImage(file, (progress) => {
        setOcrProgress(progress);
      });

      if (result.candidates && result.candidates.length > 0) {
        setCandidates(result.candidates);
      }

      if (result.detectedSN) {
        setSerialNumber(result.detectedSN);
      } else if (result.candidates && result.candidates.length > 0) {
        setSerialNumber(result.candidates[0]);
      }
    } catch (err) {
      console.error('OCR failed:', err);
    } finally {
      setIsScanningOcr(false);
    }
  };

  // Submit capture to server
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!photoFile && !photoPreview) {
      setError('Veuillez prendre une photo du Mac.');
      return;
    }

    if (!serialNumber) {
      setError('Veuillez indiquer ou confirmer le numéro de série.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const formData = new FormData();
      if (photoFile) {
        formData.append('photo', photoFile);
      } else {
        formData.append('photoBase64', photoPreview);
      }
      formData.append('serialNumber', serialNumber);
      formData.append('clientRef', clientRef);
      formData.append('notes', notes);

      const res = await fetch('/api/captures', {
        method: 'POST',
        body: formData
      });

      if (!res.ok) {
        throw new Error('Erreur lors de la transmission');
      }

      const data = await res.json();
      setSentSuccess(true);

      if (onUploadSuccess) {
        onUploadSuccess(data);
      }
    } catch (err) {
      setError(err.message || 'Échec de l’envoi');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Reset for next Mac capture
  const handleReset = () => {
    setPhotoPreview(null);
    setPhotoFile(null);
    setSerialNumber('');
    setCandidates([]);
    setClientRef('');
    setNotes('');
    setSentSuccess(false);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="mobile-capture max-w-lg mx-auto px-4 py-6 sm:px-6 pb-safe animate-fade-in">
      
      {/* Mobile Top Navigation & App Badge */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold shadow-md shadow-cyan-500/20">
            <Zap className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white leading-none">QualiSnap Mobile</h2>
            <p className="text-[10px] text-slate-400 mt-0.5">Appareil photo & Scanner Mac</p>
          </div>
        </div>

        {/* History Toggle Button */}
        <button
          onClick={() => setShowHistory(!showHistory)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
            showHistory
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
              : 'bg-slate-900/90 text-slate-300 border-slate-800 hover:bg-slate-800'
          }`}
        >
          <History className="w-3.5 h-3.5 text-cyan-400" />
          <span>Historique ({captures.length})</span>
        </button>
      </div>

      {/* Recent History Mobile Accordion */}
      {showHistory && (
        <div className="glass-panel rounded-2xl p-3 border border-slate-800 mb-5 space-y-2 animate-toast">
          <div className="text-xs font-bold text-slate-300 mb-2 flex items-center justify-between">
            <span>Derniers Mac Envoyés au PC</span>
            <span className="text-[10px] text-slate-500">En direct sur PC</span>
          </div>
          {captures.slice(0, 4).map((c) => (
            <div key={c.id} className="bg-slate-900/80 rounded-xl p-2.5 border border-slate-800/80 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img src={c.photoUrl} alt="" className="w-10 h-10 object-cover rounded-lg border border-slate-700 shrink-0" />
                <div className="truncate">
                  <div className="font-mono-sn text-xs font-bold text-cyan-300 truncate">{c.serialNumber}</div>
                  {c.clientRef && <div className="text-[10px] text-slate-400 truncate">{c.clientRef}</div>}
                </div>
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                c.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
              }`}>
                {c.status === 'completed' ? 'Validé' : 'Envoyé'}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Success View */}
      {sentSuccess ? (
        <div className="glass-panel rounded-3xl p-6 text-center border-2 border-emerald-500/40 shadow-2xl shadow-emerald-950/40 animate-toast space-y-4">
          <div className="w-20 h-20 bg-emerald-500/20 text-emerald-400 rounded-full mx-auto flex items-center justify-center border-2 border-emerald-500/30">
            <CheckCircle2 className="w-12 h-12" />
          </div>

          <div>
            <h3 className="text-xl font-extrabold text-white mb-1">Transmis avec Succès !</h3>
            <p className="text-xs text-slate-300">
              La photo et le N° de série sont directement disponibles sur votre ordinateur.
            </p>
          </div>

          <div className="bg-slate-900/90 rounded-2xl p-4 border border-slate-800 space-y-2 text-left">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Numéro de Série :</span>
              <span className="font-mono-sn text-cyan-300 font-extrabold text-base tracking-wider">{serialNumber}</span>
            </div>
            {clientRef && (
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Client / Réf :</span>
                <span className="text-slate-200 font-semibold">{clientRef}</span>
              </div>
            )}
          </div>

          <button
            onClick={handleReset}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-base shadow-xl shadow-cyan-500/25 flex items-center justify-center gap-2.5 transition-all active:scale-95"
          >
            <Camera className="w-6 h-6" />
            <span>PRENDRE LE PROCHAIN MAC</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Main Camera Viewfinder Card */}
          <div className="glass-panel rounded-3xl p-4 border border-slate-800 shadow-xl text-center relative overflow-hidden">
            
            <input
              type="file"
              accept="image/*"
              capture="environment"
              ref={fileInputRef}
              onChange={handlePhotoSelect}
              className="hidden"
              id="mac-photo-input"
            />

            {photoPreview ? (
              <div className="relative rounded-2xl overflow-hidden group border border-slate-700">
                <img
                  src={photoPreview}
                  alt="Aperçu Mac"
                  className="w-full h-64 object-cover"
                />

                {/* Laser Scanline OCR animation */}
                {isScanningOcr ? (
                  <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center p-6">
                    <div className="animate-scanline"></div>
                    <Sparkles className="w-10 h-10 text-cyan-400 animate-bounce mb-3" />
                    <p className="text-sm font-bold text-white mb-1">Analyse & Lecture par IA du N° de Série...</p>
                    <p className="text-xs text-cyan-300 mb-3">Veuillez patienter 2 secondes</p>
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-gradient-to-r from-cyan-500 to-indigo-500 h-full transition-all duration-300"
                        style={{ width: `${Math.round(ocrProgress * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                ) : (
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <label
                      htmlFor="mac-photo-input"
                      className="bg-slate-950/90 text-cyan-300 border border-slate-700 px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95"
                    >
                      <RefreshCw className="w-4 h-4 text-cyan-400" />
                      <span>Reprendre photo</span>
                    </label>
                  </div>
                )}
              </div>
            ) : (
              <label
                htmlFor="mac-photo-input"
                className="flex flex-col items-center justify-center min-h-[240px] rounded-2xl border-2 border-dashed border-cyan-500/50 hover:border-cyan-400 bg-slate-900/60 active:bg-slate-900 transition-all cursor-pointer relative overflow-hidden group"
              >
                {/* Target reticle corner styling */}
                <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-cyan-400"></div>
                <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-cyan-400"></div>
                <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-cyan-400"></div>
                <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-cyan-400"></div>

                <div className="w-16 h-16 bg-cyan-500/15 text-cyan-400 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform border border-cyan-500/30 shadow-lg shadow-cyan-500/10">
                  <Camera className="w-8 h-8" />
                </div>

                <span className="text-base font-extrabold text-white mb-1">
                  Prendre la photo du Mac
                </span>
                <span className="text-xs text-slate-400 max-w-[260px] px-2">
                  Cadrez l'étiquette sous le Mac ou l'écran ("À propos de ce Mac")
                </span>
              </label>
            )}

          </div>

          {/* Serial Number Field & OCR Candidates Chips */}
          <div className="glass-panel rounded-3xl p-5 border border-slate-800 shadow-xl space-y-4">
            
            {/* Serial Number Display Input */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <span>Numéro de Série (Mac)</span>
                  {serialNumber && (
                    <span className="text-[10px] text-cyan-400 font-normal">
                      • Rempli auto par OCR
                    </span>
                  )}
                </label>
                {serialNumber && (
                  <span className={`text-[11px] font-semibold flex items-center gap-1 px-2 py-0.5 rounded-full ${
                    isValidSerial
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                  }`}>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {isValidSerial ? 'Format Valide' : 'À vérifier'}
                  </span>
                )}
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={serialNumber}
                  onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
                  placeholder="EX: C02C1234MD6R"
                  className="w-full px-4 py-3.5 rounded-2xl bg-slate-900/90 border border-slate-700 text-cyan-300 font-mono-sn font-extrabold text-xl tracking-wider focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500 uppercase"
                />
              </div>

              {/* OCR Candidates Suggestion Chips */}
              {candidates.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-800/60">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1 mb-1.5">
                    <Lightbulb className="w-3 h-3 text-amber-400" />
                    Suggestions détectées par l'OCR (cliquer pour choisir) :
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {candidates.map((cand) => (
                      <button
                        key={cand}
                        type="button"
                        onClick={() => setSerialNumber(cand)}
                        className={`px-2.5 py-1 rounded-lg font-mono-sn text-xs font-bold transition-all ${
                          serialNumber === cand
                            ? 'bg-cyan-500 text-white shadow-sm'
                            : 'bg-slate-800 text-cyan-300 hover:bg-slate-700 border border-slate-700'
                        }`}
                      >
                        {cand}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Client / Ticket Reference Input */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1">
                Nom Client / Référence Dossier (Optionnel)
              </label>
              <input
                type="text"
                value={clientRef}
                onChange={(e) => setClientRef(e.target.value)}
                placeholder="Ex: Dupont - Ticket #402"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-cyan-500"
              />
            </div>

          </div>

          {/* Error Banner */}
          {error && (
            <div className="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <span>{error}</span>
            </div>
          )}

          {/* Big Touch-Friendly Send Button */}
          <button
            type="submit"
            disabled={isSubmitting || isScanningOcr}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-extrabold text-base shadow-xl shadow-cyan-500/25 flex items-center justify-center gap-3 transition-all disabled:opacity-50 active:scale-98"
          >
            {isSubmitting ? (
              <>
                <RefreshCw className="w-6 h-6 animate-spin" />
                <span>Transmission au PC...</span>
              </>
            ) : (
              <>
                <Send className="w-6 h-6" />
                <span>TRANSMETTRE DIRECTEMENT AU PC</span>
              </>
            )}
          </button>

        </form>
      )}

    </div>
  );
}
