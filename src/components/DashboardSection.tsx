/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { useState, useEffect } from 'react';
import { 
  Grid, 
  Sparkles, 
  AlertCircle, 
  Calendar, 
  Heart, 
  ShieldAlert, 
  Shield, 
  Droplets, 
  Sprout, 
  Leaf, 
  Clock, 
  DollarSign, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight,
  UserCheck,
  AlertTriangle,
  MessageSquare,
  Send
} from 'lucide-react';
import { Canteiro, Manejo, RegistroDiaria, Funcionario } from '../types';

interface DashboardSectionProps {
  canteiros: Canteiro[];
  manejos: Manejo[];
  diarias: RegistroDiaria[];
  funcionarios: Funcionario[];
  setActiveTab: (tab: string) => void;
}

export default function DashboardSection({
  canteiros,
  manejos,
  diarias,
  funcionarios,
  setActiveTab,
}: DashboardSectionProps) {
  // Metricas Físicas
  const totalCanteiros = canteiros.length;
  const areaTotal = canteiros.reduce((sum, c) => sum + c.area, 0);
  const totalPlantasEstimado = canteiros.reduce((sum, c) => sum + c.totalPlantasEstimado, 0);

  // Métricas Financeiras / Trabalho
  const totalDiaristas = funcionarios.length;
  const totalDiariasPagas = diarias.filter(d => d.pago).reduce((sum, d) => sum + d.valor, 0);
  const totalDiariasPendentes = diarias.filter(d => !d.pago).reduce((sum, d) => sum + d.valor, 0);
  const totalFolhaTrabalho = totalDiariasPagas + totalDiariasPendentes;
  const percentualPago = totalFolhaTrabalho > 0 ? Math.round((totalDiariasPagas / totalFolhaTrabalho) * 100) : 100;

  // Contagem de manejos
  const totalInseticida = manejos.filter(m => m.tipo === 'Inseticida').length;
  const totalFungicida = manejos.filter(m => m.tipo === 'Fungicida').length;
  const totalHerbicida = manejos.filter(m => m.tipo === 'Herbicida').length;
  const totalAdubo = manejos.filter(m => m.tipo === 'Adubo').length;

  // Encontrar as últimas ações feitas
  const ultimosManejos = [...manejos]
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())
    .slice(0, 4);

  // Agrupamento Inteligente de Plantas/Culturas Ativas na Horta
  const culturasAtivas = canteiros.reduce((acc, c) => {
    if (c.cultura && c.cultura.trim() !== '' && c.cultura !== 'Personalizado') {
      const existing = acc.find(item => item.nome.toLowerCase() === c.cultura!.toLowerCase());
      if (existing) {
        existing.canteirosCount += 1;
        existing.totalPlantas += c.totalPlantasEstimado;
        existing.area += c.area;
      } else {
        acc.push({
          nome: c.cultura,
          canteirosCount: 1,
          totalPlantas: c.totalPlantasEstimado,
          area: c.area
        });
      }
    }
    return acc;
  }, [] as Array<{ nome: string; canteirosCount: number; totalPlantas: number; area: number }>);

  // Alertas / Mensagens crípticas do assistente agronômico
  const canteirosSemCultura = canteiros.filter(c => !c.cultura || c.cultura.trim() === '' || c.cultura === 'Personalizado');
  const diariasNaoPagas = diarias.filter(d => !d.pago);

  // Calcula dias desde a última fertilização/adubação
  const latestAdubo = manejos
    .filter(m => m.tipo === 'Adubo')
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime())[0];
  
  let diasDesdeUltimoAdubo: number | null = null;
  if (latestAdubo) {
    const diffTime = Math.abs(Date.now() - new Date(latestAdubo.data + 'T12:00:00').getTime());
    diasDesdeUltimoAdubo = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  }

  // WhatsApp Message Center State (Solicitado pelo produtor)
  const [mensagemTipo, setMensagemTipo] = useState<'relatorio_horta' | 'extrato_diarista'>('relatorio_horta');
  const [selectedFuncId, setSelectedFuncId] = useState<string>('');
  const [telefoneManual, setTelefoneManual] = useState<string>('');
  const [mensagemTexto, setMensagemTexto] = useState<string>('');

  // Sincroniza e regenera texto da mensagem dinamicamente ao alterar parâmetros
  useEffect(() => {
    if (mensagemTipo === 'relatorio_horta') {
      const msg = `🥬 *RELATÓRIO DE CAMPO - HORTA INTELIGENTE* 🥬\n\n` +
                  `🔹 *Área Cultivada:* ${areaTotal.toFixed(1)} m²\n` +
                  `🔹 *Canteiros Ativos:* ${totalCanteiros}\n` +
                  `🔹 *Estimativa de Plantas:* ~${totalPlantasEstimado.toLocaleString('pt-BR')} mudas em cultivo\n\n` +
                  `💼 *TRABALHO & EQUIPE:*\n` +
                  `🔸 Diaristas Cadastrados: ${totalDiaristas}\n` +
                  `🔸 Diárias Pendentes: R$ ${totalDiariasPendentes.toLocaleString('pt-BR')}\n` +
                  `🔸 Diárias Pagas: R$ ${totalDiariasPagas.toLocaleString('pt-BR')}\n\n` +
                  `🚜 *ALERTAS & SAÚDE:*\n` +
                  `⚠ Canteiros sem cultura: ${canteirosSemCultura.length}\n` +
                  `🧪 Adubos aplicados recentemente: ${totalAdubo} registros\n\n` +
                  `_Relatório gerado em ${new Date().toLocaleDateString('pt-BR')} via Painel Horta Inteligente_ 🍏`;
      setMensagemTexto(msg);
      setTelefoneManual('');
    } else {
      const func = funcionarios.find(f => f.id === selectedFuncId);
      if (func) {
        const funcDiarias = diarias.filter(d => d.funcionarioId === func.id);
        const diariesPendente = funcDiarias.filter(d => !d.pago);
        const valorPendente = diariesPendente.reduce((sum, d) => sum + d.valor, 0);
        const valorPago = funcDiarias.filter(d => d.pago).reduce((sum, d) => sum + d.valor, 0);
        
        let listaAtividades = '';
        if (diariesPendente.length > 0) {
          listaAtividades = diariesPendente.map(d => `• *${new Date(d.data + 'T12:00:00').toLocaleDateString('pt-BR')}*: ${d.atividades} (R$ ${d.valor.toLocaleString('pt-BR')})`).join('\n');
        } else {
          listaAtividades = 'Nenhuma diária pendente de pagamento!';
        }

        const msg = `👋 *Olá, ${func.nome}!* Segue o extrato de suas diárias na Horta Inteligente:\n\n` +
                    `💰 *VALOR PENDENTE A RECEBER:* R$ ${valorPendente.toLocaleString('pt-BR')}\n` +
                    `✅ *VALOR RECENTEMENTE PAGO:* R$ ${valorPago.toLocaleString('pt-BR')}\n\n` +
                    `📋 *DIÁRIAS EM ABERTO:*\n${listaAtividades}\n\n` +
                    `_Enviado de forma automática via Central de Atendimento Horta Inteligente._`;
        setMensagemTexto(msg);
        setTelefoneManual(func.telefone || '');
      } else {
        setMensagemTexto('Selecione um cooperador cadastrado para gerar o extrato individual automatizado.');
        setTelefoneManual('');
      }
    }
  }, [mensagemTipo, selectedFuncId, areaTotal, totalCanteiros, totalPlantasEstimado, totalDiaristas, totalDiariasPendentes, totalDiariasPagas, canteirosSemCultura.length, totalAdubo, funcionarios, diarias]);

  const handleEnviarWhatsApp = () => {
    let fone = telefoneManual.replace(/\D/g, '');
    if (!fone) {
      if (mensagemTipo === 'extrato_diarista') {
        const func = funcionarios.find(f => f.id === selectedFuncId);
        if (func?.telefone) {
          fone = func.telefone.replace(/\D/g, '');
        }
      }
    }
    
    if (fone && (fone.length === 10 || fone.length === 11)) {
      fone = '55' + fone;
    }

    const url = `https://api.whatsapp.com/send?phone=${fone}&text=${encodeURIComponent(mensagemTexto)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Grid de Métricas Principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Metrica Canteiros */}
        <div className="relative overflow-hidden bg-neutral-900/50 backdrop-blur-md rounded-3xl p-6 border border-neutral-800 shadow-sm flex flex-col justify-between hover:border-emerald-500/40 hover:shadow-[0_0_30px_rgba(16,185,129,0.04)] transition-all duration-300 group">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-emerald-500" />
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs text-neutral-450 font-bold uppercase tracking-wider block">Área sob Produção</span>
              <span className="text-3xl font-black text-white font-mono">{areaTotal.toFixed(1)} m²</span>
              <span className="text-xs text-neutral-400 block font-medium">{totalCanteiros} canteiros delimitados</span>
            </div>
            <div className="p-3 bg-neutral-950 text-emerald-400 rounded-2xl border border-neutral-800">
              <Grid className="w-5 h-5" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('canteiros')}
            className="text-xs text-emerald-400 font-bold hover:text-emerald-300 transition mt-6 text-left flex items-center gap-1.5 cursor-pointer"
          >
            <span>Ver Canteiros</span>
            <span className="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
          </button>
        </div>

        {/* Metrica Plantas Estimadas */}
        <div className="relative overflow-hidden bg-neutral-900/50 backdrop-blur-md rounded-3xl p-6 border border-neutral-800 shadow-sm flex flex-col justify-between hover:border-yellow-500/40 hover:shadow-[0_0_30px_rgba(234,179,8,0.04)] transition-all duration-300 group">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-yellow-400" />
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs text-neutral-450 font-bold uppercase tracking-wider block">Plantas Ativas Estimadas</span>
              <span className="text-3xl font-black text-yellow-400 font-mono">~{totalPlantasEstimado.toLocaleString('pt-BR')}</span>
              <span className="text-xs text-neutral-400 block font-medium">Capacidade total de mudas</span>
            </div>
            <div className="p-3 bg-neutral-950 text-yellow-400 rounded-2xl border border-neutral-800">
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('simulador')}
            className="text-xs text-yellow-400 font-bold hover:text-yellow-300 transition mt-6 text-left flex items-center gap-1.5 cursor-pointer"
          >
            <span>Simulador de Densidades</span>
            <span className="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
          </button>
        </div>

        {/* Metrica Equipe e Financeiro */}
        <div className="relative overflow-hidden bg-neutral-900/50 backdrop-blur-md rounded-3xl p-6 border border-neutral-800 shadow-sm flex flex-col justify-between hover:border-emerald-500/30 hover:shadow-[0_0_30px_rgba(16,185,129,0.03)] transition-all duration-300 group">
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-emerald-500 to-yellow-400" />
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <span className="text-xs text-neutral-450 font-bold uppercase tracking-wider block">Equipe & Diárias Pas</span>
              <span className="text-2xl font-black text-white font-mono">{totalDiaristas} Cooperadores</span>
              <span className="text-xs text-neutral-450 block font-bold">
                Pendente: <span className="text-yellow-500 font-bold font-mono">R$ {totalDiariasPendentes.toLocaleString('pt-BR')}</span>
              </span>
            </div>
            <div className="p-3 bg-neutral-950 text-emerald-400 rounded-2xl border border-neutral-800">
              <Calendar className="w-5 h-5 text-emerald-400" />
            </div>
          </div>
          <button
            onClick={() => setActiveTab('diaristas')}
            className="text-xs text-emerald-400 font-bold hover:text-emerald-300 transition mt-6 text-left flex items-center gap-1.5 cursor-pointer"
          >
            <span>Lançar & Conferir Diárias</span>
            <span className="transform group-hover:translate-x-1 transition-transform">&rarr;</span>
          </button>
        </div>
      </div>

      {/* Visão Geral dos Setores (1, 2, 3 e 4) */}
      <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
            <Grid className="w-4 h-4 text-emerald-450" />
            Visão Geral dos Setores (1, 2, 3 e 4)
          </h3>
          <p className="text-neutral-450 text-[11px] mt-0.5">Indicadores e capacidade de lavoura consolidados por quadrante/setor ecológico</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {['Setor 1', 'Setor 2', 'Setor 3', 'Setor 4'].map((sect) => {
            const sectCanteiros = canteiros.filter(c => (c.setor || 'Setor 1') === sect);
            const count = sectCanteiros.length;
            const area = sectCanteiros.reduce((sum, c) => sum + c.area, 0);
            const plantas = sectCanteiros.reduce((sum, c) => sum + c.totalPlantasEstimado, 0);

            // Culturas únicas plantadas no setor
            const culturasUnicas = Array.from(new Set(sectCanteiros.map(c => c.cultura).filter(Boolean)));

            return (
              <div 
                key={sect}
                onClick={() => setActiveTab('canteiros')}
                className="bg-neutral-950 p-4 rounded-2xl border border-neutral-850 hover:border-emerald-500/30 hover:bg-neutral-900/40 transition duration-150 cursor-pointer flex flex-col justify-between space-y-3 group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm font-black text-white group-hover:text-emerald-400 transition">{sect}</span>
                  <span className="text-[10px] bg-emerald-950/20 text-emerald-400 border border-emerald-900/40 px-2.5 py-0.5 rounded-lg font-mono font-bold">
                    {count} canteiros
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] text-neutral-400 border-t border-b border-neutral-855/65 py-2">
                  <div>
                    <span className="block text-[9px] text-neutral-510 uppercase font-medium">Área Total</span>
                    <span className="font-extrabold text-white font-mono">{area.toFixed(1)} m²</span>
                  </div>
                  <div>
                    <span className="block text-[9px] text-neutral-510 uppercase font-medium">Total Mudas</span>
                    <span className="font-extrabold text-yellow-400 font-mono">~{plantas.toLocaleString('pt-BR')}</span>
                  </div>
                </div>

                <div className="text-[10px] text-neutral-400 flex flex-wrap gap-1">
                  <span className="text-neutral-510 font-bold block w-full text-[9px] uppercase mb-0.5">Culturas Ativas:</span>
                  {culturasUnicas.length === 0 ? (
                    <span className="italic text-neutral-510">Sem plantio ativo</span>
                  ) : (
                    culturasUnicas.slice(0, 3).map((c, i) => (
                      <span key={i} className="bg-neutral-900 border border-neutral-800 text-neutral-350 text-[9px] px-1.5 py-0.5 rounded font-medium">
                        {c}
                      </span>
                    ))
                  )}
                  {culturasUnicas.length > 3 && (
                    <span className="text-neutral-500 text-[9px] pt-0.5 font-bold">+{culturasUnicas.length - 3}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Grid Bento Moderno - Seções Integradas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Seção 1 (Esquerda lateral) - Culturas sob Cultivo Comerciais */}
        <div className="lg:col-span-4 bg-neutral-900/40 rounded-3xl p-6 border border-neutral-800 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center pb-2 border-b border-neutral-850">
              <div className="flex items-center gap-2">
                <Sprout className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Espécies Plantadas</h3>
              </div>
              <span className="text-[10px] bg-neutral-955 text-neutral-455 px-2 py-0.5 rounded-lg border border-neutral-850 font-mono font-bold">
                {culturasAtivas.length} Espécies
              </span>
            </div>

            <div className="mt-4 space-y-3">
              {culturasAtivas.length === 0 ? (
                <div className="text-center py-10">
                  <Leaf className="w-8 h-8 text-neutral-700 mx-auto mb-2 stroke-[1.2]" />
                  <p className="text-[11px] text-neutral-510 italic">Nenhuma cultura ativa registrada nos canteiros da horta.</p>
                  <button
                    onClick={() => setActiveTab('canteiros')}
                    className="mt-3 text-[10px] bg-emerald-900/25 text-emerald-400 border border-emerald-800/40 px-2.5 py-1 rounded-lg font-bold hover:bg-emerald-900/40 transition"
                  >
                    Vincular Plantas agora
                  </button>
                </div>
              ) : (
                culturasAtivas.map((cult) => (
                  <div key={cult.nome} className="bg-neutral-950/60 border border-neutral-855/50 p-3 rounded-2xl flex flex-col justify-between">
                    <div className="flex justify-between items-baseline">
                      <span className="text-xs font-bold text-white flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block"></span>
                        {cult.nome}
                      </span>
                      <span className="text-[10px] text-neutral-455 font-semibold font-mono bg-neutral-900 px-2 py-0.5 rounded border border-neutral-850/40">
                        {cult.canteirosCount} {cult.canteirosCount === 1 ? 'canteiro' : 'canteiros'}
                      </span>
                    </div>

                    <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-neutral-900 pt-2 text-[10px] text-neutral-400">
                      <div>
                        <span className="text-[9px] text-neutral-510 block uppercase font-bold">Área Alocada</span>
                        <span className="font-bold text-white font-mono">{cult.area} m²</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-neutral-510 block uppercase font-bold">Total Mudas</span>
                        <span className="font-bold text-yellow-400 font-mono">~{cult.totalPlantas.toLocaleString('pt-BR')}</span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-850/40">
            <p className="text-[10px] text-neutral-510 leading-relaxed italic">
              * A contagem de mudas e o planejamento de sementes são de acordo com as medidas físicas e as densidades simuladas.
            </p>
          </div>
        </div>

        {/* Seção 2 (Centro) - Balanço Financeiro do Trabalho */}
        <div className="lg:col-span-4 bg-neutral-900/40 rounded-3xl p-6 border border-neutral-800 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center pb-2 border-b border-neutral-850">
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-yellow-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Folha de Trabalho</h3>
              </div>
              <span className="text-[10px] bg-yellow-950/10 text-yellow-400 px-2 py-0.5 rounded-lg border border-yellow-900/30 font-mono font-bold">
                {percentualPago}% Pago
              </span>
            </div>

            {/* Micro Chart / Progresso */}
            <div className="mt-4 bg-neutral-955 p-4 rounded-2xl border border-neutral-850 space-y-3">
              <div className="flex justify-between items-baseline text-xs">
                <span className="text-neutral-450 font-bold">Investimento Total</span>
                <span className="text-base font-black text-white font-mono">R$ {totalFolhaTrabalho.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-neutral-800 h-2 rounded-full overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-emerald-500 to-emerald-400 h-full transition-all duration-500" 
                  style={{ width: `${percentualPago}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-[10px] pt-1">
                <div className="bg-neutral-900/90 p-2 rounded-xl border border-neutral-850">
                  <span className="text-neutral-510 block">Efetuados (Pago)</span>
                  <span className="text-emerald-400 font-extrabold font-mono text-xs">R$ {totalDiariasPagas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="bg-neutral-900/90 p-2 rounded-xl border border-neutral-850">
                  <span className="text-neutral-510 block">A Pagar (Pendente)</span>
                  <span className="text-yellow-400 font-extrabold font-mono text-xs">R$ {totalDiariasPendentes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>

            {/* Listagem rápida de pagamentos pendentes */}
            <div className="mt-4 space-y-2">
              <span className="text-[9px] text-neutral-450 font-black uppercase tracking-wider block">Registros Pendentes</span>
              
              {diariasNaoPagas.length === 0 ? (
                <div className="flex items-center gap-2 p-2 bg-emerald-950/20 rounded-xl border border-emerald-900/30 text-[11px] text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Nenhuma diária pendente! Equipe regularizada.</span>
                </div>
              ) : (
                <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1 scrollbar-thin">
                  {diariasNaoPagas.slice(0, 3).map(d => (
                    <div key={d.id} className="flex justify-between items-center p-2 bg-neutral-950 rounded-xl text-[10px] border border-neutral-855/65">
                      <div className="truncate pr-1">
                        <span className="font-bold text-white block truncate">{d.funcionarioNome}</span>
                        <span className="text-[9px] text-neutral-500 font-mono block">Data: {new Date(d.data + 'T12:00:00').toLocaleDateString('pt-BR')}</span>
                      </div>
                      <span className="font-bold text-yellow-400 font-mono text-xs shrink-0">R$ {d.valor}</span>
                    </div>
                  ))}
                  {diariasNaoPagas.length > 3 && (
                    <div className="text-right text-[9px] text-neutral-510">
                      e mais {diariasNaoPagas.length - 3} diária(s) pendente(s)
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            onClick={() => setActiveTab('diaristas')}
            className="w-full bg-neutral-950 border border-neutral-800 hover:border-neutral-700 text-neutral-300 hover:text-white py-2.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 group cursor-pointer"
          >
            <span>Gerenciar Lançamentos</span>
            <ArrowRight className="w-3.5 h-3.5 text-neutral-400 group-hover:translate-x-1 transition" />
          </button>
        </div>

        {/* Seção 3 (Direita) - Alertas Críticos & Inteligência Preventiva */}
        <div className="lg:col-span-4 bg-neutral-900/40 rounded-3xl p-6 border border-neutral-800 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex justify-between items-center pb-2 border-b border-neutral-850">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">Avisos Preventivos</h3>
              </div>
              <span className="text-[10px] bg-rose-950/15 text-rose-400 px-2.5 py-0.5 rounded-lg border border-rose-900/40 font-bold font-mono">
                Atenção
              </span>
            </div>

            {/* Listagem de Alertas Dinâmicos */}
            <div className="mt-4 space-y-2.5">
              
              {/* Alerta de Canteiro Desocupado */}
              {canteirosSemCultura.length > 0 && (
                <div className="p-3 bg-rose-955/20 border border-rose-900/40 rounded-2xl flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 text-[11px]">
                    <span className="font-bold text-rose-300 block">Canteiros Desocupados</span>
                    <p className="text-neutral-350 text-[10.5px] leading-snug">
                      Existem {canteirosSemCultura.length} canteiro(s) sem cultura atribuída. Evite deixar solo exposto sem cobertura!
                    </p>
                    <button 
                      onClick={() => setActiveTab('canteiros')} 
                      className="text-[9.5px] text-rose-400 hover:underline font-extrabold flex items-center gap-0.5 uppercase pt-1"
                    >
                      Vincular Cultura &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* Alerta de Adubação/Fertilidade */}
              {diasDesdeUltimoAdubo !== null ? (
                diasDesdeUltimoAdubo > 15 ? (
                  <div className="p-3 bg-amber-955/15 border border-amber-900/40 rounded-2xl flex items-start gap-2.5">
                    <Droplets className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-[11px]">
                      <span className="font-bold text-amber-300 block">Nutrição do Solo Pendente</span>
                      <p className="text-neutral-350 text-[10.5px] leading-snug">
                        Seu último manejo de adubação foi aplicado há {diasDesdeUltimoAdubo} dias. Recomenda- se repor matéria orgânica.
                      </p>
                      <button 
                        onClick={() => setActiveTab('manejos')} 
                        className="text-[9.5px] text-amber-400 hover:underline font-extrabold flex items-center gap-0.5 uppercase pt-1"
                      >
                        Registrar Adubação &rarr;
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-955/10 border border-emerald-900/30 rounded-2xl flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <div className="space-y-0.5 text-[11px]">
                      <span className="font-bold text-emerald-300 block">Fertilidade do Solo OK</span>
                      <p className="text-neutral-350 text-[10.5px] leading-snug">
                        Adubação registrada recentemente (há {diasDesdeUltimoAdubo} dias). Macro e micronutrientes em absorção.
                      </p>
                    </div>
                  </div>
                )
              ) : (
                <div className="p-3 bg-amber-955/15 border border-amber-900/40 rounded-2xl flex items-start gap-2.5">
                  <Droplets className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 text-[11px]">
                    <span className="font-bold text-amber-300 block">Sem Registros de Adubação</span>
                    <p className="text-neutral-350 text-[10.5px] leading-snug">
                      Nenhum manejo de adubação foi registrado ainda. Nutrir o canteiro é fundamental para o vigor foliar.
                    </p>
                    <button 
                      onClick={() => setActiveTab('manejos')} 
                      className="text-[9.5px] text-amber-400 hover:underline font-extrabold flex items-center gap-0.5 uppercase pt-1"
                    >
                      Lançar Manejo &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* Dica do Dia dinâmica aleatória */}
              <div className="p-3 bg-neutral-950 rounded-2xl border border-neutral-850 text-[10.5px] text-neutral-300 leading-relaxed flex items-start gap-2">
                <span className="text-emerald-450 shrink-0 font-bold">💡 Dica agronômica:</span>
                <p className="italic text-neutral-400">
                  Respeite sempre o intervalo de segurança de no mínimo 7 a 14 dias entre aplicações de defensivos e as colheitas dos canteiros de folhosas.
                </p>
              </div>

            </div>
          </div>

          <div className="pt-3 border-t border-neutral-850/40 text-[9.5px] text-neutral-510 flex items-center gap-1">
            <Shield className="w-3.5 h-3.5" />
            <span>Rastreabilidade alimentar ativa no software</span>
          </div>
        </div>

      </div>

      {/* 💬 Central de Mensagens & Relatórios via WhatsApp (Solicitado pelo produtor) */}
      <div className="bg-gradient-to-br from-neutral-900 via-neutral-905 to-neutral-895 border border-neutral-800 rounded-3xl p-6 sm:p-8 shadow-xl space-y-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex justify-between items-start border-b border-neutral-850 pb-4 flex-wrap gap-4">
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <MessageSquare className="w-5 h-5 animate-pulse" />
              </span>
              Central de Comunicação & WhatsApp
            </h3>
            <p className="text-neutral-400 text-xs">Gere e compartilhe relatórios de campo ou envie cobranças individuais aos cooperadores com um clique</p>
          </div>
          
          {/* Alternadores de modo de mensagem */}
          <div className="bg-neutral-950 p-1 rounded-xl border border-neutral-850/80 flex shrink-0">
            <button
              onClick={() => setMensagemTipo('relatorio_horta')}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                mensagemTipo === 'relatorio_horta'
                  ? 'bg-emerald-600 text-white shadow-xs font-extrabold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              📊 Relatório da Horta
            </button>
            <button
              onClick={() => {
                setMensagemTipo('extrato_diarista');
                if (funcionarios.length > 0 && !selectedFuncId) {
                  setSelectedFuncId(funcionarios[0].id);
                }
              }}
              className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                mensagemTipo === 'extrato_diarista'
                  ? 'bg-emerald-600 text-white shadow-xs font-extrabold'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              👤 Extrato de Diarista
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 relative z-10">
          {/* Lado Esquerdo - Controles de Conteúdo */}
          <div className="md:col-span-6 space-y-4">
            
            {mensagemTipo === 'extrato_diarista' && (
              <div className="space-y-2">
                <label className="block text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                  Selecione o Cooperador / Diarista
                </label>
                <select
                  value={selectedFuncId}
                  onChange={(e) => setSelectedFuncId(e.target.value)}
                  className="w-full bg-neutral-955 border border-neutral-750 p-3 rounded-xl text-xs text-white focus:border-emerald-500 outline-none"
                >
                  <option value="" disabled>-- Selecionar Trabalhador --</option>
                  {funcionarios.map(f => (
                    <option key={f.id} value={f.id}>{f.nome} (Diária: R$ {f.valorDiaria})</option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-emerald-405 text-[11px] font-bold uppercase tracking-wider">
                Número de WhatsApp (DDD + Número)
              </label>
              <input
                type="text"
                placeholder={mensagemTipo === 'relatorio_horta' ? 'Digitar número do sócio ou proprietário...' : 'Número de celular do trabalhador...'}
                value={telefoneManual}
                onChange={(e) => setTelefoneManual(e.target.value)}
                className="w-full bg-neutral-955 border border-neutral-750 p-3 rounded-xl text-xs text-white font-mono focus:border-emerald-500 outline-none"
              />
              <span className="text-[10px] text-neutral-500 block">
                {mensagemTipo === 'extrato_diarista' 
                  ? 'Os números cadastrados no cooperador são carregados aqui de forma automática.' 
                  : 'Digite o telefone receptor. Se vazio, solicitará o destinatário ao abrir o WhatsApp.'}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-baseline">
                <label className="block text-emerald-400 text-[11px] font-bold uppercase tracking-wider">
                  Mensagem Customizável
                </label>
                <span className="text-[9px] text-neutral-510 font-mono">Texto Livre</span>
              </div>
              <textarea
                value={mensagemTexto}
                onChange={(e) => setMensagemTexto(e.target.value)}
                rows={7}
                className="w-full bg-neutral-955 border border-neutral-750 p-3 rounded-xl text-xs text-white leading-relaxed focus:border-emerald-500 outline-none resize-none scrollbar-thin"
              />
            </div>
          </div>

          {/* Lado Direito - Smartphone Live Preview */}
          <div className="md:col-span-6 flex flex-col justify-between">
            <div className="space-y-2">
              <span className="block text-neutral-505 text-[10px] font-bold uppercase tracking-wider">
                Visualização Realista no Chat
              </span>
              
              {/* Moldura simuladora de WhatsApp */}
              <div className="bg-[#0b141a] rounded-2.5xl p-4 border border-neutral-800 flex flex-col h-72 shadow-inner overflow-hidden relative">
                {/* Background WhatsApp pattern simulated */}
                <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#25d366_1.5px,transparent_1.5px)] [background-size:16px_16px] pointer-events-none" />
                
                {/* Header do chat */}
                <div className="flex items-center gap-2 border-b border-neutral-850 pb-2 mb-2 relative z-10 shrink-0">
                  <div className="w-8 h-8 rounded-full bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center font-bold text-emerald-400 text-xs">
                    {mensagemTipo === 'relatorio_horta' ? '📊' : '👤'}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-white leading-tight">
                      {mensagemTipo === 'relatorio_horta' ? 'Relatório de Campo' : (funcionarios.find(f => f.id === selectedFuncId)?.nome || 'Cooperador')}
                    </h4>
                    <span className="text-[9px] text-emerald-400 font-medium leading-none block">Online</span>
                  </div>
                </div>

                {/* Balão do chat */}
                <div className="flex-1 overflow-y-auto pr-1 py-1 space-y-2 scrollbar-thin relative z-10 flex flex-col justify-end">
                  <div className="bg-[#005c4b] border border-emerald-900/30 text-white rounded-2xl p-3.5 text-[11px] leading-relaxed max-w-[85%] self-end relative shadow-lg">
                    {/* Rabicho balão */}
                    <div className="absolute top-1.5 -right-1.5 w-3.5 h-3.5 bg-[#005c4b] rotate-45 border-r border-t border-emerald-900/10 pointer-events-none" />
                    
                    <p className="whitespace-pre-wrap">{mensagemTexto || 'Mensagem vazia...'}</p>
                    <span className="text-[8.5px] text-neutral-400 font-mono text-right block mt-2">
                      {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })} ✓✓
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Ação Botão Verde Whatsapp */}
            <button
              onClick={handleEnviarWhatsApp}
              className="mt-4 bg-[#25D366] hover:bg-[#20ba59] active:scale-[0.98] text-black font-extrabold text-xs sm:text-sm py-3 px-6 rounded-2xl shadow-md transition duration-150 flex items-center justify-center gap-2 border border-emerald-400/20 cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0 fill-black stroke-none" />
              <span>Enviar via WhatsApp</span>
            </button>
          </div>
        </div>
      </div>

      {/* Grid de Baixo - Informações do Manejo e Histórico Recente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Uso de Produtos e Adubos */}
        <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Manejos Aplicados por Categoria</h3>
              <p className="text-neutral-400 text-xs mt-0.5">Visão do total de manejos aplicados nos canteiros</p>
            </div>
            <div className="p-2.5 bg-neutral-950 text-neutral-450 rounded-lg border border-neutral-850">
              <Shield className="w-4 h-4" />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-rose-950/15 hover:bg-rose-950/25 border border-rose-900/40 rounded-2xl p-3 transition duration-150">
              <span className="text-[10px] text-rose-350 font-bold block uppercase tracking-wider">Inseticidas</span>
              <span className="text-lg font-bold text-rose-200 font-mono">{totalInseticida}</span>
            </div>
            <div className="bg-amber-955/15 hover:bg-amber-955/25 border border-amber-900/40 rounded-2xl p-3 transition duration-150">
              <span className="text-[10px] text-amber-350 font-bold block uppercase tracking-wider">Fungicidas</span>
              <span className="text-lg font-bold text-amber-200 font-mono">{totalFungicida}</span>
            </div>
            <div className="bg-orange-950/15 hover:bg-orange-950/25 border border-orange-900/40 rounded-2xl p-3 transition duration-150">
              <span className="text-[10px] text-orange-355 font-bold block uppercase tracking-wider">Herbicidas</span>
              <span className="text-lg font-bold text-orange-200 font-mono">{totalHerbicida}</span>
            </div>
            <div className="bg-cyan-950/15 hover:bg-cyan-950/25 border border-cyan-900/40 rounded-2xl p-3 transition duration-150">
              <span className="text-[10px] text-cyan-355 font-bold block uppercase tracking-wider">Adubos</span>
              <span className="text-lg font-bold text-cyan-200 font-mono">{totalAdubo}</span>
            </div>
          </div>

          <div className="p-4 bg-neutral-950 rounded-2xl border border-neutral-850 text-xs text-neutral-350 leading-relaxed flex items-start gap-2 bg-neutral-950/20 m-0">
            <Droplets className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <p className="text-[11px] leading-relaxed text-neutral-400">
              <strong>Controle Integrado de Pragas (MIP):</strong> Busque sempre intercalar o uso de defensivos químicos com caldas repelentes orgânicas e consórcios repelentes de plantas como Tagetes (Cravo-de-defunto).
            </p>
          </div>
        </div>

        {/* Últimas Ações Registradas */}
        <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Histórico de Aplicações Recentes</h3>
              <p className="text-neutral-400 text-xs mt-0.5">Últimos manejos lançados pela equipe diarista</p>
            </div>
            <button
              onClick={() => setActiveTab('manejos')}
              className="text-xs text-emerald-400 hover:text-emerald-350 font-bold uppercase focus:outline-none cursor-pointer"
            >
              Ver todos
            </button>
          </div>

          <div className="space-y-2.5">
            {ultimosManejos.length === 0 ? (
              <div className="text-center py-8 text-neutral-500 text-xs italic">
                Nenhum manejo registrado recentemente.
              </div>
            ) : (
              ultimosManejos.map((m) => (
                <div
                  key={m.id}
                  className="flex justify-between items-center bg-neutral-950 hover:bg-neutral-900/40 p-3 rounded-2xl border border-neutral-850 transition"
                >
                  <div className="space-y-0.5 pr-2 truncate">
                    <span className="text-xs font-bold text-white block truncate">{m.produto}</span>
                    <span className="block text-[10px] text-neutral-400 truncate">
                      Canteiro: <strong>{m.canteiroNome}</strong> &bull; Responsável: {m.responsavelNome}
                    </span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] bg-emerald-950/30 border border-emerald-900/50 text-emerald-300 px-2.5 py-0.5 rounded-lg font-bold uppercase">
                      {m.tipo}
                    </span>
                    <span className="block text-[10px] text-neutral-550 font-mono mt-0.5 font-medium">
                      {new Date(m.data + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* Cronograma de Próximas Aplicações Planejadas de Defensivos e Fertilizantes */}
      <div className="bg-neutral-900/40 border border-neutral-800 rounded-3xl p-6 shadow-md space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-emerald-450" />
              Cronograma de Próximas Aplicações Controladas (Planejamento de Campo)
            </h3>
            <p className="text-neutral-450 text-[11px] mt-0.5">
              Acompanhamento de prazos de carência, produtos associados e equipe responsável para evitar reincidência de pragas ou desnutrição
            </p>
          </div>
          <button
            onClick={() => setActiveTab('manejos')}
            className="text-[11px] bg-neutral-950 border border-neutral-800 hover:border-emerald-500/30 text-emerald-400 hover:text-emerald-300 font-bold px-3 py-1.5 rounded-xl transition cursor-pointer"
          >
            Acessar Manejos &rarr;
          </button>
        </div>

        {(() => {
          const proximasAplicacoes = manejos
            .filter(m => m.proximaAplicacao)
            .sort((a, b) => new Date(a.proximaAplicacao!).getTime() - new Date(b.proximaAplicacao!).getTime());

          const getProximaDiasInfo = (dateStr: string) => {
            const hoje = new Date();
            hoje.setHours(0,0,0,0);
            const limite = new Date(dateStr + 'T12:00:00');
            limite.setHours(0,0,0,0);
            const diffMs = limite.getTime() - hoje.getTime();
            const diffDias = Math.floor(diffMs / (1000 * 60 * 60 * 24));
            
            if (diffDias < 0) {
              return { text: `ATRASADA (${Math.abs(diffDias)}d 🚨)`, style: 'text-rose-400 bg-rose-955/20 border-rose-900/40' };
            } else if (diffDias === 0) {
              return { text: 'HOJE ⚠️', style: 'text-amber-400 bg-amber-955/20 border-amber-900/35 animate-pulse font-extrabold' };
            } else if (diffDias === 1) {
              return { text: 'AMANHÃ', style: 'text-yellow-300 bg-yellow-955/20 border-yellow-905/40 font-bold' };
            } else {
              return { text: `Em ${diffDias} dias`, style: 'text-emerald-300 bg-emerald-955/20 border-emerald-900/30 font-semibold' };
            }
          };

          if (proximasAplicacoes.length === 0) {
            return (
              <div className="bg-neutral-950/60 p-6 rounded-2xl border border-neutral-850/60 text-center text-xs text-neutral-500 italic">
                Nenhuma próxima aplicação agendada no momento. Cadastre novas aplicações no painel de manejos definindo o campo "Planejamento da Próxima Aplicação".
              </div>
            );
          }

          return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {proximasAplicacoes.map((pa) => {
                const info = getProximaDiasInfo(pa.proximaAplicacao!);
                return (
                  <div 
                    key={pa.id}
                    className="bg-neutral-950/60 border border-neutral-850 hover:border-neutral-750 p-4 rounded-2xl transition duration-150 flex flex-col justify-between space-y-3"
                  >
                    <div className="flex justify-between items-start gap-1">
                      <div className="truncate">
                        <span className="text-xs font-black text-white block truncate">{pa.produto}</span>
                        <span className="text-[10px] text-emerald-400 block truncate font-bold">Canteiro: {pa.canteiroNome}</span>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase text-center border shrink-0 ${info.style}`}>
                        {info.text}
                      </span>
                    </div>

                    <div className="border-t border-neutral-900 pt-2 text-[10px] text-neutral-450 space-y-1">
                      <div className="flex justify-between">
                        <span>Reaplicador sugerido:</span>
                        <strong className="text-white">{pa.responsavelNome || 'Não informado'}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Data limite:</span>
                        <strong className="text-amber-400 font-mono">
                          {new Date(pa.proximaAplicacao! + 'T12:00:00').toLocaleDateString('pt-BR')}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Última dose registrada:</span>
                        <strong className="text-neutral-350">{pa.dosagem}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
