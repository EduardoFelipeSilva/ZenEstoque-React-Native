// Histórico de movimentações do estoque (tabela nova na versão 2).
// Toda entrada, saída ou novo cadastro de estoque grava uma linha aqui,
// com o saldo antes e depois e quem fez a operação.
import * as db from '../database/db';
import { selectDashboard } from '../utils/consulta';

export const TIPOS_MOVIMENTACAO = {
  entrada: { rotulo: 'Entrada', icone: 'arrow-down', tom: 'success', sinal: '+' },
  saida: { rotulo: 'Saída', icone: 'arrow-up', tom: 'danger', sinal: '−' },
  ajuste: { rotulo: 'Ajuste', icone: 'construct', tom: 'warning', sinal: '±' },
  perda: { rotulo: 'Perda', icone: 'trash', tom: 'danger', sinal: '−' },
  transferencia: { rotulo: 'Transferência', icone: 'swap-horizontal', tom: 'info', sinal: '⇄' },
  estorno: { rotulo: 'Estorno', icone: 'arrow-undo', tom: 'purple', sinal: '+' },
};

const MovimentacaoDao = {
  registrar: ({ estoque, tipo, quantidade, saldoAnterior, saldoAtual, idUser = null, idVenda = null, observacao = '' }) =>
    db.insert('movimentacao', {
      id_estoque: estoque.id_estoque,
      id_produto: estoque.id_produto,
      id_armazenamento: estoque.id_armazenamento,
      tipo,
      quantidade: Number(quantidade),
      saldo_anterior: Number(saldoAnterior),
      saldo_atual: Number(saldoAtual),
      id_user: idUser,
      id_venda: idVenda,
      observacao: observacao || '',
      created_at: new Date().toISOString(),
    }),

  selectDashboard: async ({ busca = '', tipo = null, ordenarPor = 'id_movimentacao', ordem = 'DESC', pagina = 1 }) => {
    const [movs, produtos, locais, usuarios] = await Promise.all([
      db.selectAll('movimentacao'),
      db.selectAll('produto'),
      db.selectAll('armazenamento'),
      db.selectAll('users'),
    ]);
    const nome = (linhas, pk) => Object.fromEntries(linhas.map((l) => [l[pk], l.nome]));
    const prod = nome(produtos, 'id_produto');
    const loc = nome(locais, 'id_armazenamento');
    const usu = nome(usuarios, 'id_user');
    const linhas = movs
      .filter((m) => !tipo || m.tipo === tipo)
      .map((m) => ({
        ...m,
        produto: prod[m.id_produto] || 'Produto excluído',
        armazenamento: loc[m.id_armazenamento] || '—',
        usuario: usu[m.id_user] || '',
      }));
    return selectDashboard(linhas, {
      busca,
      colunasBusca: ['produto', 'armazenamento', 'usuario', 'observacao', 'tipo'],
      ordenarPor,
      ordem,
      pagina,
    });
  },

  resumo: async () => {
    const movs = await db.selectAll('movimentacao');
    const soma = (...tipos) =>
      movs.filter((m) => tipos.includes(m.tipo)).reduce((s, m) => s + (Number(m.quantidade) || 0), 0);
    return { total: movs.length, entradas: soma('entrada', 'estorno'), saidas: soma('saida', 'perda') };
  },
};

export default MovimentacaoDao;
