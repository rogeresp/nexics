import { useState, useEffect, useRef } from 'react';
import { MessageCircle, Send } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import type { Conversation, ChatMessage } from '../lib/types';

export default function Chat() {
  const { profile } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile) return;
    const fetch = async () => {
      const { data } = await supabase.from('conversations').select('*').contains('participants', [profile.id]).order('last_message_at', { ascending: false, nullsFirst: false });
      setConversations((data as Conversation[]) || []);
      setLoading(false);
    };
    fetch();
  }, [profile]);

  useEffect(() => {
    if (!selectedId || !profile) return;
    const fetchMsgs = async () => {
      const { data } = await supabase.from('chat_messages').select('*').eq('conversation_id', selectedId).order('created_at', { ascending: true });
      setMessages((data as ChatMessage[]) || []);
    };
    fetchMsgs();

    const channel = supabase.channel(`chat:${selectedId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `conversation_id=eq.${selectedId}` }, payload => {
        setMessages(p => [...p, payload.new as ChatMessage]);
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [selectedId, profile]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !selectedId || !profile) return;
    const text = input.trim();
    setInput('');
    await supabase.from('chat_messages').insert({ conversation_id: selectedId, sender_id: profile.id, content: text });
    await supabase.from('conversations').update({ last_message: text, last_message_at: new Date().toISOString() }).eq('id', selectedId);
  };

  const typeLabels: Record<string, string> = { property: 'Imóvel', exchange: 'Permuta', opportunity: 'Oportunidade', direct: 'Direto' };

  return (
    <div className="h-full flex flex-col">
      <div className="border-b border-slate-800/60 p-5">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-nex-400" />
          <h1 className="text-lg font-bold text-slate-100">Chat</h1>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 border-r border-slate-800/60 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-5 h-5 border-2 border-nex-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : conversations.length === 0 ? (
            <div className="p-4 text-center">
              <MessageCircle className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-xs">Nenhuma conversa</p>
            </div>
          ) : conversations.map(c => (
            <button
              key={c.id}
              onClick={() => setSelectedId(c.id)}
              className={`w-full text-left p-3 border-b border-slate-800/30 transition-colors ${selectedId === c.id ? 'bg-nex-500/10' : 'hover:bg-slate-800/40'}`}
            >
              <p className="text-[10px] font-medium text-nex-400">{typeLabels[c.type] || c.type}</p>
              <p className="text-xs text-slate-300 truncate mt-0.5">{c.last_message || 'Sem mensagens'}</p>
            </button>
          ))}
        </div>

        <div className="flex-1 flex flex-col">
          {selectedId ? (
            <>
              <div className="flex-1 overflow-auto p-4 space-y-3">
                {messages.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-slate-500 text-sm">Inicie a conversa</div>
                ) : messages.map(msg => (
                  <div key={msg.id} className={`flex ${msg.sender_id === profile?.id ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] rounded-xl px-3 py-2 text-sm ${
                      msg.sender_id === profile?.id ? 'bg-nex-600/20 text-slate-100' : 'bg-slate-800/60 text-slate-200'
                    }`}>
                      <p className="leading-relaxed">{msg.content}</p>
                      <p className="text-[10px] text-slate-600 mt-1">{new Date(msg.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                    </div>
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>
              <div className="p-3 border-t border-slate-800/60">
                <div className="flex gap-2">
                  <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Digite uma mensagem..." className="input flex-1" />
                  <button onClick={handleSend} disabled={!input.trim()} className="btn-primary !px-3"><Send className="w-4 h-4" /></button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full text-slate-500 text-sm">Selecione uma conversa</div>
          )}
        </div>
      </div>
    </div>
  );
}
