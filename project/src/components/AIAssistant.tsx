import { useState, useRef, useEffect } from 'react';
import { X, Mic, Send, Loader2, Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { supabase } from '../lib/supabase';
import { BRL } from '../lib/constants';

interface Message { id: string; role: 'user' | 'assistant'; content: string; timestamp: Date }

const QUICK = ['Cadastrar cliente', 'Cadastrar imóvel', 'Buscar permutas', 'Gerar anúncio', 'Encontrar compradores'];

export default function AIAssistant({ onClose }: { onClose: () => void }) {
  const { profile } = useAuth();
  const { addClient, addProperty, clients, properties, exchanges } = useData();
  const [messages, setMessages] = useState<Message[]>([
    { id: '0', role: 'assistant', content: 'Olá! Sou a IA NEXIV. Posso cadastrar clientes, imóveis, buscar permutas e gerar anúncios. Como posso ajudar?', timestamp: new Date() },
  ]);
  const [input, setInput] = useState('');
  const [processing, setProcessing] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const logAction = async (actionType: string, inputText: string, result: string) => {
    if (!profile) return;
    await supabase.from('ai_actions').insert({ user_id: profile.id, action_type: actionType, input: inputText, result });
  };

  const processCommand = async (text: string) => {
    const lower = text.toLowerCase();
    try {
      if (lower.includes('cadastrar cliente') || lower.includes('novo cliente')) {
        const nameMatch = text.match(/(?:chamado|nome)\s+(\w+(?:\s+\w+)*)/i);
        const cityMatch = text.match(/(?:cidade|em)\s+(\w+(?:\s+\w+)?)/i);
        const budgetMatch = text.match(/(?:até|máximo)\s+r?\$?\s*([\d.,]+)/i);
        const name = nameMatch?.[1] || 'Cliente via IA';
        const budget = budgetMatch ? parseFloat(budgetMatch[1].replace(/\./g, '').replace(',', '.')) : undefined;
        await addClient({ name, city: cityMatch?.[1], budget_max: budget, funil: 'morno' });
        const reply = `Cliente **${name}** cadastrado!${cityMatch ? ` Cidade: ${cityMatch[1]}` : ''}${budget ? ` Orçamento: ${BRL(budget)}` : ''}`;
        setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: reply, timestamp: new Date() }]);
        await logAction('add_client', text, `Created ${name}`);
      } else if (lower.includes('cadastrar imóvel') || lower.includes('novo imóvel') || lower.includes('apartamento') || lower.includes('casa')) {
        const typeMatch = lower.match(/(apartamento|casa|terreno|cobertura|sala|loja)/);
        const cityMatch = text.match(/em\s+(\w+(?:\s+\w+)?)/i);
        const dormMatch = text.match(/(\d+)\s*(?:dorm|dormitório|quarto)/i);
        const suiteMatch = text.match(/(\d+)\s*(?:suíte)/i);
        const garageMatch = text.match(/(\d+)\s*(?:vaga|garagem)/i);
        const priceMatch = text.match(/r?\$?\s*([\d.,]+)(?:\s*(?:mil|milh[oõ]es?))?/i);
        let price = priceMatch ? parseFloat(priceMatch[1].replace(/\./g, '').replace(',', '.')) : undefined;
        if (price && lower.includes('mil') && price < 100) price *= 1000;
        if (price && lower.includes('milh')) price *= 1000000;
        const propType = typeMatch?.[1] || 'apartamento';
        const p = await addProperty({ property_type: propType as any, city: cityMatch?.[1], bedrooms: dormMatch ? parseInt(dormMatch[1]) : undefined, suites: suiteMatch ? parseInt(suiteMatch[1]) : undefined, garages: garageMatch ? parseInt(garageMatch[1]) : undefined, sale_price: price, status: 'disponivel', category: 'venda' });
        const matchCount = clients.filter(c => {
          if (!c.budget_max && !c.desired_city) return false;
          const bOk = !c.budget_max || !price || c.budget_max >= price;
          const cOk = !c.desired_city || (cityMatch && c.desired_city.toLowerCase().includes(cityMatch[1].toLowerCase()));
          return bOk && cOk;
        }).length;
        const reply = `Imóvel **${propType}** cadastrado! Código: **${p.code}**${cityMatch ? ` | ${cityMatch[1]}` : ''}${price ? ` | ${BRL(price)}` : ''}${matchCount > 0 ? `\n**${matchCount} clientes compatíveis!**` : ''}`;
        setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: reply, timestamp: new Date() }]);
        await logAction('add_property', text, `Created ${p.code}`);
      } else if (lower.includes('buscar permuta') || lower.includes('permutas') || lower.includes('encontrar permuta')) {
        const exList = exchanges.slice(0, 5);
        const reply = exList.length > 0
          ? `**${exList.length}** ativos de permuta:${exList.map(ex => `\n- **${ex.asset_name}** (${ex.asset_type}): ${BRL(ex.estimated_value)}${ex.seeking ? ` — Procura: ${ex.seeking}` : ''}`).join('')}`
          : 'Nenhum ativo de permuta cadastrado. Deseja criar um?';
        setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: reply, timestamp: new Date() }]);
        await logAction('search_exchanges', text, `Found ${exList.length}`);
      } else if (lower.includes('gerar anúncio') || lower.includes('anúncio')) {
        const avail = properties.filter(p => p.status === 'disponivel');
        if (avail.length === 0) {
          setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: 'Nenhum imóvel disponível para gerar anúncio.', timestamp: new Date() }]);
        } else {
          const prop = avail[0];
          const ad = `**ANÚNCIO GERADO**\n\n${prop.code} — ${prop.property_type}\n${prop.neighborhood ? `${prop.neighborhood} - ` : ''}${prop.city || ''}\n${prop.bedrooms ? `${prop.bedrooms} dorm` : ''}${prop.suites ? ` | ${prop.suites} suítes` : ''}${prop.garages ? ` | ${prop.garages} vagas` : ''}\n${prop.sale_price ? `\n**${BRL(prop.sale_price)}**` : ''}\n\n${prop.description || 'Imóvel com excelente localização. Agende uma visita!'}`;
          setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: ad, timestamp: new Date() }]);
          await logAction('generate_ad', text, `Ad for ${prop.code}`);
        }
      } else if (lower.includes('comprador') || lower.includes('encontrar')) {
        const hot = clients.filter(c => c.funil === 'quente');
        const reply = hot.length > 0
          ? `**${hot.length} clientes quentes:**${hot.slice(0, 5).map(c => `\n- **${c.name}**${c.budget_max ? ` | ${BRL(c.budget_max)}` : ''}${c.desired_city ? ` | ${c.desired_city}` : ''}`).join('')}`
          : 'Nenhum cliente quente no momento.';
        setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: reply, timestamp: new Date() }]);
        await logAction('find_buyers', text, `Found ${hot.length}`);
      } else {
        setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: 'Posso ajudá-lo com:\n\n- **Cadastrar cliente**: "Cadastre um cliente chamado João"\n- **Cadastrar imóvel**: "Cadastre apartamento em Capão da Canoa 3 dormitórios"\n- **Buscar permutas**: "Buscar permutas"\n- **Gerar anúncio**: "Gerar anúncio"\n- **Encontrar compradores**: "Encontrar compradores"\n\nO que deseja?', timestamp: new Date() }]);
      }
    } catch {
      setMessages(p => [...p, { id: Date.now().toString(), role: 'assistant', content: 'Desculpe, ocorreu um erro. Pode tentar novamente?', timestamp: new Date() }]);
    }
  };

  const handleSend = () => {
    if (!input.trim() || processing) return;
    const text = input.trim();
    setMessages(p => [...p, { id: Date.now().toString(), role: 'user', content: text, timestamp: new Date() }]);
    setInput('');
    setProcessing(true);
    processCommand(text).finally(() => setProcessing(false));
  };

  const toggleMic = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (listening) { setListening(false); return; }
    setListening(true);
    const r = new SR();
    r.lang = 'pt-BR';
    r.continuous = false;
    r.onresult = (e: any) => { setInput(e.results[0][0].transcript); setListening(false); };
    r.onerror = () => setListening(false);
    r.onend = () => setListening(false);
    r.start();
  };

  const renderContent = (content: string) => {
    const parts = content.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={i} className="text-slate-100 font-semibold">{part.slice(2, -2)}</strong>;
      }
      return <span key={i}>{part}</span>;
    });
  };

  return (
    <div className="flex flex-col h-full">
      <div className="h-14 border-b border-slate-800/60 flex items-center justify-between px-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-nex-600 flex items-center justify-center">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-100">IA NEXIV</p>
            <p className="text-[10px] text-nex-400">Assistente Inteligente</p>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors"><X size={18} /></button>
      </div>

      <div className="flex-1 overflow-auto px-3 py-4 space-y-3">
        {messages.map(msg => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed ${
              msg.role === 'user' ? 'bg-nex-600/20 text-slate-100' : 'bg-slate-800/60 text-slate-200'
            }`}>
              {renderContent(msg.content)}
              <p className="text-[10px] text-slate-600 mt-1">{msg.timestamp.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
            </div>
          </div>
        ))}
        {processing && (
          <div className="flex justify-start">
            <div className="bg-slate-800/60 rounded-xl px-3 py-2 text-sm text-slate-400 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Processando...
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="px-3 pb-2">
        <p className="text-[10px] text-slate-600 mb-1">Ações rápidas:</p>
        <div className="flex flex-wrap gap-1">
          {QUICK.map(a => (
            <button key={a} onClick={() => setInput(a)} className="px-2 py-1 rounded-full bg-slate-800/60 text-[10px] text-slate-400 hover:bg-nex-500/15 hover:text-nex-400 transition-colors">{a}</button>
          ))}
        </div>
      </div>

      <div className="p-3 border-t border-slate-800/60">
        <div className="flex items-center gap-2">
          <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Descreva o que precisa..." className="input flex-1" disabled={processing} />
          <button onClick={toggleMic} className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${listening ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-slate-800 text-slate-400 hover:text-slate-200'}`}>
            <Mic size={16} />
          </button>
          <button onClick={handleSend} disabled={processing || !input.trim()} className="btn-primary !px-0 w-8 h-8 rounded-lg flex items-center justify-center">
            <Send size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
