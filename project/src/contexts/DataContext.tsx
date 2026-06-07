import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';
import type { Client, Property, Owner, Exchange, Bank, AIAction } from '../lib/types';

interface Ctx {
  clients: Client[]; properties: Property[]; owners: Owner[]; exchanges: Exchange[]; banks: Bank[]; aiActions: AIAction[];
  refreshAll: () => Promise<void>;
  addClient: (c: Partial<Client>) => Promise<Client>; updateClient: (id: string, c: Partial<Client>) => Promise<void>; deleteClient: (id: string) => Promise<void>;
  addProperty: (p: Partial<Property>) => Promise<Property>; updateProperty: (id: string, p: Partial<Property>) => Promise<void>; deleteProperty: (id: string) => Promise<void>;
  addOwner: (o: Partial<Owner>) => Promise<Owner>; updateOwner: (id: string, o: Partial<Owner>) => Promise<void>; deleteOwner: (id: string) => Promise<void>;
  addExchange: (e: Partial<Exchange>) => Promise<Exchange>; updateExchange: (id: string, e: Partial<Exchange>) => Promise<void>; deleteExchange: (id: string) => Promise<void>;
  addBank: (b: Partial<Bank>) => Promise<Bank>; updateBank: (id: string, b: Partial<Bank>) => Promise<void>; deleteBank: (id: string) => Promise<void>;
}
const DataContext = createContext<Ctx | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { profile } = useAuth();
  const [clients, setClients] = useState<Client[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [exchanges, setExchanges] = useState<Exchange[]>([]);
  const [banks, setBanks] = useState<Bank[]>([]);
  const [aiActions, setAIActions] = useState<AIAction[]>([]);

  const fetch = useCallback(async (table: string, setter: Function) => {
    if (!profile) return;
    const { data } = await supabase.from(table).select('*').eq('user_id', profile.id).order('created_at', { ascending: false });
    setter(data || []);
  }, [profile]);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetch('clients', setClients),
      fetch('properties', setProperties),
      fetch('owners', setOwners),
      fetch('exchanges', setExchanges),
      fetch('banks', setBanks),
    ]);
    const { data } = await supabase.from('ai_actions').select('*').eq('user_id', profile!.id).order('created_at', { ascending: false }).limit(10);
    setAIActions((data as AIAction[]) || []);
  }, [fetch, profile]);

  const addClient = async (c: Partial<Client>) => {
    const { data, error } = await supabase.from('clients').insert({ ...c, user_id: profile!.id }).select().single();
    if (error) throw error; const r = data as Client; setClients(p => [r, ...p]); return r;
  };
  const updateClient = async (id: string, c: Partial<Client>) => {
    const { error } = await supabase.from('clients').update(c).eq('id', id);
    if (error) throw error; setClients(p => p.map(i => i.id === id ? { ...i, ...c } : i));
  };
  const deleteClient = async (id: string) => {
    const { error } = await supabase.from('clients').delete().eq('id', id);
    if (error) throw error; setClients(p => p.filter(i => i.id !== id));
  };

  const addProperty = async (p: Partial<Property>) => {
    const code = `IMV-${Date.now().toString(36).toUpperCase()}`;
    const { data, error } = await supabase.from('properties').insert({ ...p, user_id: profile!.id, code }).select().single();
    if (error) throw error; const r = data as Property; setProperties(p2 => [r, ...p2]); return r;
  };
  const updateProperty = async (id: string, p: Partial<Property>) => {
    const { error } = await supabase.from('properties').update(p).eq('id', id);
    if (error) throw error; setProperties(p2 => p2.map(i => i.id === id ? { ...i, ...p } : i));
  };
  const deleteProperty = async (id: string) => {
    const { error } = await supabase.from('properties').delete().eq('id', id);
    if (error) throw error; setProperties(p => p.filter(i => i.id !== id));
  };

  const addOwner = async (o: Partial<Owner>) => {
    const { data, error } = await supabase.from('owners').insert({ ...o, user_id: profile!.id }).select().single();
    if (error) throw error; const r = data as Owner; setOwners(p => [r, ...p]); return r;
  };
  const updateOwner = async (id: string, o: Partial<Owner>) => {
    const { error } = await supabase.from('owners').update(o).eq('id', id);
    if (error) throw error; setOwners(p => p.map(i => i.id === id ? { ...i, ...o } : i));
  };
  const deleteOwner = async (id: string) => {
    const { error } = await supabase.from('owners').delete().eq('id', id);
    if (error) throw error; setOwners(p => p.filter(i => i.id !== id));
  };

  const addExchange = async (e: Partial<Exchange>) => {
    const { data, error } = await supabase.from('exchanges').insert({ ...e, user_id: profile!.id }).select().single();
    if (error) throw error; const r = data as Exchange; setExchanges(p => [r, ...p]); return r;
  };
  const updateExchange = async (id: string, e: Partial<Exchange>) => {
    const { error } = await supabase.from('exchanges').update(e).eq('id', id);
    if (error) throw error; setExchanges(p => p.map(i => i.id === id ? { ...i, ...e } : i));
  };
  const deleteExchange = async (id: string) => {
    const { error } = await supabase.from('exchanges').delete().eq('id', id);
    if (error) throw error; setExchanges(p => p.filter(i => i.id !== id));
  };

  const addBank = async (b: Partial<Bank>) => {
    const { data, error } = await supabase.from('banks').insert({ ...b, user_id: profile!.id }).select().single();
    if (error) throw error; const r = data as Bank; setBanks(p => [r, ...p]); return r;
  };
  const updateBank = async (id: string, b: Partial<Bank>) => {
    const { error } = await supabase.from('banks').update(b).eq('id', id);
    if (error) throw error; setBanks(p => p.map(i => i.id === id ? { ...i, ...b } : i));
  };
  const deleteBank = async (id: string) => {
    const { error } = await supabase.from('banks').delete().eq('id', id);
    if (error) throw error; setBanks(p => p.filter(i => i.id !== id));
  };

  return (
    <DataContext.Provider value={{
      clients, properties, owners, exchanges, banks, aiActions, refreshAll,
      addClient, updateClient, deleteClient,
      addProperty, updateProperty, deleteProperty,
      addOwner, updateOwner, deleteOwner,
      addExchange, updateExchange, deleteExchange,
      addBank, updateBank, deleteBank,
    }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => { const c = useContext(DataContext); if (!c) throw new Error('useData outside provider'); return c; };
