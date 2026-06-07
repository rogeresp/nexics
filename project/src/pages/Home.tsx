import { useEffect, useState } from 'react';
import { Sparkles, Building2, Users, Target, ArrowLeftRight, Activity } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

export default function Home() {
  const { profile } = useAuth();
  const { clients, properties, aiActions, refreshAll } = useData();
  const [greeting, setGreeting] = useState('Bom dia');
  const [aiCommand, setAiCommand] = useState('');

  useEffect(() => {
    refreshAll();
    const h = new Date().getHours();
    setGreeting(h >= 18 ? 'Boa noite' : h >= 12 ? 'Boa tarde' : 'Bom dia');
  }, [refreshAll]);

  const firstName = profile?.full_name?.split(' ')[0] || 'Usuário';
  const latestAlerts = aiActions.slice(0, 3);
  const availableProps = properties.filter(p => p.status === 'disponivel');
  const hotClients = clients.filter(c => c.funil === 'quente');
  const matchCount = hotClients.filter(c =>
    availableProps.some(p => {
      const budgetOk = !c.budget_max || !p.sale_price || p.sale_price <= c.budget_max;
      const cityOk = !c.desired_city || (p.city && p.city.toLowerCase().includes(c.desired_city.toLowerCase()));
      return budgetOk && cityOk;
    })
  ).length;

  const actions = [
    { icon: Building2, title: 'Cadastrar imóvel', desc: 'Adicione um novo imóvel ao portfólio', to: '/imoveis' },
    { icon: Users, title: 'Cadastrar cliente', desc: 'Registre um novo cliente ou lead', to: '/clientes' },
    { icon: Target, title: 'Buscar oportunidades', desc: 'Encontre matches com IA', to: '/permutas' },
    { icon: ArrowLeftRight, title: 'Criar permuta', desc: 'Inicie uma troca de ativos', to: '/permutas' },
  ];

  return (
    <div className="h-full overflow-auto p-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10">
          <h1 className="text-4xl font-bold text-slate-100 mb-1">
            {greeting}, <span className="text-nex-400">{firstName}</span>
          </h1>
          <p className="text-slate-500 text-lg">O que você quer fazer hoje?</p>
        </div>

        <div className="mb-10">
          <div className="card !p-1.5">
            <div className="bg-slate-900/60 rounded-xl px-5 py-3.5 flex items-center gap-3 focus-within:ring-1 focus-within:ring-nex-600/50 transition-all">
              <Sparkles className="w-5 h-5 text-nex-500 flex-shrink-0" />
              <input
                type="text"
                value={aiCommand}
                onChange={e => setAiCommand(e.target.value)}
                placeholder="Peça ao NEXIV AI o que fazer..."
                className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 outline-none text-sm"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-10">
          {actions.map(a => (
            <div key={a.title} className="card hover:border-nex-600/30 transition-all cursor-pointer group !p-5">
              <div className="bg-nex-600/10 rounded-lg p-2.5 w-fit mb-3 group-hover:bg-nex-600/20 transition-colors">
                <a.icon className="w-5 h-5 text-nex-500" />
              </div>
              <h3 className="text-slate-200 font-medium text-sm mb-0.5">{a.title}</h3>
              <p className="text-slate-500 text-xs">{a.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="card">
            <h2 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-nex-400" /> Alertas da IA
            </h2>
            {latestAlerts.length > 0 ? (
              <div className="space-y-2">
                {latestAlerts.map(a => (
                  <div key={a.id} className="bg-slate-800/40 rounded-lg p-3">
                    <p className="text-slate-300 text-xs">{a.input}</p>
                    <p className="text-slate-600 text-[10px] mt-1">{a.action_type}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-600 text-sm py-4">Nenhum alerta no momento</p>
            )}
          </div>

          <div className="card">
            <h2 className="text-sm font-semibold text-slate-300 mb-3 flex items-center gap-2">
              <Target className="w-4 h-4 text-nex-400" /> Clientes compatíveis hoje
            </h2>
            <div className="flex items-center justify-center py-6">
              <div className="text-center">
                <p className="text-4xl font-bold text-nex-400">{matchCount}</p>
                <p className="text-slate-500 text-xs mt-1">
                  {matchCount === 1 ? 'cliente compatível' : 'clientes compatíveis'} com imóveis disponíveis
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
