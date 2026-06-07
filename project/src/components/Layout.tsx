import { useState } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Building2, UserCheck, ArrowLeftRight,
  Database, Globe, MessageCircle, Sparkles, Bot, LogOut, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import AIAssistant from './AIAssistant';

const nav = [
  { label: 'Home', icon: LayoutDashboard, href: '/' },
  { label: 'Clientes', icon: Users, href: '/clientes' },
  { label: 'Imóveis', icon: Building2, href: '/imoveis' },
  { label: 'Proprietários', icon: UserCheck, href: '/proprietarios' },
  { label: 'Permutas', icon: ArrowLeftRight, href: '/permutas' },
  { label: 'Bancos', icon: Database, href: '/bancos' },
  { label: 'Rede', icon: Globe, href: '/rede' },
  { label: 'Chat', icon: MessageCircle, href: '/chat' },
];

export default function Layout() {
  const [expanded, setExpanded] = useState(true);
  const [aiOpen, setAiOpen] = useState(false);
  const { profile, signOut } = useAuth();

  return (
    <div className="flex h-screen bg-slate-950">
      <aside className={`transition-all duration-300 bg-slate-900/80 border-r border-slate-800/60 flex flex-col ${expanded ? 'w-60' : 'w-16'}`}>
        <div className="h-14 flex items-center justify-center border-b border-slate-800/60">
          <span className="text-xl font-bold text-nex-400">{expanded ? 'NEXIV' : 'N'}</span>
        </div>

        <nav className="flex-1 px-2 py-4 space-y-0.5">
          {nav.map(item => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive ? 'text-nex-400 bg-nex-500/10' : 'text-slate-400 hover:text-slate-200'
                }`
              }
            >
              <item.icon size={18} />
              {expanded && <span className="font-medium">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-slate-800/60 p-2">
          <button onClick={() => setExpanded(!expanded)} className="w-full flex items-center justify-center p-2 text-slate-500 hover:text-slate-300 rounded-lg transition-colors">
            <ChevronRight size={16} className={`transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </button>
        </div>

        <div className="border-t border-slate-800/60 p-3 space-y-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-nex-600 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-white">{profile?.full_name?.[0] || 'U'}</span>
            </div>
            {expanded && (
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-200 truncate">{profile?.full_name || 'Usuário'}</p>
                <p className="text-[10px] text-slate-500 truncate">{profile?.email}</p>
              </div>
            )}
          </div>
          <button onClick={signOut} className="w-full flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-300 transition-colors text-xs">
            <LogOut size={14} />
            {expanded && <span>Sair</span>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-800/60 flex items-center justify-end px-5 bg-slate-900/40">
          <button
            onClick={() => setAiOpen(!aiOpen)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              aiOpen ? 'bg-nex-600 text-white' : 'bg-slate-800 text-nex-400 hover:bg-slate-700'
            }`}
          >
            <Sparkles size={16} />
            <span className="hidden sm:inline">IA Assistente</span>
          </button>
        </header>

        <main className="flex-1 overflow-hidden flex">
          <div className="flex-1 overflow-auto">
            <Outlet />
          </div>
          {aiOpen && (
            <div className="w-96 border-l border-slate-800/60 bg-slate-900/80 flex-shrink-0 animate-fade-in">
              <AIAssistant onClose={() => setAiOpen(false)} />
            </div>
          )}
        </main>
      </div>

      {!aiOpen && (
        <button
          onClick={() => setAiOpen(true)}
          className="fixed bottom-5 right-5 w-12 h-12 rounded-full bg-nex-600 text-white flex items-center justify-center hover:bg-nex-500 transition-all shadow-lg shadow-nex-600/30 animate-pulse-soft z-50"
        >
          <Bot size={20} />
        </button>
      )}
    </div>
  );
}
