import { useState, useMemo } from 'react';
import { Users, Plus, Search, Edit2, Trash2, X } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import { BRL, label, FUNIL, PROFILES } from '../lib/constants';
import type { Client } from '../lib/types';

export default function Clients() {
  const { clients, properties, addClient, updateClient, deleteClient } = useData();
  const [search, setSearch] = useState('');
  const [funilFilter, setFunilFilter] = useState<string>('todos');
  const [showForm, setShowForm] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [formData, setFormData] = useState<Partial<Client>>({});
  const [hoveredCard, setHoveredCard] = useState<string | null>(null);

  const filteredClients = useMemo(() => {
    return clients.filter(c => {
      const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.phone?.includes(search) || c.email?.toLowerCase().includes(search.toLowerCase());
      const matchFunil = funilFilter === 'todos' || c.funil === funilFilter;
      return matchSearch && matchFunil;
    });
  }, [clients, search, funilFilter]);

  const compatibleProperties = useMemo(() => {
    if (!selectedClient) return [];
    return properties.filter(p => {
      if (selectedClient.budget_max && p.sale_price && p.sale_price > selectedClient.budget_max) return false;
      if (selectedClient.budget_min && p.sale_price && p.sale_price < selectedClient.budget_min) return false;
      if (selectedClient.desired_city && p.city !== selectedClient.desired_city) return false;
      if (selectedClient.property_type && p.property_type !== selectedClient.property_type) return false;
      if (selectedClient.bedrooms && p.bedrooms && p.bedrooms < selectedClient.bedrooms) return false;
      if (selectedClient.sea_view && !p.sea_view) return false;
      return true;
    });
  }, [selectedClient, properties]);

  const openForm = (client?: Client) => {
    if (client) {
      setFormData(client);
      setSelectedClient(client);
    } else {
      setFormData({ funil: 'frio' });
      setSelectedClient(null);
    }
    setShowForm(true);
    setShowDetails(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (selectedClient) {
        await updateClient(selectedClient.id, formData);
      } else {
        await addClient(formData);
      }
      setShowForm(false);
      setFormData({});
    } catch (error) {
      console.error('Error saving client:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Tem certeza que deseja deletar este cliente?')) {
      try {
        await deleteClient(id);
      } catch (error) {
        console.error('Error deleting client:', error);
      }
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="border-b border-slate-800 p-6 bg-slate-900/50">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-nex-500/10 rounded-lg">
              <Users className="w-6 h-6 text-nex-400" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Clientes</h1>
              <p className="text-xs text-slate-400 mt-1">{clients.length} clientes</p>
            </div>
          </div>
          <button onClick={() => openForm()} className="btn-primary gap-2">
            <Plus className="w-4 h-4" />
            Novo Cliente
          </button>
        </div>

        {/* Search and Filters */}
        <div className="space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Buscar por nome, telefone ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input pl-10"
            />
          </div>
          <div className="flex gap-2">
            {[
              { value: 'todos', label: 'Todos' },
              ...FUNIL.map(f => ({ value: f.value, label: f.label }))
            ].map(chip => (
              <button
                key={chip.value}
                onClick={() => setFunilFilter(chip.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  funilFilter === chip.value
                    ? chip.value === 'todos'
                      ? 'bg-slate-700 text-white'
                      : FUNIL.find(f => f.value === chip.value)?.cls || ''
                    : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Client Grid */}
      <div className="flex-1 overflow-auto">
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredClients.length === 0 ? (
            <div className="col-span-full flex items-center justify-center py-12">
              <p className="text-slate-400">Nenhum cliente encontrado</p>
            </div>
          ) : (
            filteredClients.map(client => (
              <div
                key={client.id}
                onMouseEnter={() => setHoveredCard(client.id)}
                onMouseLeave={() => setHoveredCard(null)}
                onClick={() => {
                  setSelectedClient(client);
                  setShowDetails(true);
                }}
                className="card cursor-pointer group hover:border-slate-700 transition-all relative"
              >
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-white text-sm">{client.name}</h3>
                      <div className="mt-2">
                        <span className={`badge ${
                          FUNIL.find(f => f.value === client.funil)?.cls || ''
                        }`}>
                          {label(FUNIL, client.funil)}
                        </span>
                      </div>
                    </div>
                    {hoveredCard === client.id && (
                      <div className="flex gap-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openForm(client);
                          }}
                          className="p-1.5 bg-slate-700/50 hover:bg-slate-600 rounded transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5 text-slate-300" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(client.id);
                          }}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500/20 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-400" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Contact Info */}
                  <div className="space-y-1.5 text-xs text-slate-400">
                    {client.phone && (
                      <p><span className="text-slate-500">Tel:</span> {client.phone}</p>
                    )}
                    {client.email && (
                      <p><span className="text-slate-500">Email:</span> {client.email}</p>
                    )}
                    {client.city && (
                      <p><span className="text-slate-500">Cidade:</span> {client.city}</p>
                    )}
                  </div>

                  {/* Budget */}
                  {client.budget_max && (
                    <div className="pt-2 border-t border-slate-800">
                      <p className="text-xs text-slate-400">
                        <span className="text-slate-500">Budget:</span> até {BRL(client.budget_max)}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Details Modal */}
      {showDetails && selectedClient && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">{selectedClient.name}</h2>
              <button onClick={() => setShowDetails(false)} className="p-1 hover:bg-slate-800 rounded">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Client Details */}
              <div>
                <h3 className="section-label">Informações Gerais</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Telefone</p>
                    <p className="text-white">{selectedClient.phone || '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">WhatsApp</p>
                    <p className="text-white">{selectedClient.whatsapp || '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Email</p>
                    <p className="text-white">{selectedClient.email || '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Cidade</p>
                    <p className="text-white">{selectedClient.city || '—'}</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Funil</p>
                    <p className={`badge mt-1 ${FUNIL.find(f => f.value === selectedClient.funil)?.cls || ''}`}>
                      {label(FUNIL, selectedClient.funil)}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Tipo de Perfil</p>
                    <p className="text-white">{label(PROFILES, selectedClient.profile_type) || '—'}</p>
                  </div>
                </div>
              </div>

              {/* Buy Profile */}
              {(selectedClient.budget_min || selectedClient.budget_max || selectedClient.desired_city) && (
                <div>
                  <h3 className="section-label">Perfil de Compra</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    {selectedClient.budget_min && (
                      <div>
                        <p className="text-slate-500">Budget Mínimo</p>
                        <p className="text-white">{BRL(selectedClient.budget_min)}</p>
                      </div>
                    )}
                    {selectedClient.budget_max && (
                      <div>
                        <p className="text-slate-500">Budget Máximo</p>
                        <p className="text-white">{BRL(selectedClient.budget_max)}</p>
                      </div>
                    )}
                    {selectedClient.desired_city && (
                      <div>
                        <p className="text-slate-500">Cidade Desejada</p>
                        <p className="text-white">{selectedClient.desired_city}</p>
                      </div>
                    )}
                    {selectedClient.desired_neighborhood && (
                      <div>
                        <p className="text-slate-500">Bairro Desejado</p>
                        <p className="text-white">{selectedClient.desired_neighborhood}</p>
                      </div>
                    )}
                    {selectedClient.property_type && (
                      <div>
                        <p className="text-slate-500">Tipo de Imóvel</p>
                        <p className="text-white capitalize">{selectedClient.property_type}</p>
                      </div>
                    )}
                    {selectedClient.bedrooms && (
                      <div>
                        <p className="text-slate-500">Quartos Mínimos</p>
                        <p className="text-white">{selectedClient.bedrooms}</p>
                      </div>
                    )}
                    {selectedClient.suites && (
                      <div>
                        <p className="text-slate-500">Suítes</p>
                        <p className="text-white">{selectedClient.suites}</p>
                      </div>
                    )}
                  </div>
                  {(selectedClient.garage || selectedClient.sea_view || selectedClient.accepts_reform) && (
                    <div className="mt-3 flex gap-2 flex-wrap">
                      {selectedClient.garage && <span className="badge bg-slate-700/50 text-slate-300">Garagem</span>}
                      {selectedClient.sea_view && <span className="badge bg-slate-700/50 text-slate-300">Vista Mar</span>}
                      {selectedClient.accepts_reform && <span className="badge bg-slate-700/50 text-slate-300">Aceita Reforma</span>}
                    </div>
                  )}
                </div>
              )}

              {/* Compatible Properties */}
              {compatibleProperties.length > 0 && (
                <div>
                  <h3 className="section-label">Imóveis Compatíveis</h3>
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {compatibleProperties.map(prop => (
                      <div key={prop.id} className="p-3 bg-slate-800/30 rounded-lg text-sm">
                        <p className="font-medium text-white">{prop.code} - {prop.street}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {prop.bedrooms}Q • {prop.bathrooms}B • {BRL(prop.sale_price)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedClient.notes && (
                <div>
                  <h3 className="section-label">Notas</h3>
                  <p className="text-sm text-slate-300 whitespace-pre-wrap">{selectedClient.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <button
                  onClick={() => {
                    setShowDetails(false);
                    openForm(selectedClient);
                  }}
                  className="btn-primary flex-1"
                >
                  <Edit2 className="w-4 h-4" />
                  Editar
                </button>
                <button
                  onClick={() => {
                    setShowDetails(false);
                    handleDelete(selectedClient.id);
                  }}
                  className="btn-danger flex-1"
                >
                  <Trash2 className="w-4 h-4" />
                  Deletar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-slate-900 border-b border-slate-800 p-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                {selectedClient ? 'Editar Cliente' : 'Novo Cliente'}
              </h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-800 rounded">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h3 className="section-label">Informações Básicas</h3>
                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Nome completo"
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="input"
                    required
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Telefone"
                      value={formData.phone || ''}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="input"
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp"
                      value={formData.whatsapp || ''}
                      onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                      className="input"
                    />
                  </div>
                  <input
                    type="email"
                    placeholder="Email"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="input"
                  />
                  <input
                    type="text"
                    placeholder="Cidade"
                    value={formData.city || ''}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className="input"
                  />
                </div>
              </div>

              {/* Buy Profile */}
              <div>
                <h3 className="section-label">Perfil de Compra</h3>
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      placeholder="Budget Mínimo"
                      value={formData.budget_min || ''}
                      onChange={(e) => setFormData({ ...formData, budget_min: e.target.value ? Number(e.target.value) : undefined })}
                      className="input"
                    />
                    <input
                      type="number"
                      placeholder="Budget Máximo"
                      value={formData.budget_max || ''}
                      onChange={(e) => setFormData({ ...formData, budget_max: e.target.value ? Number(e.target.value) : undefined })}
                      className="input"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Cidade Desejada"
                      value={formData.desired_city || ''}
                      onChange={(e) => setFormData({ ...formData, desired_city: e.target.value })}
                      className="input"
                    />
                    <input
                      type="text"
                      placeholder="Bairro Desejado"
                      value={formData.desired_neighborhood || ''}
                      onChange={(e) => setFormData({ ...formData, desired_neighborhood: e.target.value })}
                      className="input"
                    />
                  </div>
                  <select
                    value={formData.property_type || ''}
                    onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}
                    className="input"
                  >
                    <option value="">Tipo de Imóvel</option>
                    <option value="apartamento">Apartamento</option>
                    <option value="casa">Casa</option>
                    <option value="terreno">Terreno</option>
                    <option value="sala_comercial">Sala Comercial</option>
                    <option value="loja">Loja</option>
                    <option value="cobertura">Cobertura</option>
                  </select>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      placeholder="Quartos Mínimos"
                      value={formData.bedrooms || ''}
                      onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value ? Number(e.target.value) : undefined })}
                      className="input"
                    />
                    <input
                      type="number"
                      placeholder="Suítes"
                      value={formData.suites || ''}
                      onChange={(e) => setFormData({ ...formData, suites: e.target.value ? Number(e.target.value) : undefined })}
                      className="input"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.garage || false}
                        onChange={(e) => setFormData({ ...formData, garage: e.target.checked })}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800"
                      />
                      <span className="text-sm text-slate-300">Garagem</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.sea_view || false}
                        onChange={(e) => setFormData({ ...formData, sea_view: e.target.checked })}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800"
                      />
                      <span className="text-sm text-slate-300">Vista Mar</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.accepts_reform || false}
                        onChange={(e) => setFormData({ ...formData, accepts_reform: e.target.checked })}
                        className="w-4 h-4 rounded border-slate-600 bg-slate-800"
                      />
                      <span className="text-sm text-slate-300">Aceita Reforma</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Funil */}
              <div>
                <h3 className="section-label">Funil</h3>
                <div className="flex gap-2">
                  {FUNIL.map(f => (
                    <button
                      key={f.value}
                      type="button"
                      onClick={() => setFormData({ ...formData, funil: f.value })}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        formData.funil === f.value
                          ? f.cls
                          : 'bg-slate-800/50 text-slate-400 hover:bg-slate-800'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Profile Type */}
              <div>
                <h3 className="section-label">Tipo de Perfil</h3>
                <select
                  value={formData.profile_type || ''}
                  onChange={(e) => setFormData({ ...formData, profile_type: e.target.value as any })}
                  className="input"
                >
                  <option value="">Selecionar tipo...</option>
                  {PROFILES.map(p => (
                    <option key={p.value} value={p.value}>{p.label}</option>
                  ))}
                </select>
              </div>

              {/* Notes */}
              <div>
                <h3 className="section-label">Notas</h3>
                <textarea
                  placeholder="Observações adicionais..."
                  value={formData.notes || ''}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="input resize-none h-24"
                />
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t border-slate-800">
                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost flex-1">
                  Cancelar
                </button>
                <button type="submit" className="btn-primary flex-1">
                  {selectedClient ? 'Salvar Alterações' : 'Criar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
