/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit, 
  CheckSquare, 
  Search, 
  Filter, 
  ShieldAlert, 
  Sparkles, 
  BookOpen, 
  Calendar, 
  User, 
  Check, 
  AlertTriangle, 
  Clock, 
  Grid,
  Info
} from 'lucide-react';
import { Manejo, Canteiro, Funcionario, TipoManejo } from '../types';

interface ManejosSectionProps {
  manejos: Manejo[];
  canteiros: Canteiro[];
  funcionarios: Funcionario[];
  onAddManejo: (manejo: Omit<Manejo, 'id' | 'createdAt'> | Omit<Manejo, 'id' | 'createdAt'>[]) => void;
  onUpdateManejo: (manejo: Manejo) => void;
  onDeleteManejo: (id: string) => void;
}

export default function ManejosSection({
  manejos,
  canteiros,
  funcionarios,
  onAddManejo,
  onUpdateManejo,
  onDeleteManejo,
}: ManejosSectionProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingManejo, setEditingManejo] = useState<Manejo | null>(null);
  const [deletingManejoId, setDeletingManejoId] = useState<string | null>(null);

  // Filtros principais da tela
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'TODOS' | 'AGENDADOS' | 'HOJE_AMANHA' | 'ATRASADOS'>('TODOS');

  // Form Fields
  const [selectedCanteiroIds, setSelectedCanteiroIds] = useState<string[]>([]);
  // Usado apenas na edição (um único canteiro de cada vez)
  const [singleCanteiroId, setSingleCanteiroId] = useState('');
  
  const [data, setData] = useState(new Date().toISOString().split('T')[0]);
  const [tipo, setTipo] = useState<TipoManejo>('Inseticida');
  const [produto, setProduto] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [responsavelId, setResponsavelId] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [proximaAplicacao, setProximaAplicacao] = useState('');

  // Estados de busca interna para seleção de canteiros no formulário de criação
  const [innerCanteiroSearch, setInnerCanteiroSearch] = useState('');
  const [innerCanteiroSector, setInnerCanteiroSector] = useState<'TODOS' | 'Setor 1' | 'Setor 2' | 'Setor 3' | 'Setor 4'>('TODOS');

  // Estilo visual por Tipo de Manejo
  const getTipoEstilo = (t: TipoManejo) => {
    switch (t) {
      case 'Inseticida':
        return {
          bg: 'bg-rose-955/20 border-rose-900/30',
          text: 'text-rose-300',
          dot: 'bg-rose-500',
          borderColor: 'border-rose-800/40 hover:border-rose-700/60',
          badge: 'bg-rose-955/35 text-rose-300 border-rose-900/50 shadow-sm'
        };
      case 'Fungicida':
        return {
          bg: 'bg-amber-955/20 border-amber-900/30',
          text: 'text-amber-300',
          dot: 'bg-amber-500',
          borderColor: 'border-amber-800/40 hover:border-amber-700/60',
          badge: 'bg-amber-955/35 text-amber-300 border-amber-900/50 shadow-sm'
        };
      case 'Herbicida':
        return {
          bg: 'bg-orange-955/20 border-orange-900/30',
          text: 'text-orange-300',
          dot: 'bg-orange-600',
          borderColor: 'border-orange-800/40 hover:border-orange-700/60',
          badge: 'bg-orange-955/35 text-orange-355 border-orange-900/50 shadow-sm'
        };
      case 'Adubo':
        return {
          bg: 'bg-cyan-955/20 border-cyan-900/30',
          text: 'text-cyan-300',
          dot: 'bg-cyan-500',
          borderColor: 'border-cyan-800/40 hover:border-cyan-700/60',
          badge: 'bg-cyan-955/35 text-cyan-300 border-cyan-900/50 shadow-sm'
        };
    }
  };

  const handleEditClick = (man: Manejo) => {
    setEditingManejo(man);
    setSingleCanteiroId(man.canteiroId);
    setSelectedCanteiroIds([man.canteiroId]);
    setData(man.data);
    setTipo(man.tipo);
    setProduto(man.produto);
    setDosagem(man.dosagem);
    setResponsavelId(man.responsavelId);
    setObservacoes(man.observacoes || '');
    setProximaAplicacao(man.proximaAplicacao || '');
    setIsFormOpen(true);
  };

  const handleOpenNewForm = () => {
    setEditingManejo(null);
    setSelectedCanteiroIds([]);
    setSingleCanteiroId('');
    setData(new Date().toISOString().split('T')[0]);
    setTipo('Inseticida');
    setProduto('');
    setDosagem('');
    setResponsavelId(funcionarios[0]?.id || '');
    setObservacoes('');
    setProximaAplicacao('');
    
    // Filtros internos limpos
    setInnerCanteiroSearch('');
    setInnerCanteiroSector('TODOS');
    
    setIsFormOpen(true);
  };

  // Define data futura com atalhos (+7 dias, +15 dias, +30 dias)
  const setProximaAplicacaoRelativa = (dias: number) => {
    const dataBase = data ? new Date(data + 'T12:00:00') : new Date();
    dataBase.setDate(dataBase.getDate() + dias);
    setProximaAplicacao(dataBase.toISOString().split('T')[0]);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    if (!produto.trim() || !dosagem.trim()) {
      alert('Favor preencher o produto e a dosagem do manejo.');
      return;
    }

    if (editingManejo) {
      if (!singleCanteiroId) {
        alert('Favor selecionar o canteiro para o qual este registro se aplica.');
        return;
      }
      const canteiroInfo = canteiros.find(c => c.id === singleCanteiroId);
      const responsavelInfo = funcionarios.find(f => f.id === responsavelId);

      onUpdateManejo({
        ...editingManejo,
        canteiroId: singleCanteiroId,
        canteiroNome: canteiroInfo ? canteiroInfo.nome : 'Canteiro não identificado',
        data,
        tipo,
        produto,
        dosagem,
        responsavelId,
        responsavelNome: responsavelInfo ? responsavelInfo.nome : 'Não informado',
        observacoes: observacoes || undefined,
        proximaAplicacao: proximaAplicacao || undefined,
      });
    } else {
      if (selectedCanteiroIds.length === 0) {
        alert('Favor selecionar ao menos um canteiro para aplicar o manejo climático/ecológico.');
        return;
      }
      
      const responsavelInfo = funcionarios.find(f => f.id === responsavelId);
      
      // Cria registros individuais para cada canteiro selecionado
      const payloads = selectedCanteiroIds.map(cId => {
        const canteiroInfo = canteiros.find(c => c.id === cId);
        return {
          canteiroId: cId,
          canteiroNome: canteiroInfo ? canteiroInfo.nome : 'Canteiro não identificado',
          data,
          tipo,
          produto,
          dosagem,
          responsavelId,
          responsavelNome: responsavelInfo ? responsavelInfo.nome : 'Não informado',
          observacoes: observacoes || undefined,
          proximaAplicacao: proximaAplicacao || undefined,
        };
      });

      onAddManejo(payloads);
    }

    setIsFormOpen(false);
    setEditingManejo(null);
  };

  // Alterna seleção de um único canteiro na lista de criação
  const toggleCanteiroSelection = (id: string) => {
    setSelectedCanteiroIds(prev => 
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Canteiros qualificados pelos filtros internos do form de criação
  const filteredCanteirosForm = canteiros.filter(c => {
    const matchesSector = innerCanteiroSector === 'TODOS' || (c.setor || 'Setor 1') === innerCanteiroSector;
    const matchesSearch = c.nome.toLowerCase().includes(innerCanteiroSearch.toLowerCase()) || 
                          (c.cultura || '').toLowerCase().includes(innerCanteiroSearch.toLowerCase());
    return matchesSector && matchesSearch;
  });

  // Ações de seleção em lote dentro do formulário de criação
  const handleSelectAllCanteirosForm = () => {
    const filteredIds = filteredCanteirosForm.map(c => c.id);
    setSelectedCanteiroIds(prev => {
      const union = Array.from(new Set([...prev, ...filteredIds]));
      return union;
    });
  };

  const handleClearAllCanteirosForm = () => {
    const filteredIds = filteredCanteirosForm.map(c => c.id);
    setSelectedCanteiroIds(prev => prev.filter(id => !filteredIds.includes(id)));
  };

  // Helper para verificar status da próxima aplicação
  const getProximaInfo = (dataLimiteStr?: string) => {
    if (!dataLimiteStr) return null;
    
    const hoje = new Date();
    hoje.setHours(0,0,0,0);
    const limite = new Date(dataLimiteStr + 'T12:00:00');
    limite.setHours(0,0,0,0);

    const diffMs = limite.getTime() - hoje.getTime();
    const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDias < 0) {
      return { 
        texto: `Atrasado há ${Math.abs(diffDias)} ${Math.abs(diffDias) === 1 ? 'dia' : 'dias'}!`, 
        cor: 'text-rose-450 border-rose-900/40 bg-rose-955/20',
        badge: 'bg-rose-500 text-white',
        atrasado: true 
      };
    } else if (diffDias === 0) {
      return { 
        texto: 'Aplica-se HOJE!', 
        cor: 'text-amber-400 border-amber-900/40 bg-amber-955/20 animate-pulse', 
        badge: 'bg-amber-500 text-neutral-950',
        atrasado: false 
      };
    } else if (diffDias === 1) {
      return { 
        texto: 'Amanhã', 
        cor: 'text-yellow-300 border-yellow-905/40 bg-yellow-955/20', 
        badge: 'bg-yellow-400 text-neutral-950',
        atrasado: false 
      };
    } else {
      return { 
        texto: `Daqui a ${diffDias} dias`, 
        cor: 'text-emerald-400 border-emerald-900/30 bg-emerald-955/20', 
        badge: 'bg-emerald-600 text-white',
        atrasado: false 
      };
    }
  };

  // Filtragem e busca dos manejos no painel principal
  const filteredManejos = manejos.filter((man) => {
    // 1. Filtro de Tipo (Adubo, Inseticida...)
    const matchesTipo = selectedTypeFilter === 'TODOS' || man.tipo === selectedTypeFilter;
    
    // 2. Filtro de Texto
    const term = searchTerm.toLowerCase();
    const canteiroNomeStr = (man.canteiroNome || '').toLowerCase();
    const produtoStr = (man.produto || '').toLowerCase();
    const respNameStr = (man.responsavelNome || '').toLowerCase();
    const matchesSearch = canteiroNomeStr.includes(term) || produtoStr.includes(term) || respNameStr.includes(term);

    // 3. Filtro de Status da Próxima Aplicação
    let matchesStatus = true;
    if (statusFilter !== 'TODOS') {
      if (!man.proximaAplicacao) {
        matchesStatus = false;
      } else {
        const info = getProximaInfo(man.proximaAplicacao);
        if (statusFilter === 'ATRASADOS') {
          matchesStatus = info ? info.atrasado : false;
        } else if (statusFilter === 'HOJE_AMANHA') {
          if (man.proximaAplicacao) {
            const hojeStr = new Date().toISOString().split('T')[0];
            const amanha = new Date();
            amanha.setDate(amanha.getDate() + 1);
            const amanhaStr = amanha.toISOString().split('T')[0];
            matchesStatus = man.proximaAplicacao === hojeStr || man.proximaAplicacao === amanhaStr;
          } else {
            matchesStatus = false;
          }
        } else if (statusFilter === 'AGENDADOS') {
          matchesStatus = !!man.proximaAplicacao;
        }
      }
    }

    return matchesTipo && matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 text-neutral-100">
      
      {/* Botão Superior Integrado e Título */}
      <div className="flex justify-between items-center bg-neutral-900 p-5 sm:p-6 rounded-3xl border border-neutral-800 shadow-sm flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-emerald-450" />
            Manejos, Insumos e Aplicações
          </h2>
          <p className="text-neutral-400 text-xs mt-0.5">Informe os manejos na horta, selecione canteiros, agende próximas lavagens/fertilizações e defina aplicadores</p>
        </div>
        <button
          onClick={handleOpenNewForm}
          id="btn-novomanejo"
          className="bg-emerald-650 hover:bg-emerald-550 text-white text-sm font-semibold px-5 py-3 rounded-2xl flex items-center gap-2 shadow-md shadow-emerald-600/10 active:scale-95 transition-all duration-150 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Nova Aplicação em Lote</span>
        </button>
      </div>

      {/* Cartões Estatísticos de Manejo de Campo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-neutral-900/60 p-4 rounded-2xl border border-neutral-850">
          <span className="block text-[10px] text-rose-400 uppercase font-black">🦟 Inseticidas</span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 block">
            {manejos.filter(m => m.tipo === 'Inseticida').length} <span className="text-xs text-neutral-510 font-normal">registros</span>
          </span>
        </div>
        <div className="bg-neutral-900/60 p-4 rounded-2xl border border-neutral-850">
          <span className="block text-[10px] text-amber-400 uppercase font-black">🍄 Fungicidas</span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 block">
            {manejos.filter(m => m.tipo === 'Fungicida').length} <span className="text-xs text-neutral-510 font-normal">registros</span>
          </span>
        </div>
        <div className="bg-neutral-900/60 p-4 rounded-2xl border border-neutral-850">
          <span className="block text-[10px] text-orange-400 uppercase font-black">🌱 Herbicidas</span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 block">
            {manejos.filter(m => m.tipo === 'Herbicida').length} <span className="text-xs text-neutral-510 font-normal">registros</span>
          </span>
        </div>
        <div className="bg-neutral-900/60 p-4 rounded-2xl border border-neutral-850">
          <span className="block text-[10px] text-cyan-400 uppercase font-black">🧪 Adubações</span>
          <span className="text-xl font-bold font-mono text-white mt-0.5 block">
            {manejos.filter(m => m.tipo === 'Adubo').length} <span className="text-xs text-neutral-510 font-normal">registros</span>
          </span>
        </div>
      </div>

      {/* Caixa Avançada de Filtros */}
      <div className="bg-neutral-900 p-5 rounded-3xl border border-neutral-800 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-neutral-450 uppercase tracking-wider flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-emerald-450" />
            Filtros do Histórico de Campo
          </span>
          {manejos.some(m => m.proximaAplicacao) && (
            <span className="text-[10px] text-amber-400 font-extrabold bg-amber-950/20 px-2 py-0.5 rounded-md border border-amber-900/30 flex items-center gap-1">
              <Clock className="w-3 h-3 animate-spin-slow" />
              Aplicações Pendentes Cadastradas
            </span>
          )}
        </div>
        
        <div className="space-y-3">
          {/* Busca por texto */}
          <div className="relative">
            <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Pesquisar por produto, canteiro ou encarregado..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:border-emerald-500 outline-none transition"
              id="manejo-search"
            />
          </div>

          <div className="flex flex-col lg:flex-row gap-3 pt-1">
            {/* Filtro de Tipo */}
            <div className="flex-1 space-y-1.5">
              <label className="block text-[10px] text-neutral-510 uppercase font-black tracking-wide">Insumo Utilizado</label>
              <div className="flex flex-wrap gap-1.5">
                {['TODOS', 'Inseticida', 'Fungicida', 'Herbicida', 'Adubo'].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSelectedTypeFilter(opt)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border uppercase tracking-wider cursor-pointer ${
                      selectedTypeFilter === opt
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-neutral-955 text-neutral-450 border-neutral-800 hover:bg-neutral-800 hover:text-white'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            {/* Filtro de Status da Próxima Aplicação */}
            <div className="flex-1 space-y-1.5">
              <label className="block text-[10px] text-neutral-510 uppercase font-black tracking-wide">Próximas Aplicações</label>
              <div className="flex flex-wrap gap-1.5">
                {(['TODOS', 'AGENDADOS', 'HOJE_AMANHA', 'ATRASADOS'] as const).map((opt) => {
                  const labelMap = {
                    TODOS: 'Qualquer Data',
                    AGENDADOS: '📅 Agendados (Todos)',
                    HOJE_AMANHA: '🔥 Hoje / Amanhã',
                    ATRASADOS: '🚨 Críticos / Atrasados'
                  };
                  return (
                    <button
                      key={opt}
                      onClick={() => setStatusFilter(opt)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all border cursor-pointer ${
                        statusFilter === opt
                          ? 'bg-amber-600 text-neutral-950 border-amber-600 font-bold shadow-sm shadow-amber-600/10'
                          : 'bg-neutral-955 text-neutral-450 border-neutral-800 hover:bg-neutral-800 hover:text-white'
                      }`}
                    >
                      {labelMap[opt]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Form Dialog Overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]">
            
            {/* Form Header */}
            <div className="p-5 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
              <div>
                <h3 className="font-extrabold text-white text-base">
                  {editingManejo ? 'Editar Registro de Manejo' : 'Registrar Aplicação em Lote'}
                </h3>
                <p className="text-neutral-500 text-[10px] mt-0.5">
                  {editingManejo 
                    ? `Modificando registro correspondente` 
                    : `Preencha uma única vez e dispare para os canteiros marcados`}
                </p>
              </div>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-neutral-350 hover:text-white font-semibold px-3 py-1.5 rounded-xl bg-neutral-850 hover:bg-neutral-800 text-xs transition border border-neutral-750 focus:outline-none cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            {canteiros.length === 0 ? (
              <div className="p-8 text-center text-neutral-100">
                <div className="p-3 bg-neutral-950 text-rose-500 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 border border-neutral-800">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <h4 className="font-bold text-white mb-1">Canteiros necessários</h4>
                <p className="text-neutral-455 text-sm mb-4 leading-relaxed">
                  Você precisa cadastrar pelo menos um canteiro para poder registrar ou associar um manejo.
                </p>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="bg-emerald-600 hover:bg-emerald-500 font-semibold text-white px-5 py-2.5 rounded-xl text-xs focus:outline-none"
                >
                  Ir para Canteiros e Cadastrar
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
                
                {/* 1. SELEÇÃO DE CANTEIROS (MULTI-SELECTION / SINGLE-SELECTION) */}
                <div>
                  <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-2">
                    {editingManejo ? 'Canteiro Aplicado *' : '1. Selecionar Canteiros para Aplicação *'}
                  </label>

                  {editingManejo ? (
                    /* Dropdown simples para edição de registro existente */
                    <select
                      value={singleCanteiroId}
                      required
                      onChange={(e) => setSingleCanteiroId(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 outline-none"
                    >
                      <option value="" className="text-neutral-510 font-bold bg-neutral-900">Selecione o Canteiro...</option>
                      {canteiros.map((c) => (
                        <option key={c.id} value={c.id} className="bg-neutral-900 text-white">
                          [{c.setor || 'Setor 1'}] {c.nome} ({c.cultura || 'Sem cultura'})
                        </option>
                      ))}
                    </select>
                  ) : (
                    /* Painel Completo de seleção em lote solicitado pelo produtor */
                    <div className="bg-neutral-950 rounded-2xl border border-neutral-850 p-4 space-y-3">
                      
                      {/* Filtros embutidos rápidos */}
                      <div className="flex flex-col sm:flex-row gap-2">
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            placeholder="Buscar canteiro ou hortaliça..."
                            value={innerCanteiroSearch}
                            onChange={(e) => setInnerCanteiroSearch(e.target.value)}
                            className="w-full bg-neutral-900 border border-neutral-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-neutral-520 outline-none focus:border-emerald-550"
                          />
                        </div>

                        {/* Abas e Filtros de Setor rápidos */}
                        <div className="flex gap-1 overflow-x-auto pb-0.5">
                          {(['TODOS', 'Setor 1', 'Setor 2', 'Setor 3', 'Setor 4'] as const).map(sec => (
                            <button
                              key={sec}
                              type="button"
                              onClick={() => setInnerCanteiroSector(sec)}
                              className={`px-2 py-1.5 rounded-lg text-[10px] font-bold uppercase transition flex items-center shrink-0 ${
                                innerCanteiroSector === sec
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-neutral-900 text-neutral-400 border border-neutral-800 hover:text-white'
                              }`}
                            >
                              {sec}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Botões Lote Rápido */}
                      <div className="flex justify-between items-center text-[11px] text-neutral-400 border-b border-neutral-900 pb-2">
                        <span>Listados: <strong>{filteredCanteirosForm.length}</strong> canteiros</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={handleSelectAllCanteirosForm}
                            className="text-emerald-400 hover:text-emerald-300 font-bold transition-all cursor-pointer"
                          >
                            ✓ Selecionar Todos Listados
                          </button>
                          <span className="text-neutral-700">|</span>
                          <button
                            type="button"
                            onClick={handleClearAllCanteirosForm}
                            className="text-rose-450 hover:text-rose-400 font-bold transition-all cursor-pointer"
                          >
                            𐄂 Limpar Listados
                          </button>
                        </div>
                      </div>

                      {/* Lista scrolável com checkbox estilo Grid moderno */}
                      <div className="max-h-40 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pr-1 scrollbar-styled">
                        {filteredCanteirosForm.map((c) => {
                          const isSelected = selectedCanteiroIds.includes(c.id);
                          return (
                            <div
                              key={c.id}
                              onClick={() => toggleCanteiroSelection(c.id)}
                              className={`p-2.5 rounded-xl border transition cursor-pointer flex items-center justify-between select-none ${
                                isSelected
                                  ? 'bg-emerald-950/25 border-emerald-500/50 text-emerald-100'
                                  : 'bg-neutral-900 border-neutral-850/70 hover:border-neutral-800 text-neutral-350'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <span className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                                  isSelected ? 'bg-emerald-500 border-emerald-500 text-neutral-950 font-bold text-xs' : 'border-neutral-700'
                                }`}>
                                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                                </span>
                                <div className="truncate">
                                  <span className="font-extrabold block truncate leading-tight">{c.nome}</span>
                                  <span className="text-[10px] text-neutral-500 block">
                                    {c.cultura || 'Sem cultura'} • {c.area} m² ({c.setor || 'Setor 1'})
                                  </span>
                                </div>
                              </div>
                            </div>
                          );
                        })}
                        {filteredCanteirosForm.length === 0 && (
                          <div className="col-span-2 text-center text-neutral-510 py-6 italic text-[11px]">
                            Nenhum canteiro coincide com os filtros da horta
                          </div>
                        )}
                      </div>

                      {/* Resumo de Seleção */}
                      <div className="bg-neutral-900 px-3 py-2 rounded-xl text-[11px] text-emerald-400 flex justify-between items-center font-bold">
                        <span>Resumo do lote:</span>
                        <span>
                          {selectedCanteiroIds.length} canteiros selecionados (
                          {canteiros
                            .filter(c => selectedCanteiroIds.includes(c.id))
                            .reduce((sum, c) => sum + c.area, 0)
                            .toFixed(1)}{' '}
                          m² total)
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. DADOS PRINCIPAIS DO MANEJO (TIPO, FUNCIONÁRIO E DATA) */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  
                  {/* Tipo de Aplicação */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Tipo de Insumo *
                    </label>
                    <select
                      value={tipo}
                      onChange={(e) => setTipo(e.target.value as TipoManejo)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white focus:border-emerald-500 outline-none font-bold"
                    >
                      <option value="Inseticida" className="bg-neutral-900 text-rose-300">Inseticida 🦟</option>
                      <option value="Fungicida" className="bg-neutral-900 text-amber-300">Fungicida 🍄</option>
                      <option value="Herbicida" className="bg-neutral-900 text-orange-300">Herbicida 🌱</option>
                      <option value="Adubo" className="bg-neutral-900 text-cyan-300">Adubo / Fertilizante 🧪</option>
                    </select>
                  </div>

                  {/* Funcionário Responsável */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Trabalhador Responsável *
                    </label>
                    <select
                      value={responsavelId}
                      required
                      onChange={(e) => setResponsavelId(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white focus:border-emerald-500 outline-none"
                    >
                      <option value="" className="text-neutral-510 bg-neutral-900">Selecione o Aplicador...</option>
                      {funcionarios.map((f) => (
                        <option key={f.id} value={f.id} className="bg-neutral-900 text-white">
                          {f.nome} (Diária: R$ {f.valorDiaria})
                        </option>
                      ))}
                      {funcionarios.length === 0 && (
                        <option value="" disabled className="bg-neutral-900 text-neutral-450">Nenhum funcionário cadastrado</option>
                      )}
                    </select>
                  </div>

                  {/* Data da Execução */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Data da Aplicação *
                    </label>
                    <input
                      type="date"
                      required
                      value={data}
                      onChange={(e) => setData(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white focus:border-emerald-500 outline-none font-mono"
                    />
                  </div>
                </div>

                {/* 3. INSUMO / PRODUTO E DOSAGEM */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  
                  {/* Nome do Produto */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Nome Comercial / Produto Utilizado *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: NPK 10-10-10, Decis, Roundup, Óleo de Neem"
                      value={produto}
                      onChange={(e) => setProduto(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-520 focus:border-emerald-500 outline-none font-medium"
                    />
                  </div>

                  {/* Dosagem */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Dosagem / Diluição Aplicada *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: 50ml p/ bomba de 20L, 200g por canteiro"
                      value={dosagem}
                      onChange={(e) => setDosagem(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white placeholder-neutral-520 focus:border-emerald-500 outline-none font-medium"
                    />
                  </div>
                </div>

                {/* 4. PLANEJAMENTO DE PRÓXIMA APLICAÇÃO (CONFORME SOLICITADO) */}
                <div className="bg-neutral-950/60 p-4 rounded-2xl border border-neutral-850/60 space-y-3">
                  <div>
                    <label className="block text-amber-400 text-xs font-extrabold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4" />
                      Planejamento da Próxima Aplicação (Agendamento Automático)
                    </label>
                    <p className="text-neutral-450 text-[10px] mt-0.5">Determine quando este canteiro necessitará do mesmo insumo novamente para mostrar nos alertas</p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="date"
                      value={proximaAplicacao}
                      onChange={(e) => setProximaAplicacao(e.target.value)}
                      className="bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white focus:border-amber-500 outline-none font-mono sm:w-1/2"
                    />

                    {/* Atalhos rápidos de cálculo de calendário */}
                    <div className="flex flex-wrap gap-1.5 items-center justify-start flex-1">
                      <button
                        type="button"
                        onClick={() => setProximaAplicacaoRelativa(1)}
                        className="bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 text-amber-300 hover:text-white px-2.5 py-1.5 rounded-lg text-[10px] uppercase font-bold transition-all cursor-pointer"
                      >
                        +1 Dia (Amanhã)
                      </button>
                      <button
                        type="button"
                        onClick={() => setProximaAplicacaoRelativa(7)}
                        className="bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 text-amber-300 hover:text-white px-2.5 py-1.5 rounded-lg text-[10px] uppercase font-bold transition-all cursor-pointer"
                      >
                        +7 Dias (Semanal)
                      </button>
                      <button
                        type="button"
                        onClick={() => setProximaAplicacaoRelativa(15)}
                        className="bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 text-amber-300 hover:text-white px-2.5 py-1.5 rounded-lg text-[10px] uppercase font-bold transition-all cursor-pointer"
                      >
                        +15 Dias (Quinzenal)
                      </button>
                      <button
                        type="button"
                        onClick={() => setProximaAplicacaoRelativa(30)}
                        className="bg-neutral-900 border border-neutral-800 hover:border-amber-500/30 text-amber-300 hover:text-white px-2.5 py-1.5 rounded-lg text-[10px] uppercase font-bold transition-all cursor-pointer"
                      >
                        +30 Dias (Mensal)
                      </button>
                      <button
                        type="button"
                        onClick={() => setProximaAplicacao('')}
                        className="bg-neutral-900 border border-neutral-800 text-rose-400 hover:text-white px-2.5 py-1.5 rounded-lg text-[10px] uppercase font-bold transition-all cursor-pointer"
                      >
                        Limpar
                      </button>
                    </div>
                  </div>
                </div>

                {/* 5. OBSERVAÇÕES E CARÊNCIA */}
                <div>
                  <label className="block text-emerald-450 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Observações de Segurança, Recomendações Técnicas ou Carência
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Ex: Usar equipamento EPI padrão. Respeitar período de carência de 7 dias úteis antes de efetuar qualquer colheita comercial planejada."
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white placeholder-neutral-510 focus:border-emerald-500 outline-none"
                  />
                </div>

                {/* Form Action Buttons */}
                <div className="pt-4 border-t border-neutral-800 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-5 py-2.5 rounded-xl border border-neutral-850 text-neutral-450 hover:bg-neutral-800 text-sm font-semibold transition cursor-pointer"
                  >
                    Voltar
                  </button>
                  <button
                    type="submit"
                    id="form-manejo-salvar"
                    className="bg-emerald-650 hover:bg-emerald-555 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    {editingManejo ? 'Atualizar Registro' : `Confirmar para ${selectedCanteiroIds.length} canteiros`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Grid de Registros de Campo */}
      {filteredManejos.length === 0 ? (
        <div className="bg-neutral-900 rounded-3xl p-12 text-center border border-neutral-800 max-w-lg mx-auto">
          <div className="w-16 h-16 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center text-amber-500 mx-auto mb-4">
            <BookOpen className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-white mb-1">Nenhum manejo encontrado</h3>
          <p className="text-neutral-400 text-xs mb-6 leading-relaxed">
            {manejos.length === 0
              ? 'Mantenha sua horta de canteiros produtiva registrando a aplicação de adubação, fungicida, defensivos ou inseticidas com controle de pessoal.'
              : 'Nenhum registro coincide com as buscas e chaves de filtro acima. Redefina os filtros.'}
          </p>
          {manejos.length === 0 && (
            <button
              onClick={handleOpenNewForm}
              className="bg-emerald-600 hover:bg-emerald-500 hover:text-white text-white font-bold py-2.5 px-6 rounded-xl text-xs transition cursor-pointer"
            >
              Registrar Primeira Aplicação
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredManejos.map((man) => {
            const estilo = getTipoEstilo(man.tipo);
            const proximaInfo = getProximaInfo(man.proximaAplicacao);

            return (
              <div
                key={man.id}
                className={`bg-neutral-900 border ${editingManejo?.id === man.id ? 'border-emerald-500 shadow-md shadow-emerald-500/10' : 'border-neutral-800'} rounded-3xl p-5 flex flex-col justify-between hover:border-neutral-700 transition duration-150 relative overflow-hidden`}
                id={`manejo-card-${man.id}`}
              >
                <div>
                  <div className="flex justify-between items-start mb-4 gap-2 whitespace-nowrap">
                    {/* Badge do Tipo de Insumo */}
                    <span className={`px-2.5 py-1 text-[10px] font-black rounded-lg border uppercase tracking-wider flex items-center gap-1.5 ${estilo.badge}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${estilo.dot}`} />
                      {man.tipo}
                    </span>

                    {/* Data de Aplicação */}
                    <span className="text-[11px] text-neutral-450 font-bold font-mono bg-neutral-950 px-2 py-1 rounded border border-neutral-850/50 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-neutral-500" />
                      {new Date(man.data + 'T12:00:00').toLocaleDateString('pt-BR')}
                    </span>
                  </div>

                  {/* Nome do Produto */}
                  <h3 className="text-base font-black text-white leading-snug tracking-tight">
                    {man.produto}
                  </h3>

                  {/* Canteiro Destinatário */}
                  <div className="text-xs text-emerald-400 font-extrabold bg-neutral-950 border border-neutral-850/80 px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 mt-2.5 select-none">
                    <Grid className="w-3.5 h-3.5" />
                    <span>Canteiro: {man.canteiroNome}</span>
                  </div>

                  {/* Especificações Detalhadas */}
                  <div className="mt-4 space-y-2 text-xs border-t border-b border-neutral-850/50 py-3">
                    
                    {/* Dosagem */}
                    <p className="flex justify-between items-center text-neutral-350">
                      <span className="text-neutral-510 font-bold">Dosagem Aplicada:</span>
                      <strong className="text-white font-mono">{man.dosagem}</strong>
                    </p>

                    {/* Aplicador Resumo */}
                    <p className="flex justify-between items-center text-neutral-350">
                      <span className="text-neutral-510 font-bold">Aplicador / Funcionário:</span>
                      <span className="text-white font-bold flex items-center gap-1">
                        <User className="w-3 h-3 text-emerald-400" />
                        {man.responsavelNome || 'Não informado'}
                      </span>
                    </p>

                    {/* Próxima Aplicação (Ponto Crucial do Requisito) */}
                    {man.proximaAplicacao ? (
                      <div className="flex justify-between items-center pt-2 mt-1 border-t border-neutral-850/45 text-[11px]">
                        <span className="text-amber-400 font-extrabold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 animate-spin-slow" />
                          Próxima Aplicação:
                        </span>
                        <div className="flex items-center gap-2">
                          <strong className="text-white font-mono bg-neutral-955 px-2 py-0.5 rounded border border-neutral-800">
                            {new Date(man.proximaAplicacao + 'T12:00:00').toLocaleDateString('pt-BR')}
                          </strong>
                          {proximaInfo && (
                            <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-black tracking-wide border ${proximaInfo.cor}`}>
                              {proximaInfo.texto}
                            </span>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="flex justify-between items-center pt-2 mt-1 border-t border-neutral-850/45 text-[10px] text-neutral-510 italic">
                        <span>Sem reaplicação planejada</span>
                        <span>-</span>
                      </div>
                    )}
                  </div>

                  {/* Observações de Períodos e Cuidados */}
                  {man.observacoes && (
                    <div className="mt-3 bg-neutral-955/50 border border-neutral-850/70 p-2.5 rounded-xl text-[11px] text-neutral-400 italic flex items-start gap-1.5 leading-relaxed">
                      <Info className="w-3.5 h-3.5 text-emerald-500/80 shrink-0 mt-0.5" />
                      <span>{man.observacoes}</span>
                    </div>
                  )}
                </div>

                {/* Bloco de Ações e Botões Controle */}
                <div className="mt-4 pt-3 border-t border-neutral-850/50 flex justify-end gap-2 flex-wrap">
                  
                  {/* Editar */}
                  <button
                    onClick={() => handleEditClick(man)}
                    className="p-2 py-1.5 rounded-xl border border-neutral-800 hover:border-neutral-750 bg-neutral-950 text-neutral-400 hover:text-white transition text-xs font-bold flex items-center gap-1.5 focus:outline-none cursor-pointer"
                    title="Editar Registro"
                  >
                    <Edit className="w-3.5 h-3.5 text-emerald-450" />
                    <span>Editar</span>
                  </button>

                  {/* Excluir com Diálogos de Confirmação Silenciosa */}
                  {deletingManejoId !== man.id ? (
                    <button
                      onClick={() => setDeletingManejoId(man.id)}
                      className="p-2 py-1.5 rounded-xl border border-neutral-800 hover:border-rose-900 bg-neutral-950 text-neutral-400 hover:text-rose-400 transition text-xs font-bold flex items-center gap-1.5 focus:outline-none cursor-pointer"
                      title="Excluir Registro"
                    >
                      <Trash2 className="w-3.5 h-3.5 text-rose-455" />
                      <span>Excluir</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 bg-rose-955/30 border border-rose-900/40 p-1 rounded-xl">
                      <span className="text-[10px] text-rose-350 font-black px-1.5 select-none">Deseja apagar?</span>
                      <button
                        onClick={() => {
                          onDeleteManejo(man.id);
                          setDeletingManejoId(null);
                        }}
                        className="bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-[10px] px-2.5 py-1 rounded-lg cursor-pointer transition-all shrink-0"
                      >
                        Sim
                      </button>
                      <button
                        onClick={() => setDeletingManejoId(null)}
                        className="bg-neutral-850 hover:bg-neutral-800 text-neutral-300 text-[10px] px-2.5 py-1 rounded-lg cursor-pointer transition-all shrink-0"
                      >
                        Não
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
