/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Plus, Trash2, Edit, Users, Calendar, Banknote, CheckCircle, Clock, FileText, Search } from 'lucide-react';
import { Funcionario, RegistroDiaria } from '../types';

interface FuncionariosSectionProps {
  funcionarios: Funcionario[];
  diarias: RegistroDiaria[];
  onAddFuncionario: (f: Omit<Funcionario, 'id' | 'createdAt'>) => void;
  onUpdateFuncionario: (f: Funcionario) => void;
  onDeleteFuncionario: (id: string) => void;
  // Diárias
  onAddDiaria: (d: Omit<RegistroDiaria, 'id' | 'createdAt'>) => void;
  onUpdateDiaria: (d: RegistroDiaria) => void;
  onDeleteDiaria: (id: string) => void;
}

type SubTab = 'diarias' | 'cadastro';

export default function FuncionariosSection({
  funcionarios,
  diarias,
  onAddFuncionario,
  onUpdateFuncionario,
  onDeleteFuncionario,
  onAddDiaria,
  onUpdateDiaria,
  onDeleteDiaria,
}: FuncionariosSectionProps) {
  const [activeSubTab, setActiveSubTab] = useState<SubTab>('diarias');

  // Modal para Funcionários
  const [isFuncFormOpen, setIsFuncFormOpen] = useState(false);
  const [editingFunc, setEditingFunc] = useState<Funcionario | null>(null);
  const [deletingDiaristaId, setDeletingDiaristaId] = useState<string | null>(null);
  const [deletingDiariaId, setDeletingDiariaId] = useState<string | null>(null);
  
  // Fields Funcionários
  const [fNome, setFNome] = useState('');
  const [fValorDiaria, setFValorDiaria] = useState<number>(100);
  const [fTelefone, setFTelefone] = useState('');
  const [fObservacoes, setFObservacoes] = useState('');

  // Modal para diárias
  const [isDiariaFormOpen, setIsDiariaFormOpen] = useState(false);
  const [editingDiaria, setEditingDiaria] = useState<RegistroDiaria | null>(null);

  // Fields Diárias
  const [dFuncionarioId, setDFuncionarioId] = useState('');
  const [dData, setDData] = useState(new Date().toISOString().split('T')[0]);
  const [dAtividades, setDAtividades] = useState('');
  const [dValor, setDValor] = useState<number>(100);
  const [dPago, setDPago] = useState<boolean>(false);

  // Filtros/Pesquisas
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'TODOS' | 'PAGAS' | 'PENDENTES'>('TODOS');

  // Filtragem de Diárias (Busca inteligente + Filtro por Status)
  const filteredDiarias = diarias.filter((d) => {
    const matchesSearch = d.funcionarioNome.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          d.atividades.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      selectedStatusFilter === 'TODOS' ||
      (selectedStatusFilter === 'PAGAS' && d.pago) ||
      (selectedStatusFilter === 'PENDENTES' && !d.pago);
    return matchesSearch && matchesStatus;
  });

  // Cálculos Financeiros
  const totalGeralTrabalhado = diarias.reduce((sum, d) => sum + d.valor, 0);
  const totalPago = diarias.filter(d => d.pago).reduce((sum, d) => sum + d.valor, 0);
  const totalPendente = diarias.filter(d => !d.pago).reduce((sum, d) => sum + d.valor, 0);

  // Form de Funcionário: Abrir Novo/Editar
  const openNewFuncForm = () => {
    setEditingFunc(null);
    setFNome('');
    setFValorDiaria(120);
    setFTelefone('');
    setFObservacoes('');
    setIsFuncFormOpen(true);
  };

  const openEditFuncForm = (f: Funcionario) => {
    setEditingFunc(f);
    setFNome(f.nome);
    setFValorDiaria(f.valorDiaria);
    setFTelefone(f.telefone || '');
    setFObservacoes(f.observacoes || '');
    setIsFuncFormOpen(true);
  };

  const handleFuncSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fNome.trim()) return;

    const payload = {
      nome: fNome,
      valorDiaria: fValorDiaria,
      telefone: fTelefone,
      observacoes: fObservacoes,
    };

    if (editingFunc) {
      onUpdateFuncionario({ ...editingFunc, ...payload });
    } else {
      onAddFuncionario(payload);
    }
    setIsFuncFormOpen(false);
  };

  // Form de Diária: Abrir Novo/Editar
  const openNewDiariaForm = () => {
    setEditingDiaria(null);
    const firstFuncId = funcionarios[0]?.id || '';
    setDFuncionarioId(firstFuncId);
    
    // Herdando o valor padrão da diária
    const firstFunc = funcionarios[0];
    setDValor(firstFunc ? firstFunc.valorDiaria : 120);

    setDData(new Date().toISOString().split('T')[0]);
    setDAtividades('');
    setDPago(false);
    setIsDiariaFormOpen(true);
  };

  const openEditDiariaForm = (d: RegistroDiaria) => {
    setEditingDiaria(d);
    setDFuncionarioId(d.funcionarioId);
    setDValor(d.valor);
    setDData(d.data);
    setDAtividades(d.atividades);
    setDPago(d.pago);
    setIsDiariaFormOpen(true);
  };

  const handleFuncSelectChange = (id: string) => {
    setDFuncionarioId(id);
    const selected = funcionarios.find(f => f.id === id);
    if (selected) {
      setDValor(selected.valorDiaria);
    }
  };

  const handleDiariaSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!dFuncionarioId || !dAtividades.trim() || dValor <= 0) {
      alert('Favor preencher todos os campos obrigatórios (*).');
      return;
    }

    const func = funcionarios.find(f => f.id === dFuncionarioId);
    const payload = {
      funcionarioId: dFuncionarioId,
      funcionarioNome: func ? func.nome : 'Diarista',
      data: dData,
      atividades: dAtividades,
      valor: dValor,
      pago: dPago,
    };

    if (editingDiaria) {
      onUpdateDiaria({ ...editingDiaria, ...payload });
    } else {
      onAddDiaria(payload);
    }
    setIsDiariaFormOpen(false);
  };

  return (
    <div className="space-y-6 text-neutral-100">
      {/* Indicadores Financeiros Rápidos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Diárias */}
        <div className="bg-neutral-900 p-5 rounded-3xl border border-neutral-800 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-neutral-450 text-xs font-semibold uppercase tracking-wider block">Total Serviços</span>
            <span className="text-xl font-black text-white font-mono">R$ {totalGeralTrabalhado.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            <span className="text-[10px] text-neutral-400 block">{diarias.length} diárias registradas</span>
          </div>
          <div className="p-3 bg-neutral-950 text-emerald-450 rounded-2xl border border-neutral-850">
            <Calendar className="w-6 h-6" />
          </div>
        </div>

        {/* Pago */}
        <div className="bg-neutral-900 p-5 rounded-3xl border border-neutral-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider block">Total Pago ✅</span>
            <span className="text-xl font-black text-emerald-300 font-mono">R$ {totalPago.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            <span className="text-[10px] text-neutral-400 block">
              {diarias.filter(d => d.pago).length} diárias liquidadas
            </span>
          </div>
          <div className="p-3 bg-neutral-950 text-emerald-500 rounded-2xl border border-neutral-850">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Pendente / A Pagar */}
        <div className="bg-neutral-900 p-5 rounded-3xl border border-neutral-800/80 flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-orange-400 text-xs font-bold uppercase tracking-wider block">A Pagar ⏳</span>
            <span className="text-xl font-black text-orange-300 font-mono">R$ {totalPendente.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
            <span className="text-[10px] text-neutral-400 block">
              {diarias.filter(d => !d.pago).length} pagamentos pendentes
            </span>
          </div>
          <div className="p-3 bg-neutral-950 text-orange-450 rounded-2xl border border-neutral-850">
            <Clock className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Sub Tab Selector */}
      <div className="flex bg-neutral-950 p-1 rounded-2xl max-w-sm border border-neutral-850">
        <button
          onClick={() => setActiveSubTab('diarias')}
          id="subtab-diarias"
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition focus:outline-none ${
            activeSubTab === 'diarias'
              ? 'bg-neutral-800 text-white border border-neutral-700 shadow-sm'
              : 'text-neutral-450 hover:text-white'
          }`}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Calendar className="w-4 h-4" />
            Diárias
          </span>
        </button>
        <button
          onClick={() => setActiveSubTab('cadastro')}
          id="subtab-cadastro"
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider transition whitespace-nowrap focus:outline-none ${
            activeSubTab === 'cadastro'
              ? 'bg-neutral-800 text-white border border-neutral-700 shadow-sm'
              : 'text-neutral-450 hover:text-white'
          }`}
        >
          <span className="flex items-center justify-center gap-1.5">
            <Users className="w-4 h-4" />
            Equipe
          </span>
        </button>
      </div>

      {/* RENDER SUBTAB: DIÁRIAS */}
      {activeSubTab === 'diarias' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-neutral-900 p-5 rounded-3xl border border-neutral-800 flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-white">Histórico de Diárias Trabalhadas</h3>
              <p className="text-xs text-neutral-400">Adicione e comprove diárias de trabalho realizadas na horta</p>
            </div>
            
            <button
              onClick={openNewDiariaForm}
              id="btn-novadiaria"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition bounce-click focus:outline-none"
            >
              <Plus className="w-4 h-4" />
              Lançar Diária de Trabalho
            </button>
          </div>

          {/* Diárias List & Filters */}
          {diarias.length === 0 ? (
            <div className="bg-neutral-900 rounded-3xl p-12 text-center border border-neutral-800 max-w-sm mx-auto">
              <Calendar className="w-12 h-12 text-neutral-500 mx-auto mb-3" />
              <h4 className="font-bold text-white text-sm mb-1">Nenhuma diária lançada</h4>
              <p className="text-neutral-400 text-xs mb-4">Lance os serviços executados pelos seus funcionários para gerenciar os custos operacionais.</p>
              <button
                onClick={openNewDiariaForm}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition focus:outline-none"
              >
                Lançar Diária
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Barra de Filtros e Pesquisa */}
              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
                {/* Campo para busca de texto */}
                <div className="relative w-full md:w-80">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-450">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Pesquisar diarista ou atividade..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:border-emerald-500 outline-none"
                  />
                </div>

                {/* Botões seletores de status (Solicitado pelo produtor) */}
                <div className="flex bg-neutral-950 p-1 rounded-xl border border-neutral-850 gap-1 w-full md:w-auto overflow-x-auto shrink-0 scrollbar-none">
                  <button
                    type="button"
                    onClick={() => setSelectedStatusFilter('TODOS')}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      selectedStatusFilter === 'TODOS'
                        ? 'bg-neutral-800 text-white border border-neutral-700 font-extrabold shadow-sm'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    📋 Todas ({diarias.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStatusFilter('PAGAS')}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      selectedStatusFilter === 'PAGAS'
                        ? 'bg-emerald-600 text-white font-extrabold shadow-sm'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    ✅ Pagas ({diarias.filter(d => d.pago).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedStatusFilter('PENDENTES')}
                    className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      selectedStatusFilter === 'PENDENTES'
                        ? 'bg-orange-600 text-white font-extrabold shadow-sm'
                        : 'text-neutral-400 hover:text-white'
                    }`}
                  >
                    ⏳ Pendentes ({diarias.filter(d => !d.pago).length})
                  </button>
                </div>
              </div>

              {filteredDiarias.length === 0 ? (
                <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-10 text-center max-w-sm mx-auto">
                  <Calendar className="w-10 h-10 text-neutral-500 mx-auto mb-2" />
                  <h5 className="font-bold text-white text-sm mb-1">Nenhum registro encontrado</h5>
                  <p className="text-neutral-400 text-xs mb-4">Sua busca não trouxe resultados para os filtros selecionados.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedStatusFilter('TODOS');
                    }}
                    className="bg-neutral-850 hover:bg-neutral-800 border border-neutral-750 text-white font-bold py-1.5 px-4 rounded-xl text-xs transition cursor-pointer"
                  >
                    Limpar Filtros e Busca
                  </button>
                </div>
              ) : (
                <div className="bg-neutral-900 rounded-3xl border border-neutral-800 overflow-hidden shadow-3xs">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-neutral-950 border-b border-neutral-850 text-neutral-400 font-bold uppercase tracking-wider">
                          <th className="py-4 px-5">Funcionário</th>
                          <th className="py-4 px-4">Data</th>
                          <th className="py-4 px-4">Atividades Realizadas</th>
                          <th className="py-4 px-4 text-right">Valor Diária</th>
                          <th className="py-4 px-4 text-center">Status Pagamento</th>
                          <th className="py-4 px-5 text-right">Ações</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-neutral-850">
                        {filteredDiarias.map((d) => (
                          <tr key={d.id} className="hover:bg-neutral-850/30 transition duration-150" id={`diaria-row-${d.id}`}>
                            <td className="py-4 px-5 font-bold text-white">
                              {d.funcionarioNome}
                            </td>
                            <td className="py-4 px-4 font-mono text-neutral-400">
                              {new Date(d.data + 'T12:00:00').toLocaleDateString('pt-BR')}
                            </td>
                            <td className="py-4 px-4 text-neutral-300 max-w-[240px] truncate" title={d.atividades}>
                              {d.atividades}
                            </td>
                            <td className="py-4 px-4 text-right font-bold text-white font-mono">
                              R$ {d.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </td>
                            <td className="py-4 px-4 text-center">
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdateDiaria({ ...d, pago: !d.pago });
                                }}
                                title="Clique para alternar rápido o status de pagamento"
                                className={`px-2.5 py-1 text-[10px] font-extrabold rounded-lg border transition-all duration-150 cursor-pointer hover:scale-105 active:scale-95 select-none ${
                                  d.pago
                                    ? 'bg-emerald-950/20 border-emerald-900/40 hover:border-emerald-500 text-emerald-300 hover:bg-emerald-950/40'
                                    : 'bg-orange-950/20 border-orange-900/40 hover:border-orange-500 text-orange-300 hover:bg-orange-950/40'
                                }`}
                              >
                                {d.pago ? 'Pago ✅' : 'Pendente ⏳'}
                              </button>
                            </td>
                            <td className="py-4 px-5 text-right">
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => openEditDiariaForm(d)}
                                  id={`edit-diaria-${d.id}`}
                                  className="p-1 px-2 border border-neutral-800 hover:border-neutral-700 bg-neutral-950 text-neutral-400 hover:text-white rounded-lg text-[11px] font-medium transition focus:outline-none cursor-pointer"
                                >
                                  Editar
                                </button>
                                {deletingDiariaId !== d.id ? (
                                  <button
                                    onClick={() => setDeletingDiariaId(d.id)}
                                    id={`delete-diaria-${d.id}`}
                                    className="p-1 px-2 border border-neutral-800 hover:border-rose-900 bg-neutral-950 text-neutral-400 hover:text-rose-455 rounded-lg text-[11px] font-medium transition focus:outline-none cursor-pointer"
                                  >
                                    Excluir
                                  </button>
                                ) : (
                                  <div className="flex items-center gap-1 bg-rose-950/40 border border-rose-900/40 p-0.5 rounded-lg">
                                    <span className="text-[10px] text-rose-355 font-bold px-1 select-none">Excluir?</span>
                                    <button
                                      onClick={() => {
                                        onDeleteDiaria(d.id);
                                        setDeletingDiariaId(null);
                                      }}
                                      className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded cursor-pointer transition shrink-0"
                                    >
                                      Sim
                                    </button>
                                    <button
                                      onClick={() => setDeletingDiariaId(null)}
                                      className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[9px] px-1.5 py-0.5 rounded cursor-pointer transition shrink-0"
                                    >
                                      Não
                                    </button>
                                  </div>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* RENDER SUBTAB: CADASTRO DE FUNCIONÁRIOS */}
      {activeSubTab === 'cadastro' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-neutral-900 p-5 rounded-3xl border border-neutral-800 flex-wrap gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-white">Cadastro de Funcionários Diaristas</h3>
              <p className="text-xs text-neutral-400">Configure as tarifas padrão de diária e dados de sua equipe</p>
            </div>
            
            <button
              onClick={openNewFuncForm}
              id="btn-novofuncionario"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition active:scale-95 focus:outline-none"
            >
              <Plus className="w-4 h-4" />
              Novo Perfil Diarista
            </button>
          </div>

          {/* Funcionários Grid */}
          {funcionarios.length === 0 ? (
            <div className="bg-neutral-900 rounded-3xl p-12 text-center border border-neutral-800 max-w-sm mx-auto">
              <Users className="w-12 h-12 text-neutral-500 mx-auto mb-3" />
              <h4 className="font-bold text-white text-sm mb-1">Nenhum funcionário cadastrado</h4>
              <p className="text-neutral-400 text-xs mb-4">Adicione seus trabalhadores diários para fixar o valor que eles recebem por dia.</p>
              <button
                onClick={openNewFuncForm}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-4 rounded-xl text-xs transition focus:outline-none"
              >
                Cadastrar Perfil
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {funcionarios.map((f) => {
                const totalDias = diarias.filter(d => d.funcionarioId === f.id).length;
                return (
                  <div
                    key={f.id}
                    className="bg-neutral-900 border border-neutral-800 rounded-3xl p-5 flex flex-col justify-between hover:border-neutral-700 transition duration-150"
                    id={`funcionario-card-${f.id}`}
                  >
                    <div>
                      <div className="flex justify-between items-start">
                        <h4 className="font-extrabold text-white text-base">{f.nome}</h4>
                        <span className="bg-emerald-950/25 border border-emerald-990/40 text-emerald-300 px-2.5 py-1 rounded-lg text-xs font-black font-mono">
                          R$ {f.valorDiaria}/dia
                        </span>
                      </div>

                      {f.telefone && (
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <p className="text-xs text-neutral-400 font-mono">
                            📞 Tel: {f.telefone}
                          </p>
                          <a
                            href={`https://api.whatsapp.com/send?phone=${f.telefone.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded border border-emerald-500/20 inline-flex items-center gap-1 transition"
                          >
                            💬 Mandar WhatsApp
                          </a>
                        </div>
                      )}

                      <div className="mt-4 bg-neutral-950 p-2.5 rounded-xl border border-neutral-850 text-center flex justify-around">
                        <div>
                          <span className="text-[10px] text-neutral-500 font-semibold uppercase block">Serviços</span>
                          <span className="text-sm font-extrabold text-white font-mono">{totalDias} dias</span>
                        </div>
                        <div className="w-px bg-neutral-850" />
                        <div>
                          <span className="text-[10px] text-neutral-500 font-semibold uppercase block">Valor Total</span>
                          <span className="text-sm font-extrabold text-emerald-400 font-mono">
                            R$ {diarias.filter(d => d.funcionarioId === f.id).reduce((s,d) => s + d.valor, 0).toLocaleString('pt-BR')}
                          </span>
                        </div>
                      </div>

                      {f.observacoes && (
                        <p className="text-xs text-neutral-400 mt-3 italic bg-neutral-950/50 p-2 rounded-lg border border-neutral-850/80">
                          "{f.observacoes}"
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-3 border-t border-neutral-850 flex justify-end gap-2">
                      <button
                        onClick={() => openEditFuncForm(f)}
                        id={`edit-funcionario-${f.id}`}
                        className="p-1 px-2.5 rounded-lg border border-neutral-800 bg-neutral-950 text-neutral-450 hover:text-white text-xs font-semibold transition focus:outline-none"
                      >
                        Editar dados
                      </button>
                      {deletingDiaristaId !== f.id ? (
                        <button
                          onClick={() => setDeletingDiaristaId(f.id)}
                          id={`delete-funcionario-${f.id}`}
                          className="p-1 px-2.5 rounded-lg border border-neutral-800 bg-neutral-950 text-neutral-455 hover:text-rose-455 text-xs font-semibold transition focus:outline-none cursor-pointer"
                        >
                          Excluir
                        </button>
                      ) : (
                        <div className="flex items-center gap-1 bg-rose-950/40 border border-rose-900/40 p-0.5 rounded-lg">
                          <span className="text-[10px] text-rose-355 font-bold px-1 select-none">Excluir perfil?</span>
                          <button
                            onClick={() => {
                              onDeleteFuncionario(f.id);
                              setDeletingDiaristaId(null);
                            }}
                            className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] px-2 py-0.5 rounded cursor-pointer transition shrink-0"
                          >
                            Sim
                          </button>
                          <button
                            onClick={() => setDeletingDiaristaId(null)}
                            className="bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-[10px] px-2 py-0.5 rounded cursor-pointer transition shrink-0"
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
      )}

      {/* FORM MODAL: FUNCIONARIO PROFILE */}
      {isFuncFormOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 w-full max-w-sm overflow-hidden shadow-2xl flex flex-col">
            <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
              <h3 className="font-extrabold text-white text-base">
                {editingFunc ? `Editar Perfil diarista` : 'Cadastrar Perfil diarista'}
              </h3>
              <button
                onClick={() => setIsFuncFormOpen(false)}
                className="text-neutral-350 hover:text-white bg-neutral-850 hover:bg-neutral-800 px-3 py-1.5 border border-neutral-750 rounded-xl text-xs font-semibold focus:outline-none"
              >
                Cancelar
              </button>
            </div>

            <form onSubmit={handleFuncSubmit} className="p-6 space-y-4">
              {/* Nome */}
              <div>
                <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                  Nome do Trabalhador *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: João da Silva Santos"
                  value={fNome}
                  onChange={(e) => setFNome(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white font-medium focus:border-emerald-500 outline-none"
                  id="form-func-nome"
                />
              </div>

              {/* Valor Diária */}
              <div>
                <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                  Valor Padrão da Diária (R$) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500 text-xs font-bold">R$</span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={fValorDiaria}
                    onChange={(e) => setFValorDiaria(Math.max(1, Number(e.target.value)))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-sm font-semibold font-mono text-white focus:border-emerald-500 outline-none"
                    id="form-func-valordiaria"
                  />
                </div>
              </div>

              {/* Telefone */}
              <div>
                <label className="block text-emerald-455 text-xs font-bold uppercase tracking-wider mb-1.5">
                  WhatsApp / Contato
                </label>
                <input
                  type="text"
                  placeholder="Ex: (11) 99999-9999"
                  value={fTelefone}
                  onChange={(e) => setFTelefone(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                />
              </div>

              {/* Observações */}
              <div>
                <label className="block text-emerald-455 text-xs font-bold uppercase tracking-wider mb-1.5">
                  Observações / Notas
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Encarregado geral de mudas e roçadas."
                  value={fObservacoes}
                  onChange={(e) => setFObservacoes(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                />
              </div>

              {/* Action buttons */}
              <div className="pt-3 border-t border-neutral-800 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsFuncFormOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-850 text-neutral-400 hover:bg-neutral-800 text-xs font-bold focus:outline-none"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="form-func-salvar"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2 rounded-xl focus:outline-none"
                >
                  Confirmar Perfil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FORM MODAL: DAILY WORKLOG DIARIA */}
      {isDiariaFormOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md">
          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 w-full max-w-md overflow-hidden shadow-2xl flex flex-col">
            <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
              <h3 className="font-extrabold text-white text-base">
                {editingDiaria ? 'Editar Diária de Trabalho' : 'Lançar Diária de Trabalho'}
              </h3>
              <button
                className="text-neutral-350 hover:text-white bg-neutral-850 hover:bg-neutral-800 px-3 py-1.5 border border-neutral-750 rounded-xl text-xs font-semibold focus:outline-none"
                onClick={() => setIsDiariaFormOpen(false)}
              >
                Cancelar
              </button>
            </div>

            {funcionarios.length === 0 ? (
              <div className="p-6 text-center text-neutral-100">
                <p className="text-neutral-400 text-xs mb-4">Você precisa cadastrar pelo menos um funcionário diarista na sub-aba Equipe para poder lançar serviços.</p>
                <button
                  type="button"
                  onClick={() => {
                    setIsDiariaFormOpen(false);
                    setActiveSubTab('cadastro');
                  }}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-4 py-2 rounded-xl focus:outline-none"
                >
                  Cadastrar Perfil Diarista
                </button>
              </div>
            ) : (
              <form onSubmit={handleDiariaSubmit} className="p-6 space-y-4">
                {/* Funcionário select */}
                <div>
                  <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                    Trabalhador diarista *
                  </label>
                  <select
                    value={dFuncionarioId}
                    required
                    onChange={(e) => handleFuncSelectChange(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none"
                    id="form-diaria-funcionario"
                  >
                    <option value="" className="bg-neutral-900 text-neutral-400">Selecione o diarista...</option>
                    {funcionarios.map(f => (
                      <option key={f.id} value={f.id} className="bg-neutral-900 text-white">
                        {f.nome} (padrão: R$ {f.valorDiaria})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {/* Data do Trabalho */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                      Data do Dia *
                    </label>
                    <input
                      type="date"
                      required
                      value={dData}
                      onChange={(e) => setDData(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white font-mono outline-none"
                      id="form-diaria-data"
                    />
                  </div>

                  {/* Valor Diária Real */}
                  <div>
                    <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                      Valor Aplicado (R$) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={dValor}
                      onChange={(e) => setDValor(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white font-bold font-mono outline-none"
                      id="form-diaria-valor"
                    />
                  </div>
                </div>

                {/* Atividades */}
                <div>
                  <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                    Atividades Realizadas Hoje *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Capina canteiro A, adubação de mudas no setor 3"
                    value={dAtividades}
                    onChange={(e) => setDAtividades(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white outline-none"
                    id="form-diaria-atividades"
                  />
                </div>

                {/* Pago Sim/Não */}
                <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-850 flex items-center justify-between">
                  <div>
                    <span className="text-white text-xs font-bold block">Status do Pagamento</span>
                    <span className="text-[10px] text-neutral-450">Já efetuou o acerto da diária para este dia?</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={dPago}
                      onChange={(e) => setDPago(e.target.checked)}
                      className="sr-only peer"
                      id="form-diaria-pago"
                    />
                    <div className="w-11 h-6 bg-neutral-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-neutral-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {/* Form Action Buttons */}
                <div className="pt-3 border-t border-neutral-800 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsDiariaFormOpen(false)}
                    className="px-4 py-2 rounded-xl border border-neutral-850 text-neutral-400 hover:bg-neutral-800 text-xs font-bold focus:outline-none"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    id="form-diaria-salvar"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-5 py-2 rounded-xl focus:outline-none"
                  >
                    Confirmar Lançamento
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
