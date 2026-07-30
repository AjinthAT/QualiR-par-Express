import React, { useDeferredValue, useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, ClipboardList, Laptop, QrCode, RefreshCw, Search, Send, Wifi } from 'lucide-react';
import MacCard from './MacCard';

const filters = [
  { id: 'all', label: 'Toutes les fiches' },
  { id: 'pending', label: 'À traiter' },
  { id: 'qualirepar_submitted', label: 'Transmises' },
  { id: 'completed', label: 'Validées' }
];

export default function DesktopDashboard({ captures, onUpdateStatus, onDelete, onOpenQr, onShowToast, onRefresh }) {
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);

  const counts = useMemo(() => ({
    all: captures.length,
    pending: captures.filter((c) => c.status === 'pending').length,
    qualirepar_submitted: captures.filter((c) => c.status === 'qualirepar_submitted').length,
    completed: captures.filter((c) => c.status === 'completed').length
  }), [captures]);

  const filteredCaptures = useMemo(() => captures.filter((item) => {
    const query = deferredSearch.toLowerCase().trim();
    return (filterStatus === 'all' || item.status === filterStatus) && (!query || (item.serialNumber || '').toLowerCase().includes(query) || (item.clientRef || '').toLowerCase().includes(query));
  }), [captures, filterStatus, deferredSearch]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:py-10 animate-fade-in">
      <section className="mb-7 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
        <div>
          <p className="eyebrow mb-2">Espace de suivi</p>
          <h2 className="text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">Les captures Mac, au même endroit.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-600">Contrôlez chaque justificatif avant son dépôt dans le portail QualiRépar.</p>
        </div>
        <button onClick={onOpenQr} className="primary-button accent-button w-full sm:w-auto">
          <QrCode className="h-4 w-4" aria-hidden="true" /> Connecter un smartphone
        </button>
      </section>

      <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Indicateurs des captures">
        <Metric icon={ClipboardList} label="À traiter" value={counts.pending} note="dossiers en attente" tone="amber" />
        <Metric icon={Send} label="Transmises" value={counts.qualirepar_submitted} note="vers QualiRépar" tone="pink" />
        <Metric icon={CheckCircle2} label="Validées" value={counts.completed} note="dossiers finalisés" tone="green" />
        <Metric icon={Laptop} label="Total reçu" value={counts.all} note="captures enregistrées" tone="zinc" />
      </section>

      <section className="surface mb-5 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1" role="tablist" aria-label="Filtrer les captures">
            {filters.map((filter) => (
              <button key={filter.id} onClick={() => setFilterStatus(filter.id)} role="tab" aria-selected={filterStatus === filter.id} className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors ${filterStatus === filter.id ? 'bg-white text-zinc-900 shadow-sm' : 'text-zinc-500 hover:text-zinc-800'}`}>
                {filter.label} <span className="ml-1 font-mono text-[11px] text-zinc-400">{counts[filter.id]}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <div className="relative min-w-0 flex-1 xl:w-72 xl:flex-none">
              <label className="sr-only" htmlFor="capture-search">Rechercher une capture</label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input id="capture-search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="N° de série ou dossier…" className="min-h-[44px] w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none" />
            </div>
            <button onClick={onRefresh} className="icon-button shrink-0" aria-label="Actualiser les captures" title="Actualiser">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
            </button>
            <a href="https://portail-qualirepar.ecosystem.eco" target="_blank" rel="noopener noreferrer" className="hidden min-h-[44px] items-center gap-1.5 rounded-xl border border-zinc-200 px-3 text-xs font-semibold text-zinc-700 transition-colors hover:bg-zinc-50 sm:flex">
              Portail <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {filteredCaptures.length === 0 ? (
        <section className="surface rounded-2xl px-6 py-16 text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-pink-50 text-pink-700"><Wifi className="h-6 w-6" /></div>
          <h3 className="text-lg font-bold text-zinc-900">{searchQuery ? 'Aucune capture ne correspond à votre recherche' : 'Aucune capture pour le moment'}</h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-500">Associez un téléphone à ce poste, puis envoyez une photo et le numéro de série depuis la vue Capture.</p>
          {!searchQuery && <button onClick={onOpenQr} className="primary-button accent-button mt-6"><QrCode className="h-4 w-4" /> Afficher le QR code</button>}
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filteredCaptures.map((capture) => <MacCard key={capture.id} capture={capture} onUpdateStatus={onUpdateStatus} onDelete={onDelete} onShowToast={onShowToast} />)}
        </div>
      )}
    </div>
  );
}

function Metric({ icon: Icon, label, value, note, tone }) {
  const tones = {
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    pink: 'bg-pink-50 text-pink-700 border-pink-100',
    green: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    zinc: 'bg-zinc-100 text-zinc-700 border-zinc-200'
  };
  return <article className="surface rounded-2xl p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><div><p className="text-xs font-semibold text-zinc-500">{label}</p><p className="mt-2 text-3xl font-bold tracking-tight text-zinc-900">{value}</p></div><div className={`flex h-9 w-9 items-center justify-center rounded-xl border ${tones[tone]}`}><Icon className="h-4 w-4" /></div></div><p className="mt-2 text-xs text-zinc-500">{note}</p></article>;
}
