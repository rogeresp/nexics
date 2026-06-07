import { useState, useEffect } from 'react';
import { Globe, MapPin, Building2, ArrowLeftRight, Handshake, Search } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { NetworkListing } from '../lib/types';
import { BRL } from '../lib/constants';

type FilterType = 'all' | 'property' | 'exchange' | 'opportunity';

export default function Network() {
  const [listings, setListings] = useState<NetworkListing[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      const { data } = await supabase.from('network_listings').select('*').order('created_at', { ascending: false });
      setListings((data as NetworkListing[]) || []);
      setLoading(false);
    };
    fetch();
  }, []);

  const filtered = listings.filter(l => {
    const matchSearch = !search || l.title.toLowerCase().includes(search.toLowerCase()) || l.city?.toLowerCase().includes(search.toLowerCase());
    const matchType = filter === 'all' || l.type === filter;
    return matchSearch && matchType;
  });

  const typeIcons: Record<string, typeof Building2> = { property: Building2, exchange: ArrowLeftRight, opportunity: Handshake };
  const typeLabels: Record<string, string> = { property: 'Imóvel', exchange: 'Permuta', opportunity: 'Oportunidade' };
  const typeColors: Record<string, string> = { property: 'bg-emerald-500/15 text-emerald-400', exchange: 'bg-amber-500/15 text-amber-400', opportunity: 'bg-nex-500/15 text-nex-400' };

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-nex-400" />
            <h1 className="text-lg font-bold text-slate-100">Rede Nacional</h1>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="text" placeholder="Buscar na rede..." value={search} onChange={e => setSearch(e.target.value)} className="input pl-10" />
          </div>
          <div className="flex gap-1">
            {[{ key: 'all', label: 'Todos' }, { key: 'property', label: 'Imóveis' }, { key: 'exchange', label: 'Permutas' }, { key: 'opportunity', label: 'Oportunidades' }].map(t => (
              <button key={t.key} onClick={() => setFilter(t.key as FilterType)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${filter === t.key ? 'bg-nex-500/15 text-nex-400' : 'text-slate-400 hover:bg-slate-800'}`}>{t.label}</button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12"><div className="w-5 h-5 border-2 border-nex-500 border-t-transparent rounded-full animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-12">
            <Globe className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">Nenhum anúncio na rede</p>
            <p className="text-slate-600 text-xs mt-1">Compartilhe imóveis com visibilidade "Rede Nacional"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {filtered.map(l => {
              const Icon = typeIcons[l.type] || Globe;
              return (
                <div key={l.id} className="card hover:border-slate-700/50 transition-all">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-slate-800/60 flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-nex-400" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-medium text-slate-200 truncate">{l.title}</h3>
                      <span className={`badge mt-1 ${typeColors[l.type] || 'bg-slate-700 text-slate-300'}`}>{typeLabels[l.type] || l.type}</span>
                    </div>
                  </div>
                  {l.description && <p className="text-xs text-slate-400 mb-2 line-clamp-2">{l.description}</p>}
                  <div className="flex items-center gap-3 text-xs text-slate-500">
                    {(l.city || l.state) && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{[l.city, l.state].filter(Boolean).join(' - ')}</span>}
                    {l.value && <span className="text-nex-400 font-medium">{BRL(l.value)}</span>}
                  </div>
                  <button className="btn-ghost w-full mt-3 text-xs justify-center">Ver detalhes e propor parceria</button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
