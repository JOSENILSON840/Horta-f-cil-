/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { Plus, Trash2, Edit, Camera, Upload, Ruler, Grid, Sparkles, HelpCircle, Sprout } from 'lucide-react';
import { Canteiro, CULTURAS_PRESETS, CulturaPreset, DIGICIONARIO_PLANTAS, inferirInformacoesCultura } from '../types';
import CameraCapture from './CameraCapture';
import { compressImage } from '../utils/imageCompressor';

interface CanteirosSectionProps {
  canteiros: Canteiro[];
  onAddCanteiro: (canteiro: Omit<Canteiro, 'id' | 'createdAt'>) => void;
  onUpdateCanteiro: (canteiro: Canteiro) => void;
  onDeleteCanteiro: (id: string) => void;
  presets: CulturaPreset[];
  onRestoreDefaultSectors?: () => void;
}

export default function CanteirosSection({
  canteiros,
  onAddCanteiro,
  onUpdateCanteiro,
  onDeleteCanteiro,
  presets,
  onRestoreDefaultSectors,
}: CanteirosSectionProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCanteiro, setEditingCanteiro] = useState<Canteiro | null>(null);
  const [deletingCanteiroId, setDeletingCanteiroId] = useState<string | null>(null);

  // Form Fields
  const [nome, setNome] = useState('');
  const [comprimento, setComprimento] = useState<number>(10);
  const [largura, setLargura] = useState<number>(1.2);
  const [cultura, setCultura] = useState('Alface (Sativa)');
  const [culturaCustomizada, setCulturaCustomizada] = useState('');
  const [plantasPorM2, setPlantasPorM2] = useState<number>(16);
  const [fotoUrl, setFotoUrl] = useState<string>('');
  const [observacoes, setObservacoes] = useState('');
  const [setor, setSetor] = useState('Setor 1');

  // Filtro de Setores ativo na visualização (Setor 1 por padrão para melhor organização do fluxo)
  const [selectedSector, setSelectedSector] = useState<'TODOS' | 'Setor 1' | 'Setor 2' | 'Setor 3' | 'Setor 4'>('Setor 1');

  // Camera State
  const [isCameraActive, setIsCameraActive] = useState(false);

  // Calcula área em tempo real
  const areaCalculada = Number((comprimento * largura).toFixed(2));
  const totalPlantasEstimado = Math.round(areaCalculada * plantasPorM2);

  const handleEditClick = (cant: Canteiro) => {
    setEditingCanteiro(cant);
    setNome(cant.nome);
    setComprimento(cant.comprimento);
    setLargura(cant.largura);
    
    // Identifica se a cultura está na lista de presets oficiais ou personalizados
    const foundPreset = presets.find(p => p.nome === cant.cultura);
    if (foundPreset) {
      setCultura(cant.cultura || '');
      setCulturaCustomizada('');
    } else {
      setCultura('Personalizado');
      setCulturaCustomizada(cant.cultura || '');
    }

    setPlantasPorM2(cant.plantasPorM2);
    setFotoUrl(cant.fotoUrl || '');
    setObservacoes(cant.observacoes || '');
    setSetor(cant.setor || 'Setor 1');
    setIsFormOpen(true);
  };

  const handleOpenNewForm = () => {
    setEditingCanteiro(null);
    setNome(`Canteiro ${canteiros.length + 1}`);
    setComprimento(10);
    setLargura(1.2);
    const defaultPreset = presets[0]?.nome || 'Alface (Sativa)';
    setCultura(defaultPreset);
    setCulturaCustomizada('');
    setPlantasPorM2(presets[0]?.plantasPorM2 || 16);
    setFotoUrl('');
    setObservacoes('');
    setSetor(selectedSector !== 'TODOS' ? selectedSector : 'Setor 1');
    setIsFormOpen(true);
  };

  const handlePresetSelect = (presetName: string) => {
    if (presetName === 'Personalizado') {
      setCultura('Personalizado');
      setCulturaCustomizada('');
      setPlantasPorM2(10);
    } else {
      const preset = presets.find(p => p.nome === presetName);
      if (preset) {
        setCultura(preset.nome);
        setPlantasPorM2(preset.plantasPorM2);
        setCulturaCustomizada('');
      } else {
        setCultura(presetName);
      }
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressed = await compressImage(file);
      setFotoUrl(compressed);
    } catch (err) {
      console.error('Erro ao ler ou comprimir imagem:', err);
      alert('Erro ao processar imagem. Verifique se o arquivo está no formato correto (JPG, PNG).');
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;

    const finalCultura = cultura === 'Personalizado' ? (culturaCustomizada.trim() || 'Outra') : cultura;

    const data = {
      nome,
      comprimento,
      largura,
      area: areaCalculada,
      cultura: finalCultura,
      plantasPorM2,
      totalPlantasEstimado,
      fotoUrl,
      setor,
      observacoes,
    };

    if (editingCanteiro) {
      onUpdateCanteiro({
        ...editingCanteiro,
        ...data,
      });
    } else {
      onAddCanteiro(data);
    }

    setIsFormOpen(false);
    setEditingCanteiro(null);
  };

  return (
    <div className="space-y-6 text-neutral-100">
      {/* Top action header */}
      <div className="flex justify-between items-center bg-neutral-900 p-5 sm:p-6 rounded-3xl border border-neutral-800 shadow-sm flex-wrap gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white">Cadastro e Controle de Canteiros</h2>
          <p className="text-neutral-400 text-xs mt-0.5">Cadastre com medidas reais em m² e densidade agrícola</p>
        </div>
        <button
          onClick={handleOpenNewForm}
          id="btn-novocanteiro"
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold px-5 py-3 rounded-2xl flex items-center gap-2 shadow-md shadow-emerald-600/10 active:scale-95 transition-all duration-150 focus:outline-none"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Canteiro</span>
        </button>
      </div>

      {/* Controle de Setores (Filtro e Ações em Massa) */}
      <div className="bg-neutral-900 rounded-3xl p-5 sm:p-6 border border-neutral-800 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Grid className="w-4 h-4 text-emerald-450" />
              Setores de Produção da Horta
            </h3>
            <p className="text-neutral-450 text-[11px] mt-0.5">Visualize e controle sua horta organizada nos 4 setores cadastrados com 30 canteiros cada</p>
          </div>

          {onRestoreDefaultSectors && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Esta ação irá carregar exatamente 30 canteiros de alta produtividade agrícola para cada um dos 4 setores (Setor 1, Setor 2, Setor 3, Setor 4), totalizando 120 canteiros. Deseja prosseguir com o preenchimento em massa?")) {
                  onRestoreDefaultSectors();
                  setSelectedSector('Setor 1');
                }
              }}
              className="bg-neutral-950 border border-neutral-800 hover:border-emerald-500/40 text-emerald-400 hover:text-emerald-300 text-xs px-4 py-2.5 rounded-xl transition duration-150 flex items-center justify-center gap-1.5 font-bold cursor-pointer select-none"
            >
              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
              <span>Gerar 30 Canteiros por Setor (120 Total)</span>
            </button>
          )}
        </div>

        {/* Grid de Pílulas de Filtro */}
        <div className="flex flex-wrap gap-2 pt-3 border-t border-neutral-800/65">
          {(['TODOS', 'Setor 1', 'Setor 2', 'Setor 3', 'Setor 4'] as const).map((sec) => {
            const count = sec === 'TODOS' 
              ? canteiros.length 
              : canteiros.filter(c => (c.setor || 'Setor 1') === sec).length;

            const isSelected = selectedSector === sec;

            return (
              <button
                key={sec}
                type="button"
                onClick={() => setSelectedSector(sec)}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition flex items-center gap-2 cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/10'
                    : 'bg-neutral-950 border border-neutral-800 hover:border-neutral-750 text-neutral-400 hover:text-white'
                }`}
              >
                <span>{sec === 'TODOS' ? '🌐 Todos os Setores' : sec}</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono font-extrabold ${
                  isSelected ? 'bg-emerald-700 text-white' : 'bg-neutral-900 text-neutral-450'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Dialog overlay */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md overflow-y-auto">
          <div className="bg-neutral-900 rounded-3xl border border-neutral-800 w-full max-w-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-neutral-800 flex justify-between items-center bg-neutral-950">
              <h3 className="font-extrabold text-white text-lg">
                {editingCanteiro ? `Editar: ${editingCanteiro.nome}` : 'Cadastrar Novo Canteiro'}
              </h3>
              <button
                onClick={() => setIsFormOpen(false)}
                className="text-neutral-350 hover:text-white font-semibold px-3 py-1.5 rounded-xl bg-neutral-850 hover:bg-neutral-800 text-xs transition border border-neutral-750 focus:outline-none"
              >
                Cancelar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
              {/* Nome e Setor do canteiro */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                    Identificação / Nome do Canteiro *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Canteiro A1 - Sul de Alfaces"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white font-medium focus:border-emerald-500 focus:ring-4 focus:ring-emerald-555/10 outline-none"
                    id="form-canteiro-nome"
                  />
                </div>
                <div>
                  <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                    Setor do Canteiro *
                  </label>
                  <select
                    value={setor}
                    onChange={(e) => setSetor(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-4 py-2.5 text-sm text-white font-medium focus:border-emerald-500 outline-none"
                    id="form-canteiro-setor"
                  >
                    <option value="Setor 1" className="bg-neutral-900 text-white">Setor 1</option>
                    <option value="Setor 2" className="bg-neutral-900 text-white">Setor 2</option>
                    <option value="Setor 3" className="bg-neutral-900 text-white">Setor 3</option>
                    <option value="Setor 4" className="bg-neutral-900 text-white">Setor 4</option>
                  </select>
                </div>
              </div>

              {/* Medidas de m² */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-neutral-950 rounded-2xl border border-neutral-850/60">
                <div>
                  <label className="block text-neutral-400 text-xs font-medium mb-1">
                    Comprimento (m)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={comprimento}
                      onChange={(e) => setComprimento(Math.max(0.1, Number(e.target.value)))}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white font-medium font-mono focus:border-emerald-500 outline-none"
                      id="form-canteiro-comprimento"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 font-mono">m</span>
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-400 text-xs font-medium mb-1">
                    Largura (m)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.05"
                      min="0.05"
                      required
                      value={largura}
                      onChange={(e) => setLargura(Math.max(0.01, Number(e.target.value)))}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white font-medium font-mono focus:border-emerald-500 outline-none"
                      id="form-canteiro-largura"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500 font-mono">m</span>
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-450 text-xs font-medium mb-1">
                    Área Total Gerada
                  </label>
                  <div className="w-full bg-emerald-950/20 border border-emerald-900/40 rounded-xl px-3 py-2 text-sm text-emerald-300 font-bold font-mono">
                    {areaCalculada} m²
                  </div>
                </div>
              </div>

              {/* Cultura e Densidade */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                    Cultura Plantada / Destinada
                  </label>
                  <select
                    value={presets.some(p => p.nome === cultura) ? cultura : 'Personalizado'}
                    onChange={(e) => handlePresetSelect(e.target.value)}
                    className="w-full border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white font-medium focus:border-emerald-500 outline-none bg-neutral-950"
                    id="form-canteiro-cultura"
                  >
                    {presets.map((p) => (
                      <option key={p.nome} value={p.nome} className="bg-neutral-900 text-white">
                        {p.nome}
                      </option>
                    ))}
                    <option value="Personalizado" className="bg-neutral-900 text-white">Outra / Personalizada</option>
                  </select>
                  
                  {cultura === 'Personalizado' && (
                    <div className="mt-3">
                      <label className="block text-neutral-450 text-[10px] uppercase font-bold mb-1">
                        Nome da Planta Customizada *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ex: Rúcula, Abobrinha, Pimentão, etc."
                        value={culturaCustomizada}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCulturaCustomizada(val);
                          // Tenta inferir as informações de espaçamento e preencher a densidade!
                          const info = inferirInformacoesCultura(val);
                          const normalized = val.toLowerCase().trim();
                          const matchedKey = Object.keys(DIGICIONARIO_PLANTAS).find(k => normalized.includes(k) || k.includes(normalized));
                          if (matchedKey) {
                            const matchObj = DIGICIONARIO_PLANTAS[matchedKey];
                            const aproxM2 = Number((10000 / (matchObj.espFileiras * matchObj.espPlantas)).toFixed(1));
                            setPlantasPorM2(aproxM2);
                          }
                        }}
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                    Densidade (Plantas por m²)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0.1"
                      step="0.1"
                      required
                      value={plantasPorM2}
                      onChange={(e) => setPlantasPorM2(Math.max(0.1, Number(e.target.value)))}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2.5 text-sm text-white font-medium font-mono focus:border-emerald-500 outline-none"
                      id="form-canteiro-plantasporm2"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-neutral-500">por m²</span>
                  </div>
                </div>
              </div>

              {/* Ficha Técnica Agronômica Detalhada */}
              {(() => {
                const nomeFinal = cultura === 'Personalizado' ? culturaCustomizada : cultura;
                if (!nomeFinal || nomeFinal.trim() === '' || nomeFinal === 'Personalizado') return null;

                const activePreset = presets.find(p => p.nome === nomeFinal);
                const infoClassificacao = activePreset 
                  ? { grupo: activePreset.grupo, nomeCientifico: activePreset.nomeCientifico, descricao: activePreset.descricao }
                  : inferirInformacoesCultura(nomeFinal);

                return (
                  <div className="p-4 bg-emerald-950/10 border border-emerald-900/30 rounded-2xl">
                    <div className="flex items-center justify-between border-b border-emerald-900/20 pb-2 mb-2">
                      <span className="text-[10px] text-emerald-400 uppercase font-black tracking-wider flex items-center gap-1.5">
                        <Sprout className="w-4 h-4" /> Informações Detalhadas da Planta
                      </span>
                      <span className="text-[9px] bg-emerald-900/30 text-emerald-300 border border-emerald-800/40 px-2 py-0.5 rounded font-mono font-bold">
                        Ficha Técnica
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs mt-1">
                      <div className="bg-neutral-950/40 p-2.5 rounded-xl border border-neutral-850/50">
                        <span className="text-[10px] text-neutral-455 uppercase block font-semibold mb-0.5">Grupo Botânico</span>
                        <span className="text-white font-bold">{infoClassificacao.grupo}</span>
                      </div>
                      <div className="bg-neutral-950/40 p-2.5 rounded-xl border border-neutral-850/50">
                        <span className="text-[10px] text-neutral-455 uppercase block font-semibold mb-0.5">Nome Científico</span>
                        <span className="text-yellow-400 font-bold italic font-mono">{infoClassificacao.nomeCientifico}</span>
                      </div>
                    </div>
                    {infoClassificacao.descricao && (
                      <p className="text-[11px] text-neutral-350 mt-2.5 leading-relaxed bg-neutral-950/20 p-2 rounded-xl border border-neutral-850/30">
                        {infoClassificacao.descricao}
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* Resumo Densidade Estimada */}
              <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-850 flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span className="text-neutral-300 text-xs">Cálculo estimado baseado na área:</span>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-white font-mono">
                    ~{totalPlantasEstimado} plantas
                  </span>
                  <span className="block text-[10px] text-neutral-400">ideal para o canteiro</span>
                </div>
              </div>

              {/* Upload ou Foto */}
              <div>
                <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-2">
                  Foto do Canteiro (Opcional)
                </label>

                {fotoUrl ? (
                  <div className="relative rounded-2xl overflow-hidden border border-neutral-800 h-48 bg-neutral-950 group">
                    <img src={fotoUrl} alt="Visualização do canteiro" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition duration-150 flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setFotoUrl('')}
                        className="bg-rose-600 text-white rounded-lg px-3 py-1.5 text-xs font-semibold hover:bg-rose-500"
                      >
                        Remover Foto
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setIsCameraActive(true)}
                      className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-emerald-550 rounded-2xl bg-neutral-950 hover:bg-neutral-900 transition text-neutral-450 group"
                      id="btn-form-tirar-foto"
                    >
                      <Camera className="w-6 h-6 mb-2 text-neutral-500 group-hover:text-emerald-400 transition" />
                      <span className="text-xs font-bold text-neutral-300 leading-normal">Tirar foto agora</span>
                      <span className="text-[10px] text-neutral-500">usa sua webcam ou celular</span>
                    </button>

                    <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-neutral-800 hover:border-emerald-550 rounded-2xl bg-neutral-950 hover:bg-neutral-900 transition cursor-pointer text-neutral-450 group">
                      <Upload className="w-6 h-6 mb-2 text-neutral-500 group-hover:text-emerald-400 transition" />
                      <span className="text-xs font-bold text-neutral-300 leading-normal">Fazer Upload de Imagem</span>
                      <span className="text-[10px] text-neutral-500">PNG, JPG de até 5MB</span>
                      <input
                        type="file"
                        accept="image/png, image/jpeg"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}
              </div>

              {/* Observações */}
              <div>
                <label className="block text-emerald-450 text-xs font-bold uppercase tracking-wider mb-1.5">
                  Observações de Cultivo ou Mudas
                </label>
                <textarea
                  rows={2}
                  placeholder="Ex: Utilizar irrigação por gotejamento por 20 minutos de manhã."
                  value={observacoes}
                  onChange={(e) => setObservacoes(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-sm text-white focus:border-emerald-500 outline-none"
                />
              </div>

              {/* Submit panel */}
              <div className="pt-4 border-t border-neutral-800 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-neutral-850 text-neutral-400 hover:bg-neutral-800 text-sm font-semibold transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  id="form-canteiro-salvar"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-sm transition-all focus:outline-none"
                >
                  Salvar Canteiro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Câmera modal trigger */}
      {isCameraActive && (
        <CameraCapture
          onCapture={(base64) => {
            setFotoUrl(base64);
            setIsCameraActive(false);
          }}
          onClose={() => setIsCameraActive(false)}
        />
      )}

      {/* Lista de canteiros */}
      {canteiros.length === 0 ? (
        <div className="bg-neutral-900 rounded-3xl p-12 text-center border border-neutral-800 shadow-xs max-w-lg mx-auto">
          <div className="w-16 h-16 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4">
            <Grid className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-white mb-1">Nenhum canteiro cadastrado</h3>
          <p className="text-neutral-450 text-sm mb-6 leading-relaxed">
            Cadastre os canteiros da sua horta especificando largura e comprimento para mapear as áreas em m² e obter cálculos automáticos de plantas por setor.
          </p>
          <button
            onClick={handleOpenNewForm}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 px-6 rounded-xl text-sm transition"
          >
            Cadastrar Primeiro Canteiro
          </button>
        </div>
      ) : (() => {
        const filtered = canteiros.filter((cant) => {
          if (selectedSector === 'TODOS') return true;
          return (cant.setor || 'Setor 1') === selectedSector;
        });

        if (filtered.length === 0) {
          return (
            <div className="bg-neutral-900 rounded-3xl p-12 text-center border border-neutral-800 shadow-xs max-w-lg mx-auto">
              <div className="w-15 h-15 bg-neutral-950 border border-neutral-800 rounded-full flex items-center justify-center text-emerald-400 mx-auto mb-4">
                <Grid className="w-7 h-7" />
              </div>
              <h3 className="font-extrabold text-white mb-1">Nenhum canteiro neste setor</h3>
              <p className="text-neutral-450 text-xs mb-6 leading-relaxed">
                Não há canteiros cadastrados para o <strong>{selectedSector}</strong>. Você pode mudar de setor nas abas acima ou cadastrar um novo canteiro diretamente para este setor.
              </p>
              <button
                onClick={() => {
                  setSetor(selectedSector !== 'TODOS' ? selectedSector : 'Setor 1');
                  setIsFormOpen(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2 px-5 rounded-xl text-xs transition"
              >
                Cadastrar Canteiro no {selectedSector}
              </button>
            </div>
          );
        }

        return (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((cant) => {
              // Tenta resgatar as informações completas do banco de presets dinâmicos ou do dicionário
              const activePreset = presets.find(p => p.nome === cant.cultura);
              const infoPlanta = activePreset 
                ? { grupo: activePreset.grupo, nomeCientifico: activePreset.nomeCientifico, descricao: activePreset.descricao }
                : inferirInformacoesCultura(cant.cultura || '');

              return (
                <div
                  key={cant.id}
                  className="bg-neutral-900 rounded-3xl overflow-hidden border border-neutral-800 shadow-xs flex flex-col hover:border-neutral-700 transition-all duration-200 group"
                  id={`canteiro-card-${cant.id}`}
                >
                  {/* Card Photo / Aspect Banner */}
                  <div className="h-44 bg-neutral-950 border-b border-neutral-850 relative overflow-hidden shrink-0">
                    {cant.fotoUrl ? (
                      <img src={cant.fotoUrl} alt={cant.nome} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-emerald-500/80 p-4">
                        <Grid className="w-12 h-12 stroke-[1.2] mb-1.5 opacity-80" />
                        <span className="text-[11px] font-semibold tracking-wider uppercase text-neutral-455">Visual do Canteiro</span>
                      </div>
                    )}
                    {/* Area Tag */}
                    <span className="absolute bottom-3 left-3 bg-neutral-950/90 text-white backdrop-blur-xs font-mono px-2.5 py-1 rounded-lg text-xs font-extrabold flex items-center gap-1.5 border border-neutral-800">
                      <Ruler className="w-3.5 h-3.5 text-emerald-455" />
                      <span>{cant.area} m²</span>
                    </span>
                    
                    {/* Cultura Tag */}
                    {cant.cultura && (
                      <span className="absolute top-3 right-3 bg-gradient-to-r from-emerald-600 to-emerald-500 border border-emerald-400/30 text-white px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm flex items-center gap-1 leading-none">
                        <Sparkles className="w-3 h-3 text-yellow-300" />
                        <span>{cant.cultura}</span>
                      </span>
                    )}

                    {/* Sector Identifier Badge */}
                    <span className="absolute bottom-3 right-3 bg-neutral-950/90 text-[10px] text-emerald-300 border border-emerald-900/40 font-mono font-bold px-2 py-0.5 rounded-md">
                      {cant.setor || 'Setor 1'}
                    </span>
                  </div>

                  {/* Informações */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-extrabold text-white text-base leading-snug group-hover:text-emerald-400 transition">
                        {cant.nome}
                      </h3>
                      
                      {/* Dimensões */}
                      <span className="text-[11px] tracking-wide text-neutral-400 block font-medium mt-0.5">
                        Medidas: {cant.largura}m largura &times; {cant.comprimento}m comprimento
                      </span>

                      {/* Informações Botânicas Estendidas (Solicitado pelo produtor) */}
                      {cant.cultura && (
                        <div className="mt-3 bg-neutral-950/80 border border-neutral-850 p-3 rounded-2xl space-y-1.5">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-neutral-455 font-bold uppercase tracking-wide">Morfologia / Grupo</span>
                            <span className="text-emerald-400 font-extrabold">{infoPlanta.grupo}</span>
                          </div>
                          <div className="flex justify-between items-center text-[10px] border-t border-neutral-900 pt-1.5">
                            <span className="text-neutral-455 font-bold uppercase tracking-wide">Nome Científico</span>
                            <span className="text-yellow-400 font-extrabold italic font-mono">{infoPlanta.nomeCientifico}</span>
                          </div>
                          {infoPlanta.descricao && (
                            <div className="text-[10px] text-neutral-400 border-t border-neutral-900 pt-1.5 leading-relaxed">
                              {infoPlanta.descricao}
                            </div>
                          )}
                        </div>
                      )}

                      {/* Detalhes de Densidade */}
                      <div className="mt-4 grid grid-cols-2 gap-3 bg-neutral-950 p-2.5 rounded-xl border border-neutral-850/80 text-center">
                        <div>
                          <span className="text-[10px] text-neutral-455 uppercase block font-semibold font-sans">Densidade</span>
                          <span className="text-sm font-bold text-white font-mono">
                            {cant.plantasPorM2} <span className="text-[10px] text-neutral-500 font-normal">/ m²</span>
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-neutral-455 uppercase block font-semibold font-sans">Capacidade</span>
                          <span className="text-sm font-bold text-yellow-400 font-mono">
                            ~{cant.totalPlantasEstimado} <span className="text-[10px] text-yellow-500/70 font-normal font-sans">plantas</span>
                          </span>
                        </div>
                      </div>

                      {cant.observacoes && (
                        <p className="text-[11px] text-neutral-350 mt-3 line-clamp-2 bg-neutral-950/45 p-2 rounded-lg border border-neutral-850 leading-relaxed italic">
                          "{cant.observacoes}"
                        </p>
                      )}
                    </div>

                    {/* Ações */}
                    <div className="mt-5 pt-3 border-t border-neutral-850 flex justify-between items-center bg-transparent">
                      <span className="text-[10px] text-neutral-500 font-medium">
                        Cadastrado: {new Date(cant.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                      
                      <div className="flex gap-1.5">
                        {/* Botão de Editar */}
                        <button
                          onClick={() => handleEditClick(cant)}
                          id={`edit-canteiro-${cant.id}`}
                          className="p-1.5 rounded-lg border border-neutral-800 hover:border-neutral-700 bg-neutral-950 text-neutral-400 hover:text-white transition duration-150"
                          title="Editar Canteiro"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        {/* Botão de Excluir */}
                        {deletingCanteiroId !== cant.id ? (
                          <button
                            onClick={() => setDeletingCanteiroId(cant.id)}
                            id={`delete-canteiro-${cant.id}`}
                            className="p-1.5 rounded-lg border border-neutral-800 hover:border-rose-900 bg-neutral-950 text-neutral-400 hover:text-rose-455 transition cursor-pointer"
                            title="Excluir Canteiro"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 bg-rose-950/40 border border-rose-900/45 p-1 rounded-lg">
                            <span className="text-[9px] text-rose-350 font-bold px-1 select-none">Excluir?</span>
                            <button
                              onClick={() => {
                                onDeleteCanteiro(cant.id);
                                setDeletingCanteiroId(null);
                              }}
                              className="bg-rose-600 hover:bg-rose-500 text-white font-bold text-[9px] px-1.5 py-0.5 rounded cursor-pointer transition-all"
                            >
                              Sim
                            </button>
                            <button
                              onClick={() => setDeletingCanteiroId(null)}
                              className="bg-neutral-850 hover:bg-neutral-800 text-neutral-350 text-[9px] px-1.5 py-0.5 rounded cursor-pointer transition-all"
                            >
                              Não
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        );
      })()}
    </div>
  );
}
