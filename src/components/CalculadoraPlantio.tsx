/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { 
  Calculator, 
  HelpCircle, 
  Leaf, 
  Sparkles, 
  Plus, 
  Edit3, 
  Trash2, 
  RotateCcw, 
  Check, 
  Save, 
  FolderInput, 
  Sprout, 
  Grid 
} from 'lucide-react';
import { Canteiro, CULTURAS_PRESETS, CulturaPreset, inferirInformacoesCultura } from '../types';

interface CalculadoraPlantioProps {
  canteiros?: Canteiro[];
  onAddCanteiro?: (canteiro: Omit<Canteiro, 'id' | 'createdAt'>) => void;
  onUpdateCanteiro?: (canteiro: Canteiro) => void;
  setActiveTab?: (tab: string) => void;
  presets: CulturaPreset[];
  setPresets: (updated: CulturaPreset[]) => void;
}

export default function CalculadoraPlantio({
  canteiros = [],
  onAddCanteiro,
  onUpdateCanteiro,
  setActiveTab,
  presets,
  setPresets,
}: CalculadoraPlantioProps) {
  // Configurações do simulado de área
  const [comprimento, setComprimento] = useState<number>(10);
  const [largura, setLargura] = useState<number>(1.2);
  const [espacamentoFileiras, setEspacamentoFileiras] = useState<number>(25); // cm
  const [espacamentoPlantas, setEspacamentoPlantas] = useState<number>(25); // cm
  const [selectedPreset, setSelectedPreset] = useState<string>('Alface (Sativa)');

  // Modals / Modos de Edição
  const [isEditingPreset, setIsEditingPreset] = useState<boolean>(false);
  const [isCreatingPreset, setIsCreatingPreset] = useState<boolean>(false);

  // States para alertas customizados imunes a sandbox se exibições em modal falharem
  const [calculadoraError, setCalculadoraError] = useState<string | null>(null);
  const [calculadoraSuccess, setCalculadoraSuccess] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [showApplyConfirm, setShowApplyConfirm] = useState<boolean>(false);
  
  // Detalhes dos formulários de preset
  const [formNome, setFormNome] = useState('');
  const [formEspFileiras, setFormEspFileiras] = useState<number>(25);
  const [formEspPlantas, setFormEspPlantas] = useState<number>(25);
  const [formDescricao, setFormDescricao] = useState('');

  // Sincronização e Canteiros
  const [targetCanteiroId, setTargetCanteiroId] = useState<string>('');
  const [isApplySuccess, setIsApplySuccess] = useState<boolean>(false);

  // Sincroniza canais ao mudar o preset selecionado
  useEffect(() => {
    if (presets.length > 0) {
      const active = presets.find(p => p.nome === selectedPreset);
      if (active) {
        setEspacamentoFileiras(active.espacamentoEntreFileirasCm);
        setEspacamentoPlantas(active.espacamentoEntrePlantasCm);
      }
    }
  }, [selectedPreset, presets]);

  // Cálculos Agronômicos com base nas medidas atuais
  const area = Number((comprimento * largura).toFixed(2));
  const espacamentoFileirasM = espacamentoFileiras / 100;
  const espacamentoPlantasM = espacamentoPlantas / 100;

  // Abordagem agronômica teórica padrão
  const densidadeTeorica = 10000 / (espacamentoFileiras * espacamentoPlantas);
  const totalTeorico = Math.round(area * densidadeTeorica);

  // Cálculo realista de arranjo por fileira
  const numFileiras = Math.max(1, Math.floor(largura / espacamentoFileirasM));
  const numPlantasPorFileira = Math.max(1, Math.floor(comprimento / espacamentoPlantasM));
  const totalRealista = numFileiras * numPlantasPorFileira;
  const densidadeRealista = Number((totalRealista / area).toFixed(1));

  // Aplicar alteração direta aos inputs se clicar em outro preset
  const handleApplyPreset = (preset: CulturaPreset) => {
    setSelectedPreset(preset.nome);
    setEspacamentoFileiras(preset.espacamentoEntreFileirasCm);
    setEspacamentoPlantas(preset.espacamentoEntrePlantasCm);
  };

  // Cadastrar nova cultura
  const handleCreatePreset = (e: FormEvent) => {
    e.preventDefault();
    if (!formNome.trim() || formEspFileiras <= 0 || formEspPlantas <= 0) {
      setCalculadoraError('Favor preencher todos os campos corretamente.');
      setTimeout(() => setCalculadoraError(null), 4000);
      return;
    }

    // Calcula plantas por m² agronômica aproximada
    const aproxM2 = Number((10000 / (formEspFileiras * formEspPlantas)).toFixed(1));

    const plantInfo = inferirInformacoesCultura(formNome.trim());

    const newPreset: CulturaPreset = {
      nome: formNome.trim(),
      grupo: plantInfo.grupo,
      nomeCientifico: plantInfo.nomeCientifico,
      plantasPorM2: aproxM2,
      espacamentoEntreFileirasCm: formEspFileiras,
      espacamentoEntrePlantasCm: formEspPlantas,
      descricao: formDescricao.trim() || plantInfo.descricao || 'Cultura personalizada configurada pelo produtor.'
    };

    const isDuplicate = presets.some(p => p.nome.toLowerCase() === formNome.trim().toLowerCase());
    if (isDuplicate) {
      setCalculadoraError('Já existe uma cultura cadastrada com esse nome.');
      setTimeout(() => setCalculadoraError(null), 4000);
      return;
    }

    const updated = [...presets, newPreset];
    setPresets(updated);
    localStorage.setItem('horta_simulador_presets', JSON.stringify(updated));
    setSelectedPreset(newPreset.nome);
    setCalculadoraSuccess(`Cultura "${newPreset.nome}" adicionada com sucesso!`);
    setTimeout(() => setCalculadoraSuccess(null), 4500);
    
    // Reset formulário
    setIsCreatingPreset(false);
    setFormNome('');
    setFormDescricao('');
  };

  // Preparar Edição de Cultura
  const handleOpenEdit = () => {
    const active = presets.find(p => p.nome === selectedPreset);
    if (!active) return;
    setFormNome(active.nome);
    setFormEspFileiras(active.espacamentoEntreFileirasCm);
    setFormEspPlantas(active.espacamentoEntrePlantasCm);
    setFormDescricao(active.descricao);
    setIsEditingPreset(true);
  };

  // Salvar Edição de Cultura
  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!formNome.trim() || formEspFileiras <= 0 || formEspPlantas <= 0) {
      setCalculadoraError('Favor preencher todos os campos de edição corretamente.');
      setTimeout(() => setCalculadoraError(null), 4000);
      return;
    }

    const aproxM2 = Number((10000 / (formEspFileiras * formEspPlantas)).toFixed(1));

    const plantInfo = inferirInformacoesCultura(formNome.trim());

    const updated = presets.map(p => {
      if (p.nome === selectedPreset) {
        return {
          ...p,
          nome: formNome.trim(),
          grupo: plantInfo.grupo,
          nomeCientifico: plantInfo.nomeCientifico,
          plantasPorM2: aproxM2,
          espacamentoEntreFileirasCm: formEspFileiras,
          espacamentoEntrePlantasCm: formEspPlantas,
          descricao: formDescricao.trim() || plantInfo.descricao || p.descricao
        };
      }
      return p;
    });

    setPresets(updated);
    localStorage.setItem('horta_simulador_presets', JSON.stringify(updated));
    setSelectedPreset(formNome.trim());
    setIsEditingPreset(false);
    setCalculadoraSuccess(`Cultura "${formNome.trim()}" atualizada com sucesso!`);
    setTimeout(() => setCalculadoraSuccess(null), 4000);
  };

  // Excluir Cultura
  const handleDeletePreset = (nome: string) => {
    if (presets.length <= 1) {
      setCalculadoraError('É recomendado manter ao menos uma cultura listada no simulador.');
      setTimeout(() => setCalculadoraError(null), 4000);
      return;
    }
    const updated = presets.filter(p => p.nome !== nome);
    setPresets(updated);
    localStorage.setItem('horta_simulador_presets', JSON.stringify(updated));
    setSelectedPreset(updated[0]?.nome || '');
    setCalculadoraSuccess(`Cultura "${nome}" removida permanentemente.`);
    setTimeout(() => setCalculadoraSuccess(null), 4000);
    setShowDeleteConfirm(false);
  };

  // Restaurar padrões
  const handleResetDefaults = () => {
    setPresets(CULTURAS_PRESETS);
    localStorage.setItem('horta_simulador_presets', JSON.stringify(CULTURAS_PRESETS));
    setSelectedPreset(CULTURAS_PRESETS[0].nome);
    setIsEditingPreset(false);
    setIsCreatingPreset(false);
    setShowResetConfirm(false);
    setCalculadoraSuccess('Culturas restauradas para as definições de fábrica!');
    setTimeout(() => setCalculadoraSuccess(null), 4000);
  };

  // Aplicar Simulado ao Canteiro Existente
  const handleApplyToCanteiro = () => {
    if (!targetCanteiroId) {
      setCalculadoraError('Por favor, selecione um canteiro da horta.');
      setTimeout(() => setCalculadoraError(null), 4000);
      return;
    }
    const canteiro = canteiros.find(c => c.id === targetCanteiroId);
    if (!canteiro || !onUpdateCanteiro) return;

    const updated: Canteiro = {
      ...canteiro,
      cultura: selectedPreset,
      plantasPorM2: densidadeRealista,
      totalPlantasEstimado: Math.round(canteiro.area * densidadeRealista),
      observacoes: `${canteiro.observacoes || ''}\n[Simulado] Densidade atualizada com simulação de ${espacamentoFileiras}x${espacamentoPlantas}cm em ${new Date().toLocaleDateString('pt-BR')}.`.trim()
    };
    
    onUpdateCanteiro(updated);
    setIsApplySuccess(true);
    setCalculadoraSuccess(`Densidade e cultura aplicadas ao canteiro "${canteiro.nome}" com êxito!`);
    setTimeout(() => {
      setIsApplySuccess(false);
      setCalculadoraSuccess(null);
      if (setActiveTab) setActiveTab('canteiros');
    }, 1800);
  };

  // Criar Novo Canteiro Instantâneo baseado nesse cálculo
  const handleMakeNewCanteiro = () => {
    if (!onAddCanteiro) return;
    const nomePadrao = `${selectedPreset} - Simulado ${area}m²`;
    const resp = prompt('Identificação/Nome para o novo canteiro:', nomePadrao);
    if (resp === null) return; // Cancelou

    const canteiroNome = resp.trim() || nomePadrao;
    onAddCanteiro({
      nome: canteiroNome,
      largura: largura,
      comprimento: comprimento,
      area: area,
      cultura: selectedPreset,
      plantasPorM2: densidadeRealista,
      totalPlantasEstimado: totalRealista,
      observacoes: `Canteiro criado automaticamente através da calculadora do simulador com espaçamento de ${espacamentoFileiras}x${espacamentoPlantas}cm.`
    });

    setIsApplySuccess(true);
    setTimeout(() => {
      setIsApplySuccess(false);
      if (setActiveTab) setActiveTab('canteiros');
    }, 1500);
  };

  const currentDesc = presets.find(p => p.nome === selectedPreset)?.descricao || 'Disposição personalizada definida pelo horticultor de forma manual.';

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden text-neutral-100">
      {/* Decoração radial esmeralda no fundo */}
      <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex border-b border-neutral-800 pb-5 mb-6 justify-between items-center sm:items-start flex-wrap gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-neutral-800 text-emerald-400 rounded-2xl border border-neutral-750 shadow-inner">
            <Calculator className="w-6 h-6 stroke-[1.8]" />
          </div>
          <div>
            <h2 className="font-extrabold text-white text-xl tracking-tight">Simulador Avançado de Cultivo</h2>
            <p className="text-neutral-400 text-xs mt-0.5">Estime de forma racional a capacidade física de mudas da horta por canteiro</p>
          </div>
        </div>

        {/* Botão para restaurar padrões agronômicos estruturados */}
        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="text-neutral-400 bg-neutral-800/60 hover:bg-neutral-800 text-xs py-2 px-3.5 rounded-xl border border-neutral-750 transition flex items-center gap-1.5 focus:outline-none cursor-pointer"
            title="Restaurar predefinições originais do sistema"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Resetar Culturas</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 bg-neutral-850 p-1.5 rounded-xl border border-neutral-750">
            <span className="text-[10px] text-amber-400 font-bold px-1.5">Resetar tudo?</span>
            <button
              onClick={handleResetDefaults}
              className="text-[10px] bg-amber-600 hover:bg-amber-500 text-white font-bold px-2 py-1 rounded-lg transition shrink-0"
            >
              Sim, Resetar
            </button>
            <button
              onClick={() => setShowResetConfirm(false)}
              className="text-[10px] bg-neutral-800 hover:bg-neutral-750 text-neutral-300 px-2 py-1 rounded-lg transition shrink-0"
            >
              Não
            </button>
          </div>
        )}
      </div>

      {/* Alertas de Feedback no Topo */}
      {calculadoraError && (
        <div className="bg-rose-950/40 border border-rose-900/50 text-rose-300 p-3.5 rounded-2xl text-xs flex items-center gap-2 mb-6">
          <Leaf className="w-4 h-4 shrink-0 text-rose-455" />
          <span>{calculadoraError}</span>
        </div>
      )}
      {calculadoraSuccess && (
        <div className="bg-emerald-950/45 border border-emerald-900/50 text-emerald-300 p-3.5 rounded-2xl text-xs flex items-center gap-2 mb-6">
          <Check className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{calculadoraSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        {/* Lado Esquerdo - Parâmetros e Modificadores */}
        <div className="lg:col-span-7 space-y-6">
          {/* Seção das Culturas cadastradas */}
          <div className="space-y-3">
            <div className="flex justify-between items-center flex-wrap gap-2">
              <label className="block text-emerald-400 text-xs font-bold uppercase tracking-wider">
                1. Configuração da Cultura
              </label>
              
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setIsEditingPreset(false);
                    setIsCreatingPreset(prev => !prev);
                  }}
                  className={`text-xs px-2.5 py-1 rounded-lg border transition duration-150 flex items-center gap-1.5 ${
                    isCreatingPreset 
                      ? 'bg-emerald-600 border-emerald-600 text-white' 
                      : 'bg-neutral-800 border-neutral-700 text-neutral-350 hover:bg-neutral-750 hover:text-white'
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Cadastrar</span>
                </button>

                {selectedPreset !== 'Personalizado' && (
                  <>
                    <button
                      onClick={handleOpenEdit}
                      className="text-xs bg-neutral-850 hover:bg-neutral-805 border border-neutral-750 text-neutral-300 hover:text-white px-2.5 py-1 rounded-lg transition duration-150 flex items-center gap-1"
                      title="Editar medidas padrão dessa cultura"
                    >
                      <Edit3 className="w-3 h-3 text-amber-400" />
                      <span>Editar</span>
                    </button>
                    
                    {!showDeleteConfirm ? (
                      <button
                        onClick={() => setShowDeleteConfirm(true)}
                        className="text-xs bg-neutral-850 hover:bg-rose-955/25 border border-neutral-750 hover:border-rose-900 text-neutral-450 hover:text-rose-400 p-1.5 rounded-lg transition duration-150"
                        title="Excluir cultura do simulador"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <div className="flex items-center gap-1 bg-rose-950/30 border border-rose-900/50 p-1 rounded-lg">
                        <span className="text-[10px] text-rose-300 font-bold px-1">Excluir?</span>
                        <button
                          type="button"
                          onClick={() => handleDeletePreset(selectedPreset)}
                          className="text-[10px] bg-rose-600 hover:bg-rose-500 text-white font-bold px-1.5 py-0.5 rounded transition"
                        >
                          Sim
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowDeleteConfirm(false)}
                          className="text-[10px] bg-neutral-800 hover:bg-neutral-700 text-neutral-350 px-1.5 py-0.5 rounded transition"
                        >
                          Não
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Form de Criação de Preset */}
            {isCreatingPreset && (
              <form onSubmit={handleCreatePreset} className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-4 mb-4">
                <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5 border-b border-neutral-850 pb-2">
                  <Sprout className="w-4 h-4" /> Cadastrar Cultura Personalizada
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Nome Comercial</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Rúcula Folha Larga"
                      value={formNome}
                      onChange={(e) => setFormNome(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Espac. Fileiras (cm)</label>
                    <input
                      type="number"
                      required
                      min="5"
                      max="300"
                      value={formEspFileiras}
                      onChange={(e) => setFormEspFileiras(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Espac. Plantas (cm)</label>
                    <input
                      type="number"
                      required
                      min="5"
                      max="300"
                      value={formEspPlantas}
                      onChange={(e) => setFormEspPlantas(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Descrição / Dica de Ouro</label>
                  <input
                    type="text"
                    placeholder="Dica rápida para orientação agrária..."
                    value={formDescricao}
                    onChange={(e) => setFormDescricao(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white focus:border-emerald-500 outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsCreatingPreset(false)}
                    className="text-neutral-400 hover:text-white bg-neutral-800 text-xs px-3 py-1.5 rounded-lg border border-neutral-700 transition"
                  >
                    Descartar
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-1.5 rounded-lg transition-all duration-150"
                  >
                    Salvar Cultura
                  </button>
                </div>
              </form>
            )}

            {/* Form de Edição de Preset */}
            {isEditingPreset && (
              <form onSubmit={handleSaveEdit} className="bg-neutral-950 p-4 rounded-2xl border border-neutral-800 space-y-4 mb-4">
                <h4 className="text-sm font-bold text-amber-400 flex items-center gap-1.5 border-b border-neutral-850 pb-2">
                  <Edit3 className="w-4 h-4" /> Editar Cultura: {selectedPreset}
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Nome da Cultura</label>
                    <input
                      type="text"
                      required
                      value={formNome}
                      onChange={(e) => setFormNome(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Espac. Fileiras (cm)</label>
                    <input
                      type="number"
                      required
                      min="5"
                      value={formEspFileiras}
                      onChange={(e) => setFormEspFileiras(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-emerald-500 outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Espac. Plantas (cm)</label>
                    <input
                      type="number"
                      required
                      min="5"
                      value={formEspPlantas}
                      onChange={(e) => setFormEspPlantas(Math.max(1, Number(e.target.value)))}
                      className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-emerald-500 outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 text-[10px] uppercase font-bold mb-1">Orientação de Cultivo</label>
                  <input
                    type="text"
                    value={formDescricao}
                    onChange={(e) => setFormDescricao(e.target.value)}
                    className="w-full bg-neutral-900 border border-neutral-750 rounded-xl px-3 py-1.5 text-xs text-white focus:border-emerald-500 outline-none"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setIsEditingPreset(false)}
                    className="text-neutral-400 hover:text-white bg-neutral-800 text-xs px-3 py-1.5 rounded-lg border border-neutral-700 transition"
                  >
                    Descartar
                  </button>
                  <button
                    type="submit"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-4 py-1.5 rounded-lg transition-all"
                  >
                    Atualizar Cultura
                  </button>
                </div>
              </form>
            )}

            {/* Lista Horizontal de Cultura Presets */}
            <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1 py-1 scrollbar-thin scrollbar-thumb-neutral-800 scrollbar-track-transparent">
              {presets.map((cult) => (
                <button
                  key={cult.nome}
                  type="button"
                  onClick={() => handleApplyPreset(cult)}
                  className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all duration-150 ${
                    selectedPreset === cult.nome
                      ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10'
                      : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-800 hover:text-white hover:border-neutral-700'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Leaf className="w-3.5 h-3.5 shrink-0" />
                    {cult.nome}
                  </span>
                </button>
              ))}
              
              <button
                type="button"
                onClick={() => {
                  setSelectedPreset('Personalizado');
                }}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-all ${
                  selectedPreset === 'Personalizado'
                    ? 'bg-emerald-600 border-emerald-600 text-white shadow-md'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                ✏️ Outra Medida
              </button>
            </div>

            {/* Dica e de Informações Científicas Botânicas (Solicitado pelo produtor) */}
            {(() => {
              const activeCultInfo = presets.find(p => p.nome === selectedPreset) || inferirInformacoesCultura(selectedPreset || '');
              return (
                <div className="bg-neutral-950 border border-neutral-850 p-4 rounded-2.5xl space-y-3 relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 text-emerald-500/5 rotate-12 select-none pointer-events-none">
                    <Leaf className="w-24 h-24 stroke-[1.5]" />
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-[10px] pb-2.5 border-b border-neutral-900 relative z-10">
                    <div>
                      <span className="text-neutral-500 font-bold block uppercase tracking-wider mb-0.5">Família / Grupo Botânico</span>
                      <span className="text-emerald-400 font-extrabold text-xs">{activeCultInfo.grupo || 'Hortaliças Gerais'}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500 font-bold block uppercase tracking-wider mb-0.5 font-sans">Nome Científico</span>
                      <span className="text-yellow-400 font-extrabold text-xs italic font-mono">{activeCultInfo.nomeCientifico || 'Spp.'}</span>
                    </div>
                  </div>
                  <div className="text-xs text-neutral-305 relative z-10">
                    <span className="text-emerald-400 font-bold font-mono text-[10px] uppercase tracking-wider mr-1 bg-emerald-500/10 px-1.5 py-0.5 rounded">Guia de Plantio</span>
                    <span className="italic text-neutral-300">"{activeCultInfo.descricao || currentDesc}"</span>
                  </div>
                </div>
              );
            })()}
          </div>

          {/* Slider Medidas do Canteiro */}
          <div className="space-y-3">
            <label className="block text-emerald-400 text-xs font-bold uppercase tracking-wider">
              2. Medidas Físicas do Canteiro para Simular
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-neutral-950 p-4 rounded-2xl border border-neutral-850">
              <div>
                <label className="block text-neutral-400 text-[11px] font-medium mb-1.5 flex justify-between">
                  <span>Comprimento Útil</span>
                  <span className="text-emerald-400 font-bold font-mono">{comprimento}m</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="range"
                    step="0.5"
                    min="1"
                    max="100"
                    value={comprimento}
                    onChange={(e) => setComprimento(Math.max(0.5, Number(e.target.value)))}
                    className="w-full accent-emerald-500 cursor-ew-resize bg-neutral-800 h-1 rounded-lg border-none"
                  />
                  <input
                    type="number"
                    step="0.1"
                    value={comprimento}
                    onChange={(e) => setComprimento(Math.max(0.1, Number(e.target.value)))}
                    className="w-16 text-center bg-neutral-900 border border-neutral-800 text-xs py-0.5 text-white rounded font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-400 text-[11px] font-medium mb-1.5 flex justify-between">
                  <span>Largura Útil</span>
                  <span className="text-emerald-400 font-bold font-mono">{largura}m</span>
                </label>
                <div className="flex gap-2">
                  <input
                    type="range"
                    step="0.1"
                    min="0.4"
                    max="5"
                    value={largura}
                    onChange={(e) => setLargura(Math.max(0.1, Number(e.target.value)))}
                    className="w-full accent-emerald-500 cursor-ew-resize bg-neutral-800 h-1 rounded-lg border-none"
                  />
                  <input
                    type="number"
                    step="0.05"
                    value={largura}
                    onChange={(e) => setLargura(Math.max(0.05, Number(e.target.value)))}
                    className="w-16 text-center bg-neutral-900 border border-neutral-800 text-xs py-0.5 text-white rounded font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Slider Medidas de Espaçamento */}
          <div className="space-y-3">
            <label className="block text-emerald-400 text-xs font-bold uppercase tracking-wider">
              3. Espaçamentos entre Plantio (Customizar)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl">
                <label className="block text-neutral-400 text-[11px] font-semibold uppercase tracking-wider mb-2">
                  Entre Fileiras (cm)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5"
                    max="150"
                    value={espacamentoFileiras}
                    onChange={(e) => {
                      setSelectedPreset('Personalizado');
                      setEspacamentoFileiras(Number(e.target.value));
                    }}
                    className="flex-1 accent-emerald-500 bg-neutral-800 h-1 rounded-lg"
                  />
                  <div className="relative w-20 shrink-0">
                    <input
                      type="number"
                      min="5"
                      value={espacamentoFileiras}
                      onChange={(e) => {
                        setSelectedPreset('Personalizado');
                        setEspacamentoFileiras(Math.max(1, Number(e.target.value)));
                      }}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white text-center font-mono focus:border-emerald-500 outline-none"
                    />
                    <span className="absolute right-1 text-[9px] text-neutral-500 top-1/2 -translate-y-1/2">cm</span>
                  </div>
                </div>
              </div>

              <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-2xl">
                <label className="block text-neutral-400 text-[11px] font-semibold uppercase tracking-wider mb-2">
                  Entre Plantas na Fileira (cm)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min="5"
                    max="150"
                    value={espacamentoPlantas}
                    onChange={(e) => {
                      setSelectedPreset('Personalizado');
                      setEspacamentoPlantas(Number(e.target.value));
                    }}
                    className="flex-1 accent-emerald-500 bg-neutral-800 h-1 rounded-lg"
                  />
                  <div className="relative w-20 shrink-0">
                    <input
                      type="number"
                      min="5"
                      value={espacamentoPlantas}
                      onChange={(e) => {
                        setSelectedPreset('Personalizado');
                        setEspacamentoPlantas(Math.max(1, Number(e.target.value)));
                      }}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2 py-1 text-xs text-white text-center font-mono focus:border-emerald-500 outline-none"
                    />
                    <span className="absolute right-1 text-[9px] text-neutral-500 top-1/2 -translate-y-1/2">cm</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lado Direito - Diagnóstico, Fórmulas e Ações */}
        <div className="lg:col-span-5 flex flex-col justify-between">
          <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-5 mb-5 space-y-5">
            <div className="flex items-center gap-1.5 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-yellow-400 text-xs font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-yellow-400 shrink-0" />
              Resultado da Projeção de Mudas
            </div>

            {/* Exibição da Área de Simulação */}
            <div className="bg-neutral-900 border border-neutral-800/80 rounded-xl p-4 flex items-center justify-between">
              <div>
                <span className="text-neutral-400 text-xs block">Área Útil do Canteiro</span>
                <span className="text-2xl font-black text-white font-mono">{area} m²</span>
              </div>
              <div className="bg-neutral-800 border border-neutral-700 text-neutral-300 px-2.5 py-1 rounded-lg text-xs font-mono font-bold">
                {largura}m × {comprimento}m
              </div>
            </div>

            {/* Comparativo de Resultados */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl text-center flex flex-col justify-between relative overflow-hidden group hover:border-emerald-500/40 transition duration-300">
                <div className="absolute right-0 top-0 w-8 h-8 bg-emerald-500/5 rounded-full blur flex items-center justify-center text-[10px]" />
                <span className="text-emerald-450 text-[10px] uppercase font-bold block mb-1">Cálculo Realista</span>
                <span className="text-3xl font-black text-white block my-1 font-mono">{totalRealista}</span>
                <span className="text-[9px] text-neutral-400 block px-1">recomenda {numFileiras} fileira(s) × {numPlantasPorFileira} plantas</span>
                <span className="text-[10px] text-emerald-300 bg-emerald-900/30 font-semibold rounded px-1.5 py-0.5 inline-block font-mono mt-2">
                  {densidadeRealista} mudas/m²
                </span>
              </div>

              <div className="bg-neutral-900 border border-neutral-800 p-4 rounded-xl text-center flex flex-col justify-between relative overflow-hidden group hover:border-yellow-500/40 transition-all duration-300">
                <div className="absolute right-0 top-0 w-8 h-8 bg-yellow-500/5 rounded-full blur flex items-center justify-center text-[10px]" />
                <span className="text-yellow-400 text-[10px] uppercase font-bold block mb-1">Limite Agronômico</span>
                <span className="text-3xl font-black text-neutral-200 block my-1 font-mono">{totalTeorico}</span>
                <span className="text-[9px] text-neutral-400 block px-1">padrão estrito sob grade matemática</span>
                <span className="text-[10px] text-yellow-300 bg-yellow-950/30 border border-yellow-900/30 font-semibold rounded px-1.5 py-0.5 inline-block font-mono mt-2">
                  {Math.round(densidadeTeorica)} mudas/m²
                </span>
              </div>
            </div>

            {/* Orientação Agrotecnológica */}
            <div className="text-neutral-350 text-[11px] bg-neutral-900/40 p-3 rounded-xl leading-relaxed border border-neutral-850/60">
              <div className="flex gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white text-xs">Por que o Cálculo Realista é recomendado?</p>
                  <p className="text-neutral-400 mt-0.5 text-[11px]">
                    Evita perdas de mudas nas bordas do canteiro. Com uma largura de {largura}m, o arranjo distribui perfeitamente <strong>{numFileiras} fileira(s)</strong>, mantendo as plantas saudáveis, arejadas e protegidas de fungos.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Integração com Canteiros Reais (AQUI ESTÁ A PODEROSA OPÇÃO DE APLICAR) */}
          <div className="bg-neutral-950 border border-neutral-850 rounded-2xl p-5 space-y-4">
            <span className="block text-emerald-400 text-xs font-bold uppercase tracking-wider">
              4. Ações de Integração com Canteiros Reais
            </span>

            {/* OPÇÃO A: Aplicar em Canteiro Existente */}
            {canteiros.length > 0 ? (
              <div className="space-y-2.5 pt-1">
                <label className="block text-neutral-300 text-[11px] font-medium">
                  Aplicar este cálculo de mudas a um canteiro existente:
                </label>
                <div className="flex gap-2">
                  <select
                    value={targetCanteiroId}
                    onChange={(e) => setTargetCanteiroId(e.target.value)}
                    className="flex-1 bg-neutral-900 border border-neutral-800 text-xs rounded-xl px-3 py-2 text-white outline-none focus:border-emerald-500"
                  >
                    <option value="">-- Selecionar Canteiro --</option>
                    {canteiros.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.nome} ({c.area}m² - {c.cultura || 'Sem cultura'})
                      </option>
                    ))}
                  </select>
                  
                  <button
                    onClick={handleApplyToCanteiro}
                    disabled={!targetCanteiroId}
                    className="text-xs bg-neutral-800 hover:bg-neutral-750 border border-neutral-700 hover:border-emerald-700 disabled:opacity-40 disabled:hover:bg-neutral-800 disabled:hover:border-neutral-700 px-3.5 py-2 rounded-xl text-neutral-200 hover:text-white transition flex items-center gap-1 font-bold shrink-0 focus:outline-none"
                    title="Transferir parâmetros de cultivo ao canteiro físico selecionado"
                  >
                    <FolderInput className="w-4 h-4" />
                    <span>Aplicar</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-neutral-500 text-[10px] leading-snug">
                Nenhum canteiro físico cadastrado ainda para carregar densidades integradas de simulação.
              </p>
            )}

            {/* OPÇÃO B: Criar Canteiro Baseado na Medidas do Simulado */}
            <div className="pt-3 border-t border-neutral-850 flex justify-between items-center flex-wrap gap-2">
              <span className="text-[10px] text-neutral-400 max-w-[14rem]">
                Gostou das medidas simuladas? Crie o canteiro físico na horta agora:
              </span>
              <button
                onClick={handleMakeNewCanteiro}
                className="bg-emerald-600 hover:bg-emerald-500 hover:scale-102 text-white font-extrabold text-xs px-4 py-2.5 rounded-xl transition-all shadow-sm flex items-center gap-1.5 focus:outline-none"
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Salvar Canteiro Novo</span>
              </button>
            </div>

            {/* Alerta de Sucesso */}
            {isApplySuccess && (
              <div className="bg-emerald-900/30 border border-emerald-500 text-emerald-300 text-xs px-3 py-2 rounded-xl text-center font-bold flex items-center justify-center gap-2 duration-300 mt-2 animate-pulse">
                <Check className="w-4 h-4" /> Parâmetros de plantio sincronizados com sucesso!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
