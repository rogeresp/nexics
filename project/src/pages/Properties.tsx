import { useState } from 'react';
import { Building2, Edit2, Trash2, MapPin, BadgeCheck, X } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import type { Property } from '../lib/types';
import { PROP_TYPES, CATEGORIES, STATUSES, STATES, AMENITIES, BRL, label } from '../lib/constants';

export default function Properties() {
  const { properties, owners, addProperty, updateProperty, deleteProperty } = useData();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('basico');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<Partial<Property>>({
    property_type: 'apartamento',
    category: 'venda',
    status: 'disponivel',
    visibility: 'privado',
  });

  const filtered = properties.filter((p) => {
    const matches = p.code.toLowerCase().includes(search.toLowerCase()) ||
      p.neighborhood?.toLowerCase().includes(search.toLowerCase()) ||
      p.city?.toLowerCase().includes(search.toLowerCase());
    const typeMatch = !filterType || p.property_type === filterType;
    const statusMatch = !filterStatus || p.status === filterStatus;
    return matches && typeMatch && statusMatch;
  });

  const handleOpen = (property?: Property) => {
    if (property) {
      setEditingId(property.id);
      setForm(property);
    } else {
      setEditingId(null);
      setForm({
        property_type: 'apartamento',
        category: 'venda',
        status: 'disponivel',
        visibility: 'privado',
      });
    }
    setActiveTab('basico');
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
        await updateProperty(editingId, form);
      } else {
        await addProperty(form);
      }
      handleClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este imóvel?')) {
      try {
        await deleteProperty(id);
      } catch (error) {
        console.error(error);
      }
    }
  };

  const statusColors = {
    disponivel: 'bg-emerald-500/15 text-emerald-400',
    reservado: 'bg-amber-500/15 text-amber-400',
    vendido: 'bg-red-500/15 text-red-400',
    alugado: 'bg-red-500/15 text-red-400',
  };

  return (
    <div className="min-h-screen bg-neutral-950 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="bg-nex-600/10 rounded-lg p-2">
              <Building2 className="w-6 h-6 text-nex-500" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Imóveis</h1>
              <p className="text-neutral-400 text-sm">{filtered.length} resultado(s)</p>
            </div>
          </div>
          <button
            onClick={() => handleOpen()}
            className="bg-nex-600 hover:bg-nex-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
          >
            Novo Imóvel
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-4 mb-8">
          <div className="flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por código, bairro ou cidade..."
              className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 transition-colors"
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-nex-600 transition-colors"
          >
            <option value="">Todos os tipos</option>
            {PROP_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-neutral-900 border border-neutral-800 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-nex-600 transition-colors"
          >
            <option value="">Todos os status</option>
            {STATUSES.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-2 gap-6">
          {filtered.map((prop) => (
            <div
              key={prop.id}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 hover:border-neutral-700 transition-all group"
            >
              {/* Card Header */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <div className="text-nex-500 text-sm font-semibold mb-1">{prop.code}</div>
                  <h3 className="text-white font-semibold text-lg">
                    {label(PROP_TYPES, prop.property_type)} - {label(CATEGORIES, prop.category)}
                  </h3>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-medium ${statusColors[prop.status]}`}>
                  {label(STATUSES, prop.status)}
                </div>
              </div>

              {/* Location */}
              {(prop.neighborhood || prop.city) && (
                <div className="flex items-center gap-2 text-neutral-400 text-sm mb-4">
                  <MapPin className="w-4 h-4 flex-shrink-0" />
                  <span>{prop.neighborhood && `${prop.neighborhood}, `}{prop.city}</span>
                </div>
              )}

              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-2 mb-4 text-sm text-neutral-300">
                {prop.bedrooms && <div>🛏️ {prop.bedrooms} quartos</div>}
                {prop.suites && <div>🛁 {prop.suites} suítes</div>}
                {prop.garages && <div>🚗 {prop.garages} garagens</div>}
                {prop.total_area && <div>📐 {prop.total_area}m²</div>}
              </div>

              {/* Price & Badges */}
              <div className="flex items-center justify-between mb-4 pt-4 border-t border-neutral-800">
                <div>
                  {prop.sale_price && (
                    <div className="text-nex-500 font-semibold">{BRL(prop.sale_price)}</div>
                  )}
                  {prop.rent_price && (
                    <div className="text-neutral-400 text-sm">{BRL(prop.rent_price)}/mês</div>
                  )}
                </div>
                {prop.accepts_exchange && (
                  <div className="flex items-center gap-1 bg-amber-500/15 text-amber-400 px-2 py-1 rounded text-xs font-medium">
                    <BadgeCheck className="w-3 h-3" />
                    Aceita permuta
                  </div>
                )}
              </div>

              {/* Actions */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-2">
                <button
                  onClick={() => handleOpen(prop)}
                  className="flex-1 bg-neutral-800 hover:bg-neutral-700 text-white px-3 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => handleDelete(prop.id)}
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
            <p className="text-neutral-400">Nenhum imóvel encontrado</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-800">
              <h2 className="text-xl font-bold text-white">
                {editingId ? 'Editar Imóvel' : 'Novo Imóvel'}
              </h2>
              <button
                onClick={handleClose}
                className="text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Tabs */}
            <div className="flex gap-0 border-b border-neutral-800 px-6 overflow-x-auto">
              {[
                { id: 'basico', label: 'Básico' },
                { id: 'localizacao', label: 'Localização' },
                { id: 'caracteristicas', label: 'Características' },
                { id: 'valores', label: 'Valores' },
                { id: 'permuta', label: 'Permuta' },
                { id: 'descricao', label: 'Descrição' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 font-medium text-sm border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-nex-600 text-nex-500'
                      : 'border-transparent text-neutral-400 hover:text-neutral-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'basico' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-neutral-300 mb-2">Tipo de Imóvel</label>
                      <select
                        value={form.property_type || ''}
                        onChange={(e) => setForm({ ...form, property_type: e.target.value as any })}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                      >
                        {PROP_TYPES.map((t) => (
                          <option key={t.value} value={t.value}>{t.label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-300 mb-2">Categoria</label>
                      <select
                        value={form.category || ''}
                        onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.value} value={c.value}>{c.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-neutral-300 mb-2">Status</label>
                      <select
                        value={form.status || ''}
                        onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                      >
                        {STATUSES.map((s) => (
                          <option key={s.value} value={s.value}>{s.label}</option>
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
                  <div>
                    <label className="block text-sm text-neutral-300 mb-2">Proprietário</label>
                    <select
                      value={form.owner_id || ''}
                      onChange={(e) => setForm({ ...form, owner_id: e.target.value })}
                      className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                    >
                      <option value="">Selecione um proprietário</option>
                      {owners.map((o) => (
                        <option key={o.id} value={o.id}>{o.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {activeTab === 'localizacao' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-neutral-300 mb-2">País</label>
                      <input
                        type="text"
                        value={form.country || ''}
                        onChange={(e) => setForm({ ...form, country: e.target.value })}
                        placeholder="Brasil"
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                      />
                    </div>
                    <div>
                      <label className="block text-sm text-neutral-300 mb-2">Estado</label>
                      <select
                        value={form.state || ''}
                        onChange={(e) => setForm({ ...form, state: e.target.value })}
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-nex-600"
                      >
                        <option value="">Selecione...</option>
                        {STATES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="text"
                      value={form.city || ''}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Cidade"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="text"
                      value={form.neighborhood || ''}
                      onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                      placeholder="Bairro"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <input
                    type="text"
                    value={form.street || ''}
                    onChange={(e) => setForm({ ...form, street: e.target.value })}
                    placeholder="Rua"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                  />
                  <div className="grid grid-cols-3 gap-4">
                    <input
                      type="text"
                      value={form.number || ''}
                      onChange={(e) => setForm({ ...form, number: e.target.value })}
                      placeholder="Número"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="text"
                      value={form.complement || ''}
                      onChange={(e) => setForm({ ...form, complement: e.target.value })}
                      placeholder="Complemento"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="text"
                      value={form.zip || ''}
                      onChange={(e) => setForm({ ...form, zip: e.target.value })}
                      placeholder="CEP"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <input
                    type="text"
                    value={form.reference || ''}
                    onChange={(e) => setForm({ ...form, reference: e.target.value })}
                    placeholder="Referência"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                  />
                </div>
              )}

              {activeTab === 'caracteristicas' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      value={form.private_area || ''}
                      onChange={(e) => setForm({ ...form, private_area: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Área privada (m²)"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.total_area || ''}
                      onChange={(e) => setForm({ ...form, total_area: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Área total (m²)"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-4">
                    <input
                      type="number"
                      value={form.bedrooms || ''}
                      onChange={(e) => setForm({ ...form, bedrooms: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="Quartos"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.suites || ''}
                      onChange={(e) => setForm({ ...form, suites: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="Suítes"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.bathrooms || ''}
                      onChange={(e) => setForm({ ...form, bathrooms: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="Banheiros"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.garages || ''}
                      onChange={(e) => setForm({ ...form, garages: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="Garagens"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      value={form.floor || ''}
                      onChange={(e) => setForm({ ...form, floor: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="Andar"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.elevators || ''}
                      onChange={(e) => setForm({ ...form, elevators: e.target.value ? parseInt(e.target.value) : undefined })}
                      placeholder="Elevadores"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.half_bath || false}
                        onChange={(e) => setForm({ ...form, half_bath: e.target.checked })}
                        className="w-4 h-4 rounded bg-neutral-800 border-neutral-700"
                      />
                      <span className="text-neutral-300">Meia-água</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.furnished || false}
                        onChange={(e) => setForm({ ...form, furnished: e.target.checked })}
                        className="w-4 h-4 rounded bg-neutral-800 border-neutral-700"
                      />
                      <span className="text-neutral-300">Mobiliado</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.decorated || false}
                        onChange={(e) => setForm({ ...form, decorated: e.target.checked })}
                        className="w-4 h-4 rounded bg-neutral-800 border-neutral-700"
                      />
                      <span className="text-neutral-300">Decorado</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={form.sea_view || false}
                        onChange={(e) => setForm({ ...form, sea_view: e.target.checked })}
                        className="w-4 h-4 rounded bg-neutral-800 border-neutral-700"
                      />
                      <span className="text-neutral-300">Vista para o mar</span>
                    </label>
                  </div>
                  <div>
                    <label className="block text-sm text-neutral-300 mb-2">Amenidades</label>
                    <div className="flex flex-wrap gap-2">
                      {AMENITIES.map((amenity) => (
                        <button
                          key={amenity}
                          onClick={() => {
                            const current = form.amenities || [];
                            setForm({
                              ...form,
                              amenities: current.includes(amenity)
                                ? current.filter((a) => a !== amenity)
                                : [...current, amenity],
                            });
                          }}
                          className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                            (form.amenities || []).includes(amenity)
                              ? 'bg-nex-600 text-white'
                              : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
                          }`}
                        >
                          {amenity}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'valores' && (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      value={form.sale_price || ''}
                      onChange={(e) => setForm({ ...form, sale_price: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Preço de venda"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.rent_price || ''}
                      onChange={(e) => setForm({ ...form, rent_price: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Preço de aluguel"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      value={form.condo_fee || ''}
                      onChange={(e) => setForm({ ...form, condo_fee: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Taxa de condomínio"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.iptu || ''}
                      onChange={(e) => setForm({ ...form, iptu: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="IPTU"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      type="number"
                      value={form.taxes || ''}
                      onChange={(e) => setForm({ ...form, taxes: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Impostos"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                    <input
                      type="number"
                      value={form.min_accepted || ''}
                      onChange={(e) => setForm({ ...form, min_accepted: e.target.value ? parseFloat(e.target.value) : undefined })}
                      placeholder="Valor mínimo aceito"
                      className="bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                    />
                  </div>
                  <input
                    type="number"
                    value={form.commission || ''}
                    onChange={(e) => setForm({ ...form, commission: e.target.value ? parseFloat(e.target.value) : undefined })}
                    placeholder="Comissão"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                  />
                </div>
              )}

              {activeTab === 'permuta' && (
                <div className="space-y-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.accepts_exchange || false}
                      onChange={(e) => setForm({ ...form, accepts_exchange: e.target.checked })}
                      className="w-4 h-4 rounded bg-neutral-800 border-neutral-700"
                    />
                    <span className="text-neutral-300">Aceita permuta</span>
                  </label>
                  {form.accepts_exchange && (
                    <>
                      <input
                        type="number"
                        value={form.exchange_percent || ''}
                        onChange={(e) => setForm({ ...form, exchange_percent: e.target.value ? parseFloat(e.target.value) : undefined })}
                        placeholder="Percentual de permuta"
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600"
                      />
                      <textarea
                        value={form.exchange_seeking || ''}
                        onChange={(e) => setForm({ ...form, exchange_seeking: e.target.value })}
                        placeholder="O que procura em permuta"
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-24"
                      />
                      <textarea
                        value={form.exchange_not_accepted || ''}
                        onChange={(e) => setForm({ ...form, exchange_not_accepted: e.target.value })}
                        placeholder="Não aceita em permuta"
                        className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-24"
                      />
                    </>
                  )}
                </div>
              )}

              {activeTab === 'descricao' && (
                <div className="space-y-4">
                  <textarea
                    value={form.description || ''}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Descrição completa"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-24"
                  />
                  <textarea
                    value={form.highlights || ''}
                    onChange={(e) => setForm({ ...form, highlights: e.target.value })}
                    placeholder="Destaques principais"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-20"
                  />
                  <textarea
                    value={form.internal_notes || ''}
                    onChange={(e) => setForm({ ...form, internal_notes: e.target.value })}
                    placeholder="Notas internas"
                    className="w-full bg-neutral-800 border border-neutral-700 rounded-lg px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-nex-600 min-h-20"
                  />
                  <div>
                    <label className="block text-sm text-neutral-300 mb-2">Documentação</label>
                    <div className="space-y-2">
                      {['Matrícula', 'Escritura', 'Habite-se', 'Financiável', 'FGTS', 'Quitado', 'Alienado'].map((doc) => (
                        <label key={doc} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={(form.documentation?.[doc.toLowerCase()] || false)}
                            onChange={(e) => setForm({
                              ...form,
                              documentation: {
                                ...(form.documentation || {}),
                                [doc.toLowerCase()]: e.target.checked,
                              },
                            })}
                            className="w-4 h-4 rounded bg-neutral-800 border-neutral-700"
                          />
                          <span className="text-neutral-300">{doc}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </div>
              )}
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
