import { useEffect } from 'react';
import { Users, Building2, ArrowLeftRight, Target, Activity, TrendingUp } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { BRL } from '../lib/constants';

export default function Dashboard() {
  const { clients, properties, exchanges, aiActions, refreshAll } = useData();

  useEffect(() => { refreshAll(); }, [refreshAll]);

  const available = properties.filter(p => p.status === 'disponivel');
  const hot = clients.filter(c => c.funil === 'quente');
  const warm = clients.filter(c => c.funil === 'morno');
  const cold = clients.filter(c => c.funil === 'frio');
  const portfolioValue = available.reduce((s, p) => s + (p.sale_price || 0), 0);
  const exchangeValue = exchanges.reduce((s, e) => s + (e.estimated_value || 0), 0);

  const stats = [
    { label: 'Clientes', value: clients.length, icon: Users, color: 'text-nex-400', bg: 'bg-nex-500/10', sub: `${hot.length} quentes` },
    { label: 'Imóveis', value: available.length, icon: Building2, color: 'text-emerald-400', bg: 'bg-emerald-500/10', sub: BRL(portfolioValue) },
    { label: 'Permutas', value: exchanges.length, icon: ArrowLeftRight, color: 'text-amber-400', bg: 'bg-amber-500/10', sub: BRL(exchangeValue) },
    { label: 'Matches', value: hot.length + warm.length, icon: Target, color: 'text-rose-400', bg: 'bg-rose-500/10', sub: 'potenciais' },
  ];

  const funil = [
    { label: 'Quente', count: hot.length, color: 'bg-rose-500' },
    { label: 'Morno', count: warm.length, color: 'bg-amber-500' },
    { label: 'Frio', count: cold.length, color: 'bg-sky-500' },
  ];
  const maxFunil = Math.max(...funil.map(f => f.count), 1);

  return (
    <div className="h-full overflow-auto p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-100">Dashboard</h1>
          <p className="text-slate-500 text-sm">Visão geral da sua operação</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map(s => (
            <div key={s.label} className="card group hover:border-slate-700/50 transition-all">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{s.label}</p>
                  <p className="text-2xl font-bold text-slate-100 mt-0.5">{s.value}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{s.sub}</p>
                </div>
                <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`w-4 h-4 ${s.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-nex-400" /> Funil de Clientes
            </h3>
            <div className="space-y-3">
              {funil.map(f => (
                <div key={f.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{f.label}</span>
                    <span className="text-slate-500">{f.count}</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className={`h-full ${f.color} rounded-full transition-all`} style={{ width: `${(f.count / maxFunil) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-3 pt-3 border-t border-slate-800 flex justify-between text-xs">
              <span className="text-slate-500">Total</span>
              <span className="text-slate-300 font-medium">{clients.length}</span>
            </div>
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-emerald-400" /> Atividades da IA
            </h3>
            {aiActions.length === 0 ? (
              <div className="text-center py-6">
                <Activity className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                <p className="text-slate-600 text-xs">A IA ainda não executou ações</p>
              </div>
            ) : (
              <div className="space-y-2">
                {aiActions.slice(0, 5).map(a => (
                  <div key={a.id} className="flex items-start gap-2 p-2 rounded-lg bg-slate-800/40">
                    <Activity className="w-3.5 h-3.5 text-emerald-400 mt-0.5 flex-shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs text-slate-300 truncate">{a.input}</p>
                      <p className="text-[10px] text-slate-600">{a.action_type}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="card">
            <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-2 mb-4">
              <Building2 className="w-4 h-4 text-nex-400" /> Últimos Imóveis
            </h3>
            {available.length === 0 ? (
              <div className="text-center py-6">
                <Building2 className="w-6 h-6 text-slate-700 mx-auto mb-2" />
                <p className="text-slate-600 text-xs">Nenhum imóvel disponível</p>
              </div>
            ) : (
              <div className="space-y-2">
                {available.slice(0, 4).map(p => (
                  <div key={p.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-800/40">
                    <Building2 className="w-3.5 h-3.5 text-nex-400 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-200 font-medium truncate">{p.code} - {p.property_type}</p>
                      <p className="text-[10px] text-slate-500">{p.city || '—'} {p.sale_price ? `| ${BRL(p.sale_price)}` : ''}</p>
                    </div>
                    <span className={`badge ${p.status === 'disponivel' ? 'bg-emerald-500/15 text-emerald-400' : p.status === 'reservado' ? 'bg-amber-500/15 text-amber-400' : 'bg-rose-500/15 text-rose-400'}`}>{p.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
