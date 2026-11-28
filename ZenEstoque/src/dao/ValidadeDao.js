// Validades (versão 4): lotes com data de validade, separados por faixa de
// cor, com a promoção automática de cada lote e os avisos do app.
import * as db from '../database/db';
import { diasAte } from '../utils/formatar';
import { faixaPorDias, percentualPromocao, precoPromocional, LIMITE_AMARELO } from '../utils/validade';
import EstoqueDao from './EstoqueDao';
import ConfiguracaoDao from './ConfiguracaoDao';

const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;

const ValidadeDao = {
  // Lotes com quantidade e validade, do que vence primeiro ao último
  lotes: async () => {
    const [linhas, cfg] = await Promise.all([EstoqueDao.selectTodos(), ConfiguracaoDao.get()]);
    return linhas
      .filter((e) => Number(e.quantidade) > 0 && e.data_validade)
      .map((e) => {
        const pct = percentualPromocao(e.dias_para_vencer, cfg);
        return {
          ...e,
          faixa: faixaPorDias(e.dias_para_vencer).chave,
          promocao_pct: pct,
          preco_promocional: pct ? precoPromocional(e.preco, e.custo, pct) : null,
          valor_custo: arred(Number(e.quantidade) * e.custo),
        };
      })
      .sort((a, b) => a.dias_para_vencer - b.dias_para_vencer || a.produto_nome.localeCompare(b.produto_nome, 'pt-BR'));
  },

  resumo: (lotes) => {
    const base = { vencido: 0, vermelho: 0, amarelo: 0, verde: 0 };
    const unidades = { ...base };
    const custo = { ...base };
    lotes.forEach((l) => {
      base[l.faixa] += 1;
      unidades[l.faixa] += Number(l.quantidade);
      custo[l.faixa] = arred(custo[l.faixa] + l.valor_custo);
    });
    return { lotes: base, unidades, custo, emPromocao: lotes.filter((l) => l.promocao_pct > 0).length };
  },

  // Avisos do sino: lotes vencidos ou que vencem em até 7 dias
  contarAvisos: async () => {
    const estoques = await db.selectAll('estoque');
    return estoques.filter((e) => {
      if (!(Number(e.quantidade) > 0) || !e.data_validade) return false;
      const d = diasAte(e.data_validade);
      return d !== null && d <= LIMITE_AMARELO;
    }).length;
  },
};

export default ValidadeDao;
