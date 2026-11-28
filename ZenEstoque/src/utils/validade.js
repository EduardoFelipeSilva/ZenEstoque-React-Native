// Regras de validade e de promoção automática (versão 4).
//
// Faixas (dias que faltam para vencer):
//   vencido  -> já passou da data (não pode ser vendido)
//   vermelho -> até 2 dias
//   amarelo  -> de 3 a 7 dias
//   verde    -> mais de 7 dias
import { diasAte } from './formatar';

export const LIMITE_VERMELHO = 2;
export const LIMITE_AMARELO = 7;

export const FAIXAS = {
  vencido: { chave: 'vencido', titulo: 'Vencidos', rotulo: 'Vencido', tom: 'danger', icone: 'close-circle', ordem: 0 },
  vermelho: { chave: 'vermelho', titulo: 'Até 2 dias', rotulo: 'Urgente', tom: 'danger', icone: 'alert-circle', ordem: 1 },
  amarelo: { chave: 'amarelo', titulo: '3 a 7 dias', rotulo: 'Atenção', tom: 'warning', icone: 'time', ordem: 2 },
  verde: { chave: 'verde', titulo: 'Mais de 7 dias', rotulo: 'No prazo', tom: 'success', icone: 'checkmark-circle', ordem: 3 },
};

export const faixaPorDias = (dias) => {
  if (dias === null || dias === undefined) return null;
  if (dias < 0) return FAIXAS.vencido;
  if (dias <= LIMITE_VERMELHO) return FAIXAS.vermelho;
  if (dias <= LIMITE_AMARELO) return FAIXAS.amarelo;
  return FAIXAS.verde;
};

export const faixaDaData = (dataISO) => faixaPorDias(diasAte(dataISO));

export const textoDias = (dias) => {
  if (dias === null || dias === undefined) return 'Sem validade';
  if (dias < -1) return `Venceu há ${-dias} dias`;
  if (dias === -1) return 'Venceu ontem';
  if (dias === 0) return 'Vence hoje';
  if (dias === 1) return 'Vence amanhã';
  return `Vence em ${dias} dias`;
};

// Configuração padrão da promoção automática
export const PROMO_PADRAO = { id_configuracao: 1, promo_ativa: true, promo_amarelo: 15, promo_vermelho: 30 };

// Percentual de promoção de um lote pela validade (0 = sem promoção)
export const percentualPromocao = (dias, cfg = PROMO_PADRAO) => {
  if (!cfg?.promo_ativa || dias === null || dias === undefined || dias < 0) return 0;
  if (dias <= LIMITE_VERMELHO) return Number(cfg.promo_vermelho) || 0;
  if (dias <= LIMITE_AMARELO) return Number(cfg.promo_amarelo) || 0;
  return 0;
};

const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Preço com promoção. Regra: a promoção nunca vende abaixo do custo.
export const precoPromocional = (preco, custo, pct) => {
  const p = Number(preco) || 0;
  if (!pct) return p;
  return Math.max(arred(Number(custo) || 0), arred(p * (1 - pct / 100)));
};

// Data (ISO) da validade a partir de hoje + prazo do produto
export const validadePadrao = (dias, base = new Date()) => {
  if (!dias) return null;
  const d = new Date(base);
  d.setDate(d.getDate() + Number(dias));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Distribui uma quantidade pelos lotes (já em ordem FEFO) e devolve as
// partes com o preço unitário de cada lote e o valor total.
export const dividirPorLotes = (lotes, quantidade) => {
  let falta = quantidade;
  const partes = [];
  for (const l of lotes) {
    if (falta <= 0) break;
    const tira = Math.min(falta, Number(l.quantidade) || 0);
    if (tira > 0) {
      partes.push({ lote: l, quantidade: tira, unitario: l.preco_unitario, valor: arred(tira * l.preco_unitario) });
      falta -= tira;
    }
  }
  return { partes, falta, valor: arred(partes.reduce((s, p) => s + p.valor, 0)) };
};
