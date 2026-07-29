import React, { useState } from 'react';
import { QrCode, Search, Filter, Laptop, CheckCircle2, Clock, ExternalLink, RefreshCw, AlertCircle, Sparkles } from 'lucide-react';
import MacCard from './MacCard';

export default function DesktopDashboard({
  captures,
  onUpdateStatus,
  onDelete,
  onOpenQr,
  networkInfo,
  onShowToast,
  onRefresh
}) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Filtering
  const filteredCaptures = captures.filter((item) => {
    const matchesStatus = filterStatus === 'all' || item.status === filterStatus;
    const matchesSearch =
      (item.serialNumber || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.clientRef || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const countPending = captures.filter((c) => c.status === 'pending').length;
  const countSubmitted = captures.filter((c) => c.status === 'qualirepar_submitted').length;
  const countCompleted = captures.filter((c) => c.status === 'completed').length;

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 animate-fade-in">
      
      {/* Top Banner & Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        {/* Pairing Box */}
        <div className="md:col-span-2 glass-panel rounded-2xl p-5 border border-cyan-500/30 flex items-center justify-between relative overflow-hidden bg-gradient-to-br from-cyan-950/40 to-slate-900/60">
          <div className="space-y-1.5 z-10">
            <div className="inline-flex items-center gap-1.5 text-cyan-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" /> Synchronisation Instantanée
            </div>
            <h2 className="text-lg font-extrabold text-white">
              Appairez votre Téléphone
            </h2>
            <p className="text-xs text-slate-300 max-w-sm">
              Scannez avec votre mobile pour envoyer directement la photo et le N° de série sur ce PC.
            </p>
          </div>
          <button
            onClick={onOpenQr}
            className="z-10 px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition-all hover:scale-105 active:scale-95 shrink-0"
          >
            <QrCode className="w-4 h-4" />
            <span>Afficher QR Code</span>
          </button>
        </div>

        {/* Stats 1: Pending */}
        <div className="glass-panel rounded-2xl p-4 border border-amber-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-xs font-semibold uppercase tracking-wider">À Traiter</span>
            <Clock className="w-4 h-4" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{countPending}</span>
            <span className="text-xs text-slate-400">Macs en attente</span>
          </div>
        </div>

        {/* Stats 2: Completed / Total */}
        <div className="glass-panel rounded-2xl p-4 border border-emerald-500/30 flex flex-col justify-between">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Traités</span>
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="text-3xl font-extrabold text-white">{captures.length}</span>
            <span className="text-xs text-emerald-400 font-medium">{countCompleted} validés</span>
          </div>
        </div>

      </div>

      {/* Control Bar: Filter Tabs, Search & Portal Links */}
      <div className="glass-panel rounded-2xl p-4 border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Status Filters */}
        <div className="flex items-center bg-slate-900/90 p-1 rounded-xl border border-slate-800 w-full md:w-auto overflow-x-auto">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
              filterStatus === 'all'
                ? 'bg-slate-800 text-white font-bold shadow'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Tous ({captures.length})
          </button>
          <button
            onClick={() => setFilterStatus('pending')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
              filterStatus === 'pending'
                ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ⚡ À traiter ({countPending})
          </button>
          <button
            onClick={() => setFilterStatus('qualirepar_submitted')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
              filterStatus === 'qualirepar_submitted'
                ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            📤 Soumis ({countSubmitted})
          </button>
          <button
            onClick={() => setFilterStatus('completed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 ${
              filterStatus === 'completed'
                ? 'bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            ✅ Validés ({countCompleted})
          </button>
        </div>

        {/* Search & Actions */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher N° de série, client..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            onClick={onRefresh}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Rafraîchir la liste"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Quick link to official QualiRépar ecosystem portal */}
          <a
            href="https://portail-qualirepar.ecosystem.eco"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/20 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
          >
            <span>Portail QualiRépar</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

        </div>

      </div>

      {/* Mac Captures Grid List */}
      {filteredCaptures.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800/80 my-8">
          <div className="w-16 h-16 bg-slate-900 text-cyan-400 rounded-2xl mx-auto flex items-center justify-center mb-4 border border-slate-800">
            <Laptop className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-white mb-2">
            {searchQuery ? 'Aucun résultat trouvé' : 'Aucun Mac scanné pour le moment'}
          </h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto mb-6">
            Scannez le QR code ci-dessus avec votre smartphone pour prendre en photo le numéro de série d'un Mac. Il apparaîtra immédiatement ici avec ses boutons de copie 1-clic !
          </p>
          <button
            onClick={onOpenQr}
            className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-bold shadow-lg shadow-cyan-500/25 inline-flex items-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            <span>Appairer un smartphone</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
          {filteredCaptures.map((capture) => (
            <MacCard
              key={capture.id}
              capture={capture}
              onUpdateStatus={onUpdateStatus}
              onDelete={onDelete}
              onShowToast={onShowToast}
            />
          ))}
        </div>
      )}

    </div>
  );
}
