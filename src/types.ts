/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Canteiro {
  id: string;
  nome: string;
  largura: number; // em metros
  comprimento: number; // em metros
  area: number; // em metros quadrados (m²)
  cultura?: string; // cultura principal (ex: Alface, Cenoura)
  plantasPorM2: number; // Densidade aproximada de plantas/m²
  totalPlantasEstimado: number; // area * plantasPorM2
  fotoUrl?: string; // Base64 ou URL da foto
  observacoes?: string;
  setor?: string; // Setor do canteiro (ex: 'Setor 1', 'Setor 2', etc.)
  createdAt: string;
}

export type TipoManejo = 'Inseticida' | 'Fungicida' | 'Herbicida' | 'Adubo';

export interface Manejo {
  id: string;
  canteiroId: string; // Canteiro onde foi aplicado
  canteiroNome?: string; // Para exibição facilitada
  data: string; // ISO ou YYYY-MM-DD
  tipo: TipoManejo;
  produto: string; // Nome comercial ou químico
  dosagem: string; // ex: "50ml / 10L", "200g / canteiro"
  responsavelId: string; // ID do Funcionário que aplicou
  responsavelNome?: string; // Nome do funcionário para visualização
  observacoes?: string;
  proximaAplicacao?: string; // Data da próxima aplicação (YYYY-MM-DD)
  createdAt: string;
}

export interface Funcionario {
  id: string;
  nome: string;
  valorDiaria: number; // Valor pago pela diária em R$
  telefone?: string;
  observacoes?: string;
  createdAt: string;
}

export interface RegistroDiaria {
  id: string;
  funcionarioId: string;
  funcionarioNome?: string; // Nome para visualização
  data: string; // Data do dia trabalhado
  atividades: string; // O que foi feito (ex: Carpa, Plantio, Colheita)
  valor: number; // Valor a ser pago (pode herdar da diária padrão ou ser customizado)
  pago: boolean; // Se já foi pago
  createdAt: string;
}

export interface CulturaPreset {
  nome: string;
  plantasPorM2: number;
  espacamentoEntreFileirasCm: number;
  espacamentoEntrePlantasCm: number;
  descricao: string;
  grupo: string;          // Grupo botânico/agrícola (ex: Folhosas, Raízes)
  nomeCientifico: string;  // Nome científico (ex: Lactuca sativa)
}

// Lista de culturas recomendadas de exemplo
export const CULTURAS_PRESETS: CulturaPreset[] = [
  {
    nome: 'Alface (Sativa)',
    grupo: 'Folhosas',
    nomeCientifico: 'Lactuca sativa',
    plantasPorM2: 16,
    espacamentoEntreFileirasCm: 25,
    espacamentoEntrePlantasCm: 25,
    descricao: 'Recomendado espaçamento de 25x25cm ou 30x30cm.'
  },
  {
    nome: 'Tomate',
    grupo: 'Hortaliças de Fruto (Solonáceas)',
    nomeCientifico: 'Solanum lycopersicum',
    plantasPorM2: 2.5,
    espacamentoEntreFileirasCm: 80,
    espacamentoEntrePlantasCm: 50,
    descricao: 'Recomendado espaçamento de 80x50cm em tutorado simples.'
  },
  {
    nome: 'Cenoura',
    grupo: 'Raízes e Tubérculos',
    nomeCientifico: 'Daucus carota',
    plantasPorM2: 50,
    espacamentoEntreFileirasCm: 20,
    espacamentoEntrePlantasCm: 10,
    descricao: 'Recomendado espaçamento de 20x10cm.'
  },
  {
    nome: 'Repolho',
    grupo: 'Hortaliças de Folha (Brassicáceas)',
    nomeCientifico: 'Brassica oleracea var. capitata',
    plantasPorM2: 5.5,
    espacamentoEntreFileirasCm: 60,
    espacamentoEntrePlantasCm: 40,
    descricao: 'Recomendado espaçamento de 60x40cm para cabeças médias.'
  },
  {
    nome: 'Brócolis',
    grupo: 'Inflorescências (Brassicáceas)',
    nomeCientifico: 'Brassica oleracea var. italica',
    plantasPorM2: 4,
    espacamentoEntreFileirasCm: 50,
    espacamentoEntrePlantasCm: 50,
    descricao: 'Recomendado espaçamento de 50x50cm.'
  },
  {
    nome: 'Morango',
    grupo: 'Fruto Rasteiro',
    nomeCientifico: 'Fragaria x ananassa',
    plantasPorM2: 8,
    espacamentoEntreFileirasCm: 35,
    espacamentoEntrePlantasCm: 35,
    descricao: 'Recomendado espaçamento em canteiros elevados.'
  },
  {
    nome: 'Cebolinha / Coentro',
    grupo: 'Ervas e Condimentos',
    nomeCientifico: 'Allium fistulosum / Coriandrum sativum',
    plantasPorM2: 100,
    espacamentoEntreFileirasCm: 10,
    espacamentoEntrePlantasCm: 10,
    descricao: 'Ideal para plantio denso, maços rentáveis.'
  }
];

// Dicionário inteligente para detecção automática ao cadastrar plantas/culturas customizadas
export const DIGICIONARIO_PLANTAS: Record<string, { grupo: string; nomeCientifico: string; espFileiras: number; espPlantas: number; descricao: string }> = {
  alface: { grupo: 'Folhosas', nomeCientifico: 'Lactuca sativa', espFileiras: 25, espPlantas: 25, descricao: 'Hortaliça folhosa com ciclo de 45 a 70 dias.' },
  tomate: { grupo: 'Hortaliças de Fruto (Solonáceas)', nomeCientifico: 'Solanum lycopersicum', espFileiras: 80, espPlantas: 50, descricao: 'Requer tutoramento e podas de brotações laterais.' },
  cenoura: { grupo: 'Raízes e Tubérculos', nomeCientifico: 'Daucus carota', espFileiras: 20, espPlantas: 10, descricao: 'Desenvolve-se melhor em solos arenosos livres de pedras.' },
  repolho: { grupo: 'Hortaliças de Folha (Brassicáceas)', nomeCientifico: 'Brassica oleracea var. capitata', espFileiras: 60, espPlantas: 40, descricao: 'Desenvolve cabeça compacta apreciada crua ou cozida.' },
  brocolis: { grupo: 'Inflorescências (Brassicáceas)', nomeCientifico: 'Brassica oleracea var. italica', espFileiras: 50, espPlantas: 50, descricao: 'Aprecia temperaturas amenas e boa adubação orgânica.' },
  brócolis: { grupo: 'Inflorescências (Brassicáceas)', nomeCientifico: 'Brassica oleracea var. italica', espFileiras: 50, espPlantas: 50, descricao: 'Aprecia temperaturas amenas e boa adubação orgânica.' },
  morango: { grupo: 'Fruto Rasteiro', nomeCientifico: 'Fragaria x ananassa', espFileiras: 35, espPlantas: 35, descricao: 'Prefere solos ácidos e cobertura vegetal do solo mulching.' },
  cebolinha: { grupo: 'Ervas e Condimentos', nomeCientifico: 'Allium fistulosum', espFileiras: 15, espPlantas: 10, descricao: 'Muito tolerante e de constante rebrota pós-colheita.' },
  coentro: { grupo: 'Ervas e Condimentos', nomeCientifico: 'Coriandrum sativum', espFileiras: 20, espPlantas: 10, descricao: 'Gosta de sol direto e irrigação moderada frequente.' },
  abobrinha: { grupo: 'Hortaliças de Fruto (Cucurbitáceas)', nomeCientifico: 'Cucurbita pepo', espFileiras: 100, espPlantas: 80, descricao: 'Necessita de polinização por insetos para fixação de frutos.' },
  berinjela: { grupo: 'Hortaliças de Fruto (Solonáceas)', nomeCientifico: 'Solanum melongena', espFileiras: 80, espPlantas: 60, descricao: 'Ciclo longo, gosta de calor e água em abundância.' },
  pimentao: { grupo: 'Hortaliças de Fruto (Solonáceas)', nomeCientifico: 'Capsicum annuum', espFileiras: 80, espPlantas: 40, descricao: 'Aprecia solos ricos em matéria orgânica e bem drenados.' },
  pimentão: { grupo: 'Hortaliças de Fruto (Solonáceas)', nomeCientifico: 'Capsicum annuum', espFileiras: 80, espPlantas: 40, descricao: 'Aprecia solos ricos em matéria orgânica e bem drenados.' },
  couve: { grupo: 'Folhosas', nomeCientifico: 'Brassica oleracea var. acephala', espFileiras: 80, espPlantas: 50, descricao: 'Folhas ricas em ferro, colheita escalonada de fora para dentro.' },
  rucula: { grupo: 'Folhosas', nomeCientifico: 'Eruca vesicaria', espFileiras: 20, espPlantas: 10, descricao: 'Sabor picante característico, ciclo curtíssimo (30 a 40 dias).' },
  rúcula: { grupo: 'Folhosas', nomeCientifico: 'Eruca vesicaria', espFileiras: 20, espPlantas: 10, descricao: 'Sabor picante característico, ciclo curtíssimo (30 a 40 dias).' },
  espinafre: { grupo: 'Folhosas', nomeCientifico: 'Spinacia oleracea', espFileiras: 30, espPlantas: 15, descricao: 'Gosta de temperaturas amenas e sombreamento parcial.' },
  beterraba: { grupo: 'Raízes e Tubérculos', nomeCientifico: 'Beta vulgaris', espFileiras: 30, espPlantas: 10, descricao: 'Desenvolve raiz tuberosa rica em açúcar e carotenoides.' },
  rabanete: { grupo: 'Raízes e Tubérculos', nomeCientifico: 'Raphanus sativus', espFileiras: 15, espPlantas: 5, descricao: 'Ciclo hiper-rápido de 20-25 dias, excelente em consórcios.' },
  alho: { grupo: 'Bulbos e Condimentos', nomeCientifico: 'Allium sativum', espFileiras: 35, espPlantas: 10, descricao: 'Gosta de frio para bulbificação e solo muito fofo.' },
  cebola: { grupo: 'Bulbos e Condimentos', nomeCientifico: 'Allium cepa', espFileiras: 25, espPlantas: 10, descricao: 'Exige fotoperíodo correto de horas de luz para produzir bulbos.' },
  salsa: { grupo: 'Ervas e Condimentos', nomeCientifico: 'Petroselinum crispum', espFileiras: 25, espPlantas: 10, descricao: 'Germinação lenta, mas produção duradoura e versátil.' },
  salsinha: { grupo: 'Ervas e Condimentos', nomeCientifico: 'Petroselinum crispum', espFileiras: 25, espPlantas: 10, descricao: 'Germinação lenta, mas produção duradoura e versátil.' },
  manjericao: { grupo: 'Ervas e Condimentos', nomeCientifico: 'Ocimum basilicum', espFileiras: 40, espPlantas: 30, descricao: 'Extremamente aromático, repele pragas e gosta de sol pleno.' },
  manjericão: { grupo: 'Ervas e Condimentos', nomeCientifico: 'Ocimum basilicum', espFileiras: 40, espPlantas: 30, descricao: 'Extremamente aromático, repele pragas e gosta de sol pleno.' },
  batata: { grupo: 'Raízes e Tubérculos', nomeCientifico: 'Solanum tuberosum', espFileiras: 80, espPlantas: 30, descricao: 'Exige amontoas frequentes de terra cobrindo os tubérculos.' },
  mandioca: { grupo: 'Raízes e Tubérculos', nomeCientifico: 'Manihot esculenta', espFileiras: 100, espPlantas: 60, descricao: 'Sustentabilidade de amido, rústica e colheita em 8 a 18 meses.' },
  milho: { grupo: 'Cereais', nomeCientifico: 'Zea mays', espFileiras: 90, espPlantas: 20, descricao: 'Necessita polinização pelo vento cruzada em pequenos blocos.' },
  feijao: { grupo: 'Leguminosas', nomeCientifico: 'Phaseolus vulgaris', espFileiras: 50, espPlantas: 10, descricao: 'Fixadora de nitrogênio do ar através de nódulos radiculares.' },
  feijão: { grupo: 'Leguminosas', nomeCientifico: 'Phaseolus vulgaris', espFileiras: 50, espPlantas: 10, descricao: 'Fixadora de nitrogênio do ar através de nódulos radiculares.' },
  ervilha: { grupo: 'Leguminosas', nomeCientifico: 'Pisum sativum', espFileiras: 50, espPlantas: 20, descricao: 'Aprecia clima frio, necessita tutoramento fino de galhos.' },
  melancia: { grupo: 'Hortaliças de Fruto (Cucurbitáceas)', nomeCientifico: 'Citrullus lanatus', espFileiras: 200, espPlantas: 150, descricao: 'Planta rasteira, requer espaço amplo e calor constante.' },
  melao: { grupo: 'Hortaliças de Fruto (Cucurbitáceas)', nomeCientifico: 'Cucumis melo', espFileiras: 150, espPlantas: 100, descricao: 'Gosta de solos bem aerados e irrigação por gotejamento.' },
  melão: { grupo: 'Hortaliças de Fruto (Cucurbitáceas)', nomeCientifico: 'Cucumis melo', espFileiras: 150, espPlantas: 100, descricao: 'Gosta de solos bem aerados e irrigação por gotejamento.' },
  pepino: { grupo: 'Hortaliças de Fruto (Cucurbitáceas)', nomeCientifico: 'Cucumis sativus', espFileiras: 100, espPlantas: 50, descricao: 'Ótimo em tutoramento vertical poupando metros de área.' }
};

// Tenta inferir as informações de qualquer cultura baseado no nome digitado
export function inferirInformacoesCultura(nomeCultura: string): { grupo: string; nomeCientifico: string; espFileiras: number; espPlantas: number; descricao: string } {
  const normalizado = nomeCultura.toLowerCase().trim();
  
  // 1. Busca exata no dicionário ou substring simples
  for (const [chave, info] of Object.entries(DIGICIONARIO_PLANTAS)) {
    if (normalizado.includes(chave) || chave.includes(normalizado)) {
      return info;
    }
  }

  // 2. Classificação heurística padrão para caso não encontre
  if (normalizado.includes('alface') || normalizado.includes('couve') || normalizado.includes('rúcula') || normalizado.includes('rucula') || normalizado.includes('folha') || normalizado.includes('chá') || normalizado.includes('espinasfre')) {
    return { grupo: 'Folhosas', nomeCientifico: 'Spp.', espFileiras: 25, espPlantas: 25, descricao: 'Cultivada pelas folhas tenras comestíveis.' };
  }
  if (normalizado.includes('pimenta') || normalizado.includes('tomate') || normalizado.includes('fruto') || normalizado.includes('quiabo') || normalizado.includes('vagem') || normalizado.includes('chuchu')) {
    return { grupo: 'Hortaliças de Fruto', nomeCientifico: 'Spp.', espFileiras: 80, espPlantas: 50, descricao: 'Planta produtora de frutos nutritivos e saborosos.' };
  }
  if (normalizado.includes('raiz') || normalizado.includes('batata') || normalizado.includes('cará') || normalizado.includes('tubérculo') || normalizado.includes('mandioca')) {
    return { grupo: 'Raízes e Tubérculos', nomeCientifico: 'Spp.', espFileiras: 30, espPlantas: 15, descricao: 'Armazena reservas nutricionais subterrâneas de alto valor carboidrato.' };
  }
  if (normalizado.includes('hortelã') || normalizado.includes('orégano') || normalizado.includes('ervas') || normalizado.includes('alecrim') || normalizado.includes('sálvia') || normalizado.includes('tempero')) {
    return { grupo: 'Ervas e Condimentos', nomeCientifico: 'Spp.', espFileiras: 30, espPlantas: 20, descricao: 'Ervas aromáticas ideais para temperos frescos refinados.' };
  }

  return {
    grupo: 'Hortaliças Gerais (Outras)',
    nomeCientifico: 'Spp.',
    espFileiras: 40,
    espPlantas: 30,
    descricao: 'Cultura personalizada cadastrada pelo produtor.'
  };
}
