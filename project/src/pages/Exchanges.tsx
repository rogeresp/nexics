import { useState } from 'react';
import { ArrowLeftRight, Edit2, Trash2, X } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import type { Exchange } from '../lib/types';
import { ASSET_TYPES, BRL } from '../lib/constants';

export default function Exchanges() {
  const { exchanges, properties, addExchange, updateExchange, deleteExchange } = useData();
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showMatchEngine, setShowMatchEngine] = useState(false);

  const [form, setForm] = useState<Partial<Exchange>>({
    visibility: 'privado',
  });

  const filtered = exchanges.filter((e) =>
    e.asset_name.toLowerCase().includes(search.toLowerCase()) ||
    e.asset_type.toLowerCase().includes(search.toLowerCase()) ||
    e.description?.toLowerCase().includes(search.toLowerCase())
  );

  // Match engine: find exchanges that seek each other
  const matches = exchanges
    .filter((e) => e.seeking && e.visibility !== 'privado')
    .flatMap((exchange) =>
      exchanges
        .filter((target) =>
          target.id !== exchange.id &&
          target.asset_type.toLowerCase().includes((exchange.seeking || '').toLowerCase())
        )
        .map((target) => ({ source: exchange, target }))
    );

  const totalValue = exchanges.reduce((sum, e) => sum + (e.estimated_value || 0), 0);

  const handleOpen = (exchange?: Exchange) => {
    if (exchange) {
      setEditingId(exchange.id);
      setForm(exchange);
    } else {
      setEditingId(null);
      setForm({ visibility: 'privado' });
    }
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      if (editingId) {
        await updateExchange(editingId, form);
      } else {
        await addExchange(form);
      }
      handleClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar esta permuta?')) {
      try {
        await deleteExchange(id);
      } catch (error) {
        console.error(error);
      }
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-nex-600/10 rounded-lg p-2">
              <ArrowLeftRight className="w-6 h-6 text-nex-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Permutas</h1>
              <p className="text-neutral-400 text-sm">{filtered.length} ativo(s) • Total: {BRL(totalValue)}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowMatchEngine(!showMatchEngine)}
              className={`px-6 py-2 rounded-lg font-medium transition-colors ${
                showMatchEngine
                  ? 'bg-nex-600 text-white'
                  : 'bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-neutral-700'
              }`}
            >
              Motor de Matches
            </button>
            <button
              onClick={() => handleOpen()}
              className="bg-nex-600 hover:bg-nex-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
            >
              Novo Ativo
            </button>
          </div>
        </div>

        {/* Match Engine */}
        {showMatchEngine && (
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 mb-8">
            <h2 className="text-white font-semibold text-lg mb-4">Análise de Compatibilidade</h2>
            {matches.length > 0 ? (
              <div className="grid grid-cols-2 gap-4">
                {matches.map((match, idx) => (
                  <div
                    key={idx}
                    className="bg-neutral-800/50 border border-neutral-700 rounded-lg p-4"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="flex-1">
                        <p className="text-neutral-300 text-sm">Oferece:</p>
                        <p className="text-white font-semibold">{match.source.asset_name}</p>
                        <p className="text-nex-500 text-xs">{BRL(match.source.estimated_value)}</p>
                      </div>
                      <div className="text-2xl text-nex-500">⇄</div>
                      <div className="flex-1">
                        <p className="text-neutral-300 text-sm">Busca:</p>
                        <p className="text-white font-semibold">{match.target.asset_name}</p>
                        <p className="text-nex-500 text-xs">{BRL(match.target.estimated_value)}</p>
                      </div>
                    </div>
                    <div className="text-xs text-neutral-400">
                      Compatibilidade: {Math.round((match.source.estimated_value / match.target.estimated_value) * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-neutral-400 text-sm">Nenhuma compatibilidade encontrada</p>
            )}
          </div>
        )}

        {/* Search */}
        <div className="mb-8">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por ativo, tipo ou descrição..."
            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 transition-colors"
          />
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-2 gap-6">
          {filtered.map((exchange) => (
            <div
              key={exchange.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-neutral-700 transition-all group"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="inline-block bg-amber-500/15 text-amber-400 px-3 py-1 rounded text-xs font-semibold mb-2">
                    {exchange.asset_type}
                  </div>
                  <h3 className="text-white font-semibold text-lg">{exchange.asset_name}</h3>
                </div>
                {exchange.visibility === 'rede' && (
                  <div className="bg-nex-600/15 text-nex-400 px-2 py-1 rounded text-xs font-medium">
                    Rede
                  </div>
                )}
              </div>

              {/* Description */}
              {exchange.description && (
                <p className="text-neutral-400 text-sm mb-4">{exchange.description}</p>
              )}

              {/* Value */}
              <div className="mb-4 pb-4 border-t border-neutral-800">
                <p className="text-neutral-400 text-xs mb-1">Valor estimado</p>
                <p className="text-nex-500 font-semibold text-xl">{BRL(exchange.estimated_value)}</p>
              </div>

              {/* Seeking & Not Accepted */}
              <div className="space-y-3 mb-4">
                {exchange.seeking && (
                  <div className="bg-nex-600/10 rounded-lg p-3 border border-nex-600/20">
                    <p className="text-neutral-400 text-xs mb-1">Procura:</p>
                    <p className="text-nex-300 text-sm">{exchange.seeking}</p>
                  </div>
                )}
                {exchange.not_accepted && (
                  <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/20">
                    <p className="text-neutral-400 text-xs mb-1">Não aceita:</p>
                    <p className="text-red-300 text-sm">{exchange.not_accepted}</p>
                  </div>
                )}
              </div>

              {/* Percent Accepted */}
              {exchange.percent_accepted && (
                <div className="mb-4">
                  <p className="text-neutral-400 text-xs mb-1">Aceita {exchange.percent_accepted}% em permuta</p>
                  <div className="w-full bg-neutral-800 rounded-full h-2">
                    <div
                      className="bg-nex-600 h-2 rounded-full"
                      style={{ width: `${exchange.percent_accepted}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button
                  onClick={() => handleOpen(exchange)}
                  className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(exchange.id)}
                  className="flex-1 bg-neutral-800 hover:bg-red-900/30 text-red-400 px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Deletar
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <p className="text-neutral-400">Nenhum ativo encontrado</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-xl w-full overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-800">
              <h2 className="text-xl font-bold text-white">
                {editingId ? 'Editar Permuta' : 'Novo Ativo de Permuta'}
              </h2>
              <button
                onClick={handleClose}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              <div>
                <label className="block text-sm text-neutral-300 mb-2">Tipo de Ativo</label>
                <select
                  value={form.asset_type || ''}
                  onChange={(e) => setForm({ ...form, asset_type: e.target.value })}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                >
                  <option value="">Selecione...</option>
                  {ASSET_TYPES.map((type) => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Nome do Ativo</label>
                <input
                  type="text"
                  value={form.asset_name || ''}
                  onChange={(e) => setForm({ ...form, asset_name: e.target.value })}
                  placeholder="Ex: Apartamento na Barra da Tijuca"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Valor Estimado</label>
                <input
                  type="number"
                  value={form.estimated_value || ''}
                  onChange={(e) => setForm({ ...form, estimated_value: parseFloat(e.target.value) })}
                  placeholder="0,00"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Descrição</label>
                <textarea
                  value={form.description || ''}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Detalhes sobre o ativo..."
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-20"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">O que procura em permuta</label>
                <textarea
                  value={form.seeking || ''}
                  onChange={(e) => setForm({ ...form, seeking: e.target.value })}
                  placeholder="Ex: Imóvel residencial, terreno, veículo..."
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-20"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Não aceita em permuta</label>
                <textarea
                  value={form.not_accepted || ''}
                  onChange={(e) => setForm({ ...form, not_accepted: e.target.value })}
                  placeholder="Tipos de ativos que não aceita..."
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-20"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Percentual aceito em permuta (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={form.percent_accepted || ''}
                  onChange={(e) => setForm({ ...form, percent_accepted: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="0"
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                />
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Imóvel associado (opcional)</label>
                <select
                  value={form.property_id || ''}
                  onChange={(e) => setForm({ ...form, property_id: e.target.value || undefined })}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                >
                  <option value="">Nenhum</option>
                  {properties
                    .filter((p) => p.accepts_exchange)
                    .map((p) => (
                      <option key={p.id} value={p.id}>{p.code} - {p.neighborhood}</option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-sm text-neutral-300 mb-2">Visibilidade</label>
                <select
                  value={form.visibility || ''}
                  onChange={(e) => setForm({ ...form, visibility: e.target.value as any })}
                  className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                >
                  <option value="privado">Privado</option>
                  <option value="banco">Banco</option>
                  <option value="rede">Rede</option>
                </select>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex gap-3 p-6 border-t border-neutral-800">
              <button
                onClick={handleClose}
                className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 bg-nex-600 hover:bg-nex-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg font-medium transition-colors"
              >
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
