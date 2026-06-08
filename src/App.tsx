/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Grid,
  Shield,
  Users,
  Calculator,
  Sprout,
  User,
  Heart,
  FileSpreadsheet,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

import { Canteiro, Manejo, Funcionario, RegistroDiaria, CulturaPreset, CULTURAS_PRESETS } from './types';
import DashboardSection from './components/DashboardSection';
import CanteirosSection from './components/CanteirosSection';
import ManejosSection from './components/ManejosSection';
import FuncionariosSection from './components/FuncionariosSection';
import CalculadoraPlantio from './components/CalculadoraPlantio';

// Dados iniciais e demonstrativos padrão para a horta vir viva e polida
const generateDefaultCanteiros = (): Canteiro[] => {
  const list: Canteiro[] = [];
  const culturas = [
    { nome: 'Alface (Sativa)', plantasPorM2: 16, largura: 1.2, comprimento: 10, obs: 'Irrigação diária por gotejamento.' },
    { nome: 'Tomate', plantasPorM2: 2.5, largura: 1.5, comprimento: 12, obs: 'Cuidado redobrado com tutoramento de bambu.' },
    { nome: 'Cenoura', plantasPorM2: 50, largura: 1.2, comprimento: 10, obs: 'Terra arenosa e fofa para crescimento liso.' },
    { nome: 'Repolho', plantasPorM2: 5.5, largura: 1.2, comprimento: 15, obs: 'Adubagem rica em matéria orgânica e nitrogênio.' },
    { nome: 'Morango', plantasPorM2: 8, largura: 1.0, comprimento: 8, obs: 'Coberto com camada mulching.' }
  ];

  for (let s = 1; s <= 4; s++) {
    const sectorName = `Setor ${s}`;
    for (let c = 1; c <= 30; c++) {
      const cultIndex = (s * 3 + c) % culturas.length;
      const cult = culturas[cultIndex];
      const area = Number((cult.largura * cult.comprimento).toFixed(2));
      const totalPlantas = Math.round(area * cult.plantasPorM2);
      
      list.push({
        id: `cant_sector_${s}_${c}`,
        nome: `Canteiro ${c} - Setor ${s}`,
        largura: cult.largura,
        comprimento: cult.comprimento,
        area: area,
        cultura: cult.nome,
        plantasPorM2: cult.plantasPorM2,
        totalPlantasEstimado: totalPlantas,
        setor: sectorName,
        observacoes: cult.obs,
        createdAt: new Date(Date.now() - (121 - (s * 30 + c)) * 60 * 1000).toISOString()
      });
    }
  }
  return list;
};

const INITIAL_CANTEIROS: Canteiro[] = generateDefaultCanteiros();

const INITIAL_FUNCIONARIOS: Funcionario[] = [
  {
    id: 'f1',
    nome: 'João Severino dos Santos',
    valorDiaria: 130,
    telefone: '(11) 98765-4321',
    observacoes: 'Especialista em preparação de terra pesada e abertura de covas.',
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'f2',
    nome: 'Cláudio Ferreira de Souza',
    valorDiaria: 120,
    telefone: '(11) 91234-5678',
    observacoes: 'Muito cuidadoso com transplante de mudas sensíveis e aplicação de fertilizantes.',
    createdAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

const INITIAL_DIARIAS: RegistroDiaria[] = [
  {
    id: 'd1',
    funcionarioId: 'f1',
    funcionarioNome: 'João Severino dos Santos',
    data: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    atividades: 'Revolvimento de canteiro C2 e adição de esterco bovino.',
    valor: 130,
    pago: true,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'd2',
    funcionarioId: 'f2',
    funcionarioNome: 'Cláudio Ferreira de Souza',
    data: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    atividades: 'Transplante de mudas de Alface no canteiro A1.',
    valor: 120,
    pago: true,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'd3',
    funcionarioId: 'f1',
    funcionarioNome: 'João Severino dos Santos',
    data: new Date().toISOString().split('T')[0],
    atividades: 'Capina manual das entrelinhas de todos os canteiros do setor Sol.',
    valor: 130,
    pago: false,
    createdAt: new Date().toISOString(),
  }
];

const INITIAL_MANEJOS: Manejo[] = [
  {
    id: 'm1',
    canteiroId: 'c1',
    canteiroNome: 'Canteiro A1 - Setor Leste',
    data: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tipo: 'Adubo',
    produto: 'Esterco de galinha curtido',
    dosagem: '2kg por metro linear',
    responsavelId: 'f1',
    responsavelNome: 'João Severino dos Santos',
    observacoes: 'Espalhado bem e misturado com a camada superficial do canteiro.',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'm2',
    canteiroId: 'c2',
    canteiroNome: 'Canteiro B5 - Setor Sol',
    data: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    tipo: 'Fungicida',
    produto: 'Calda Bordalesa Orgânica',
    dosagem: '10ml / litro de água',
    responsavelId: 'f2',
    responsavelNome: 'Cláudio Ferreira de Souza',
    observacoes: 'Aplicação preventiva de fim de tarde. Respeitar EPI.',
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [cascadeOpen, setCascadeOpen] = useState(false);

  // Controle de Visualização (Tema Escuro / Tema Claro)
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('horta_theme');
    return (saved as 'dark' | 'light') || 'dark';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('horta_theme', nextTheme);
  };

  // Core Applet State, persistidos localmente
  const [canteiros, setCanteiros] = useState<Canteiro[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [diarias, setDiarias] = useState<RegistroDiaria[]>([]);
  const [manejos, setManejos] = useState<Manejo[]>([]);

  // Cultura Presets unificadas globalmente
  const [presets, setPresets] = useState<CulturaPreset[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('horta_simulador_presets');
    if (saved) {
      try {
        setPresets(JSON.parse(saved));
      } catch (e) {
        setPresets(CULTURAS_PRESETS);
      }
    } else {
      setPresets(CULTURAS_PRESETS);
      localStorage.setItem('horta_simulador_presets', JSON.stringify(CULTURAS_PRESETS));
    }
  }, []);

  const handleUpdatePresets = (newPresets: CulturaPreset[]) => {
    setPresets(newPresets);
    localStorage.setItem('horta_simulador_presets', JSON.stringify(newPresets));
  };

  // Carregar dados iniciais no Mount
  useEffect(() => {
    const localCanteiros = localStorage.getItem('horta_canteiros');
    const localFuncionarios = localStorage.getItem('horta_funcionarios');
    const localDiarias = localStorage.getItem('horta_diarias');
    const localManejos = localStorage.getItem('horta_manejos');

    if (localCanteiros) {
      setCanteiros(JSON.parse(localCanteiros));
    } else {
      setCanteiros(INITIAL_CANTEIROS);
      localStorage.setItem('horta_canteiros', JSON.stringify(INITIAL_CANTEIROS));
    }

    if (localFuncionarios) {
      setFuncionarios(JSON.parse(localFuncionarios));
    } else {
      setFuncionarios(INITIAL_FUNCIONARIOS);
      localStorage.setItem('horta_funcionarios', JSON.stringify(INITIAL_FUNCIONARIOS));
    }

    if (localDiarias) {
      setDiarias(JSON.parse(localDiarias));
    } else {
      setDiarias(INITIAL_DIARIAS);
      localStorage.setItem('horta_diarias', JSON.stringify(INITIAL_DIARIAS));
    }

    if (localManejos) {
      setManejos(JSON.parse(localManejos));
    } else {
      setManejos(INITIAL_MANEJOS);
      localStorage.setItem('horta_manejos', JSON.stringify(INITIAL_MANEJOS));
    }
  }, []);

  // CRUD CANTEIROS
  const handleRestoreDefaultSectors = () => {
    const list = generateDefaultCanteiros();
    setCanteiros(list);
    localStorage.setItem('horta_canteiros', JSON.stringify(list));
  };

  const handleAddCanteiro = (newCant: Omit<Canteiro, 'id' | 'createdAt'>) => {
    const item: Canteiro = {
      ...newCant,
      id: 'cant_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    const updated = [...canteiros, item];
    setCanteiros(updated);
    localStorage.setItem('horta_canteiros', JSON.stringify(updated));
  };

  const handleUpdateCanteiro = (updatedCant: Canteiro) => {
    const updated = canteiros.map((c) => (c.id === updatedCant.id ? updatedCant : c));
    setCanteiros(updated);
    localStorage.setItem('horta_canteiros', JSON.stringify(updated));
    
    // Atualiza nome nos manejos se mudou
    const updatedManejos = manejos.map(m => {
      if (m.canteiroId === updatedCant.id) {
        return { ...m, canteiroNome: updatedCant.nome };
      }
      return m;
    });
    setManejos(updatedManejos);
    localStorage.setItem('horta_manejos', JSON.stringify(updatedManejos));
  };

  const handleDeleteCanteiro = (id: string) => {
    const updated = canteiros.filter((c) => c.id !== id);
    setCanteiros(updated);
    localStorage.setItem('horta_canteiros', JSON.stringify(updated));

    // Opcional: remover manejos órfãos
    const updatedManejos = manejos.filter((m) => m.canteiroId !== id);
    setManejos(updatedManejos);
    localStorage.setItem('horta_manejos', JSON.stringify(updatedManejos));
  };

  // CRUD FUNCIONARIOS
  const handleAddFuncionario = (newFunc: Omit<Funcionario, 'id' | 'createdAt'>) => {
    const item: Funcionario = {
      ...newFunc,
      id: 'func_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    const updated = [...funcionarios, item];
    setFuncionarios(updated);
    localStorage.setItem('horta_funcionarios', JSON.stringify(updated));
  };

  const handleUpdateFuncionario = (updatedFunc: Funcionario) => {
    const updated = funcionarios.map((f) => (f.id === updatedFunc.id ? updatedFunc : f));
    setFuncionarios(updated);
    localStorage.setItem('horta_funcionarios', JSON.stringify(updated));

    // Atualiza nome no diários e manejos
    const updatedDiarias = diarias.map(d => {
      if (d.funcionarioId === updatedFunc.id) {
        return { ...d, funcionarioNome: updatedFunc.nome };
      }
      return d;
    });
    setDiarias(updatedDiarias);
    localStorage.setItem('horta_diarias', JSON.stringify(updatedDiarias));

    const updatedManejos = manejos.map(m => {
      if (m.responsavelId === updatedFunc.id) {
        return { ...m, responsavelNome: updatedFunc.nome };
      }
      return m;
    });
    setManejos(updatedManejos);
    localStorage.setItem('horta_manejos', JSON.stringify(updatedManejos));
  };

  const handleDeleteFuncionario = (id: string) => {
    const updated = funcionarios.filter((f) => f.id !== id);
    setFuncionarios(updated);
    localStorage.setItem('horta_funcionarios', JSON.stringify(updated));
  };

  // CRUD DIARIAS
  const handleAddDiaria = (newDiaria: Omit<RegistroDiaria, 'id' | 'createdAt'>) => {
    const item: RegistroDiaria = {
      ...newDiaria,
      id: 'diaria_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    };
    const updated = [item, ...diarias];
    setDiarias(updated);
    localStorage.setItem('horta_diarias', JSON.stringify(updated));
  };

  const handleUpdateDiaria = (updatedDiaria: RegistroDiaria) => {
    const updated = diarias.map((d) => (d.id === updatedDiaria.id ? updatedDiaria : d));
    setDiarias(updated);
    localStorage.setItem('horta_diarias', JSON.stringify(updated));
  };

  const handleDeleteDiaria = (id: string) => {
    const updated = diarias.filter((d) => d.id !== id);
    setDiarias(updated);
    localStorage.setItem('horta_diarias', JSON.stringify(updated));
  };

  // CRUD MANEJOS
  const handleAddManejo = (newManejo: Omit<Manejo, 'id' | 'createdAt'> | Omit<Manejo, 'id' | 'createdAt'>[]) => {
    const list = Array.isArray(newManejo) ? newManejo : [newManejo];
    const newItems: Manejo[] = list.map((item) => ({
      ...item,
      id: 'manejo_' + Math.random().toString(36).substr(2, 9),
      createdAt: new Date().toISOString(),
    }));

    setManejos((prev) => {
      const updated = [...newItems, ...prev];
      localStorage.setItem('horta_manejos', JSON.stringify(updated));
      return updated;
    });
  };

  const handleUpdateManejo = (updatedManejo: Manejo) => {
    const updated = manejos.map((m) => (m.id === updatedManejo.id ? updatedManejo : m));
    setManejos(updated);
    localStorage.setItem('horta_manejos', JSON.stringify(updated));
  };

  const handleDeleteManejo = (id: string) => {
    const updated = manejos.filter((m) => m.id !== id);
    setManejos(updated);
    localStorage.setItem('horta_manejos', JSON.stringify(updated));
  };

  return (
    <div className={`min-h-screen ${theme} bg-neutral-950 bg-grid-agricultural relative flex flex-col font-sans text-neutral-100 antialiased selection:bg-emerald-500 selection:text-white`}>
      {/* Soft lighting accents */}
      <div className="absolute inset-0 bg-radial-soft-green pointer-events-none" />
      <div className="absolute inset-0 bg-radial-soft-yellow pointer-events-none" />

      {/* Persistent System Header */}
      <header className="bg-neutral-905/90 backdrop-blur-md border-b border-neutral-800/85 sticky top-0 z-30 shadow-[0_4px_30px_rgba(0,0,0,0.4)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center whitespace-nowrap">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-600 to-yellow-400 rounded-2xl flex items-center justify-center text-neutral-950 shadow-md shadow-emerald-500/20 shrink-0 select-none">
              <Sprout className="w-6 h-6 stroke-[2] text-black" />
            </div>
            <div>
              <span className="font-extrabold text-white text-lg leading-none block">
                Horta<span className="text-yellow-400">Fácil</span>
              </span>
              <span className="text-[10px] text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-yellow-400 tracking-wider font-extrabold uppercase mt-0.5 block">
                Tecnologia Verde & Amarela
              </span>
            </div>
          </div>

          {/* Theme Switch & User Badge */}
          <div className="flex items-center gap-3">
            {/* Visual Theme Toggle Switch (Dark / Light) */}
            <button
              onClick={toggleTheme}
              id="btn-alternar-tema"
              className="p-2 border border-neutral-800 hover:border-neutral-700 bg-neutral-950 hover:bg-neutral-900 text-neutral-300 hover:text-white rounded-full text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-inner px-3 select-none"
              title={theme === 'dark' ? 'Mudar para Visão Clara' : 'Mudar para Visão Escura'}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-yellow-500 animate-pulse" />
                  <span>Modo Claro</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Modo Escuro</span>
                </>
              )}
            </button>

            {/* User Badge Info */}
            <div className="hidden sm:flex items-center gap-3 bg-neutral-950 border border-neutral-800 px-3.5 py-1.5 rounded-full text-xs text-neutral-300">
              <User className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-white border-r border-neutral-850 pr-2.5">
                netbios19@gmail.com
              </span>
              <span className="text-[10px] bg-gradient-to-r from-emerald-500/10 to-yellow-500/10 border border-emerald-500/20 text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-yellow-400 px-2 py-0.5 rounded-md font-extrabold uppercase">
                Produtor
              </span>
            </div>
          </div>
        </div>

        {/* Tab Navigation Menu (Modo Cascata) */}
        <div className="bg-neutral-900/90 border-t border-neutral-800/80 backdrop-blur-md relative z-40">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            
            {/* Status do Navegador */}
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border-2 border-neutral-950" />
              <div>
                <span className="text-[10px] text-neutral-500 font-extrabold uppercase tracking-widest block">Navegação Integrada</span>
                <span className="text-xs text-white font-extrabold flex items-center gap-1">
                  Menu em Cascata do Produtor
                </span>
              </div>
            </div>

            {/* Main Cascading Selector Toggle Button */}
            <button
              onClick={() => setCascadeOpen(!cascadeOpen)}
              id="btn-toggle-cascade"
              className={`w-full md:w-80 bg-neutral-950 border transition-all duration-155 px-4 py-2.5 rounded-2xl text-xs font-bold text-white flex items-center justify-between cursor-pointer select-none shadow-inner active:scale-98 ${
                cascadeOpen ? 'border-emerald-500 ring-2 ring-emerald-500/10' : 'border-neutral-800 hover:border-neutral-700'
              }`}
            >
              <div className="flex items-center gap-2.5 text-left">
                {activeTab === 'dashboard' && <LayoutDashboard className="w-4 h-4 text-emerald-400" />}
                {activeTab === 'canteiros' && <Grid className="w-4 h-4 text-emerald-400" />}
                {activeTab === 'manejos' && <Shield className="w-4 h-4 text-emerald-400" />}
                {activeTab === 'diaristas' && <Users className="w-4 h-4 text-emerald-400" />}
                {activeTab === 'simulador' && <Calculator className="w-4 h-4 text-emerald-400" />}
                
                <div>
                  <span className="text-[9px] text-neutral-500 block uppercase tracking-wider font-sans font-extrabold">Seção Ativa</span>
                  <span className="text-white font-black text-sm tracking-tight">
                    {activeTab === 'dashboard' && 'Painel Geral'}
                    {activeTab === 'canteiros' && 'Canteiros (m²)'}
                    {activeTab === 'manejos' && 'Manejos (Adubações/Químicos)'}
                    {activeTab === 'diaristas' && 'Diaristas & Serviços'}
                    {activeTab === 'simulador' && 'Simulador de Plantas/m²'}
                  </span>
                </div>
              </div>
              
              <div className="flex items-center gap-2 ml-2">
                <span className="bg-emerald-500/10 text-emerald-400 text-[9px] px-2 py-0.5 rounded-md border border-emerald-500/20 uppercase font-black tracking-wider">
                  {cascadeOpen ? 'Fechar' : 'Abrir'}
                </span>
                {cascadeOpen ? (
                  <ChevronUp className="w-4 h-4 text-neutral-400" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-neutral-400" />
                )}
              </div>
            </button>
          </div>

          {/* Staggered Vertical Cascade Panel */}
          {cascadeOpen && (
            <div className="border-t border-neutral-800 bg-neutral-950/95 p-4 sm:p-6 transition-all duration-300">
              <div className="max-w-3xl mx-auto space-y-3 relative">
                
                {/* Connection line helper indicating cascade steps */}
                <div className="absolute left-6 top-8 bottom-8 w-[2px] bg-gradient-to-b from-emerald-500/20 via-yellow-500/15 to-emerald-500/20 pointer-events-none hidden sm:block" />
                
                <p className="text-[10px] text-neutral-455 font-bold uppercase tracking-wider px-2 block mb-3">
                  Selecione um nível na cascata da horta para acessar:
                </p>

                {/* Staggered Cascade Level 1 */}
                <div className="relative group transition duration-150">
                  <button
                    onClick={() => {
                      setActiveTab('dashboard');
                      setCascadeOpen(false);
                    }}
                    id="cascade-tab-dashboard"
                    className={`w-full bg-neutral-900 border text-left p-3.5 rounded-2xl transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer relative hover:border-emerald-550/40 hover:bg-neutral-850/60 ${
                      activeTab === 'dashboard'
                        ? 'border-emerald-500/50 bg-neutral-850'
                        : 'border-neutral-800'
                    }`}
                  >
                    {/* Anchor/Step Node */}
                    <div className="absolute left-[-22px] top-1/2 -translate-y-1/2 w-4 h-[2px] bg-emerald-500/20 rounded hidden sm:block" />
                    <div className={`absolute left-[-26px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-neutral-950 hidden sm:block ${
                      activeTab === 'dashboard' ? 'bg-emerald-400 scale-125' : 'bg-neutral-750'
                    }`} />

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold font-mono">
                        1
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <LayoutDashboard className="w-4 h-4 text-emerald-555 inline" />
                          Nível 1 &bull; Painel Geral
                        </h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5">Indicadores chave, financeiro simplificado e WhatsApp</p>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-lg self-start sm:self-center shrink-0 ${
                      activeTab === 'dashboard' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-neutral-950 text-neutral-500'
                    }`}>
                      {activeTab === 'dashboard' ? 'Visualizando' : 'Selecionar'}
                    </span>
                  </button>
                </div>

                {/* Staggered Cascade Level 2 */}
                <div className="relative group transition duration-150 sm:pl-6">
                  <button
                    onClick={() => {
                      setActiveTab('canteiros');
                      setCascadeOpen(false);
                    }}
                    id="cascade-tab-canteiros"
                    className={`w-full bg-neutral-900 border text-left p-3.5 rounded-2xl transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer relative hover:border-emerald-550/40 hover:bg-neutral-850/60 ${
                      activeTab === 'canteiros'
                        ? 'border-emerald-500/50 bg-neutral-850'
                        : 'border-neutral-800'
                    }`}
                  >
                    {/* Anchor/Step Node */}
                    <div className="absolute left-[-22px] top-1/2 -translate-y-1/2 w-4 h-[2px] bg-emerald-500/20 rounded hidden sm:block" />
                    <div className={`absolute left-[-26px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-neutral-950 hidden sm:block ${
                      activeTab === 'canteiros' ? 'bg-emerald-400 scale-125' : 'bg-neutral-750'
                    }`} />

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold font-mono">
                        2
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <Grid className="w-4 h-4 text-emerald-555 inline" />
                          Nível 2 &bull; Canteiros da Horta
                        </h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5">Gestão de área em m², plantações e uploads de fotos reais</p>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-lg self-start sm:self-center shrink-0 ${
                      activeTab === 'canteiros' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-neutral-950 text-neutral-500'
                    }`}>
                      {activeTab === 'canteiros' ? 'Visualizando' : 'Selecionar'}
                    </span>
                  </button>
                </div>

                {/* Staggered Cascade Level 3 */}
                <div className="relative group transition duration-150 sm:pl-12">
                  <button
                    onClick={() => {
                      setActiveTab('manejos');
                      setCascadeOpen(false);
                    }}
                    id="cascade-tab-manejos"
                    className={`w-full bg-neutral-900 border text-left p-3.5 rounded-2xl transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer relative hover:border-emerald-550/40 hover:bg-neutral-850/60 ${
                      activeTab === 'manejos'
                        ? 'border-emerald-500/50 bg-neutral-850'
                        : 'border-neutral-800'
                    }`}
                  >
                    {/* Anchor/Step Node */}
                    <div className="absolute left-[-22px] top-1/2 -translate-y-1/2 w-4 h-[2px] bg-emerald-500/20 rounded hidden sm:block" />
                    <div className={`absolute left-[-26px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-neutral-950 hidden sm:block ${
                      activeTab === 'manejos' ? 'bg-emerald-400 scale-125' : 'bg-neutral-750'
                    }`} />

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold font-mono">
                        3
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <Shield className="w-4 h-4 text-emerald-555 inline" />
                          Nível 3 &bull; Manejos da Terra
                        </h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5">Prevenção orgânica, defensivos e adubações agendadas</p>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-lg self-start sm:self-center shrink-0 ${
                      activeTab === 'manejos' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-neutral-950 text-neutral-500'
                    }`}>
                      {activeTab === 'manejos' ? 'Visualizando' : 'Selecionar'}
                    </span>
                  </button>
                </div>

                {/* Staggered Cascade Level 4 */}
                <div className="relative group transition duration-150 sm:pl-18">
                  <button
                    onClick={() => {
                      setActiveTab('diaristas');
                      setCascadeOpen(false);
                    }}
                    id="cascade-tab-diaristas"
                    className={`w-full bg-neutral-900 border text-left p-3.5 rounded-2xl transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer relative hover:border-emerald-550/40 hover:bg-neutral-850/60 ${
                      activeTab === 'diaristas'
                        ? 'border-emerald-500/50 bg-neutral-850'
                        : 'border-neutral-800'
                    }`}
                  >
                    {/* Anchor/Step Node */}
                    <div className="absolute left-[-22px] top-1/2 -translate-y-1/2 w-4 h-[2px] bg-emerald-500/20 rounded hidden sm:block" />
                    <div className={`absolute left-[-26px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-neutral-950 hidden sm:block ${
                      activeTab === 'diaristas' ? 'bg-emerald-400 scale-125' : 'bg-neutral-750'
                    }`} />

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold font-mono">
                        4
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-emerald-555 inline" />
                          Nível 4 &bull; Diaristas & Serviços
                        </h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5">Saldos de diárias pagas, pendentes e WhatsApp direto</p>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-lg self-start sm:self-center shrink-0 ${
                      activeTab === 'diaristas' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-neutral-950 text-neutral-500'
                    }`}>
                      {activeTab === 'diaristas' ? 'Visualizando' : 'Selecionar'}
                    </span>
                  </button>
                </div>

                {/* Staggered Cascade Level 5 */}
                <div className="relative group transition duration-150 sm:pl-24">
                  <button
                    onClick={() => {
                      setActiveTab('simulador');
                      setCascadeOpen(false);
                    }}
                    id="cascade-tab-simulador"
                    className={`w-full bg-neutral-900 border text-left p-3.5 rounded-2xl transition-all duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer relative hover:border-emerald-550/40 hover:bg-neutral-850/60 ${
                      activeTab === 'simulador'
                        ? 'border-emerald-500/50 bg-neutral-850'
                        : 'border-neutral-800'
                    }`}
                  >
                    {/* Anchor/Step Node */}
                    <div className="absolute left-[-22px] top-1/2 -translate-y-1/2 w-4 h-[2px] bg-emerald-500/20 rounded hidden sm:block" />
                    <div className={`absolute left-[-26px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-neutral-950 hidden sm:block ${
                      activeTab === 'simulador' ? 'bg-emerald-400 scale-125' : 'bg-neutral-750'
                    }`} />

                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold font-mono">
                        5
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs sm:text-sm text-white flex items-center gap-1.5">
                          <Calculator className="w-4 h-4 text-emerald-555 inline" />
                          Nível 5 &bull; Simulador de Cultivos
                        </h4>
                        <p className="text-[11px] text-neutral-400 mt-0.5">Espaçamentos de mudas, nomes botânicos e produtividade</p>
                      </div>
                    </div>
                    
                    <span className={`text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-lg self-start sm:self-center shrink-0 ${
                      activeTab === 'simulador' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' : 'bg-neutral-950 text-neutral-500'
                    }`}>
                      {activeTab === 'simulador' ? 'Visualizando' : 'Selecionar'}
                    </span>
                  </button>
                </div>

              </div>
            </div>
          )}
        </div>
      </header>

      {/* Main Content body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Render base tab sections */}
        {activeTab === 'dashboard' && (
          <DashboardSection
            canteiros={canteiros}
            manejos={manejos}
            diarias={diarias}
            funcionarios={funcionarios}
            setActiveTab={setActiveTab}
          />
        )}

        {activeTab === 'canteiros' && (
          <CanteirosSection
            canteiros={canteiros}
            onAddCanteiro={handleAddCanteiro}
            onUpdateCanteiro={handleUpdateCanteiro}
            onDeleteCanteiro={handleDeleteCanteiro}
            presets={presets}
            onRestoreDefaultSectors={handleRestoreDefaultSectors}
          />
        )}

        {activeTab === 'manejos' && (
          <ManejosSection
            manejos={manejos}
            canteiros={canteiros}
            funcionarios={funcionarios}
            onAddManejo={handleAddManejo}
            onUpdateManejo={handleUpdateManejo}
            onDeleteManejo={handleDeleteManejo}
          />
        )}

        {activeTab === 'diaristas' && (
          <FuncionariosSection
            funcionarios={funcionarios}
            diarias={diarias}
            onAddFuncionario={handleAddFuncionario}
            onUpdateFuncionario={handleUpdateFuncionario}
            onDeleteFuncionario={handleDeleteFuncionario}
            // Diarias
            onAddDiaria={handleAddDiaria}
            onUpdateDiaria={handleUpdateDiaria}
            onDeleteDiaria={handleDeleteDiaria}
          />
        )}

        {activeTab === 'simulador' && (
          <CalculadoraPlantio
            canteiros={canteiros}
            onAddCanteiro={handleAddCanteiro}
            onUpdateCanteiro={handleUpdateCanteiro}
            setActiveTab={setActiveTab}
            presets={presets}
            setPresets={handleUpdatePresets}
          />
        )}
      </main>

      {/* Footer Decoration */}
      <footer className="bg-neutral-900 border-t border-neutral-800 py-8 mt-12 text-center text-xs text-neutral-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-neutral-200">HortaFácil &bull; Gestão Descomplicada</span>
          </div>
          <div>
            Projetado de forma simplificada para uso prático no campo e dispositivos móveis.
          </div>
          <div className="flex items-center gap-1 text-neutral-400">
            <span>Desenvolvido com</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>para netbios19@gmail.com</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
