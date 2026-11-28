// Espelho do VendaDao.php. Versão 2: a venda guarda o preço e o custo do
// momento (o valor não muda se o preço do produto mudar depois), a forma
// de pagamento e quem registrou.
import * as db from '../database/db';
import { selectDashboard } from '../utils/consulta';
import { hojeISO } from '../utils/formatar';

const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Valor da venda: o gravado ou, em vendas antigas, quantidade × preço atual
const valorDaVenda = (v, produto) =>
  v.valor_total != null ? Number(v.valor_total) : arred((Number(v.quantidade) || 0) * (Number(produto?.preco) || 0));

const lucroDaVenda = (v, produto) => {
  const custo = v.custo_unitario != null ? Number(v.custo_unitario) : Number(produto?.custo) || 0;
  return arred(valorDaVenda(v, produto) - custo * (Number(v.quantidade) || 0));
};

const selectComJoins = async () => {
  const [vendas, produtos, armazenamentos, periodos, formas, usuarios] = await Promise.all([
    db.selectAll('venda'),
    db.selectAll('produto'),
    db.selectAll('armazenamento'),
    db.selectAll('periodo'),
    db.selectAll('forma_pagamento'),
    db.selectAll('users'),
  ]);
  const nome = (linhas, pk, id) => (linhas.find((l) => l[pk] === id) || {}).nome || null;

  return vendas.map((v) => {
    const produto = produtos.find((p) => p.id_produto === v.id_produto);
    return {
      ...v,
      produto: produto?.nome || null,
      armazenamento: nome(armazenamentos, 'id_armazenamento', v.id_armazenamento),
      periodo: nome(periodos, 'id_periodo', v.id_periodo),
      forma_pagamento: nome(formas, 'id_forma_pagamento', v.id_forma_pagamento),
      usuario: nome(usuarios, 'id_user', v.id_user),
      valor_total: valorDaVenda(v, produto),
      lucro: lucroDaVenda(v, produto),
    };
  });
};

const ativas = async () => (await db.selectAll('venda')).filter((v) => !v.cancelada);

const VendaDao = {
  selectComJoins: () => selectComJoins(),

  insert: (venda) => {
    const quantidade = Number(venda.quantidade) || 0;
    const unit = Number(venda.valor_unitario) || 0;
    return db.insert('venda', {
      id_pedido: venda.id_pedido ?? null,
      cancelada: false,
      id_estoque: venda.id_estoque,
      id_produto: venda.id_produto,
      id_armazenamento: venda.id_armazenamento,
      id_periodo: venda.id_periodo,
      quantidade,
      data_venda: venda.data_venda,
      valor_unitario: unit,
      promocao_pct: Number(venda.promocao_pct) || 0,
      custo_unitario: Number(venda.custo_unitario) || 0,
      // valor_total já vem com o desconto rateado quando é venda do caixa
      valor_total: venda.valor_total != null ? arred(venda.valor_total) : arred(unit * quantidade),
      id_forma_pagamento: venda.id_forma_pagamento ?? null,
      id_user: venda.id_user ?? null,
      observacao: venda.observacao || '',
      created_at: new Date().toISOString(),
    });
  },

  selectDashboard: async ({ busca = '', ordenarPor = 'id_venda', ordem = 'DESC', pagina = 1 }) =>
    selectDashboard(await selectComJoins(), {
      busca,
      colunasBusca: ['produto', 'armazenamento', 'periodo', 'data_venda', 'forma_pagamento', 'usuario'],
      ordenarPor,
      ordem,
      pagina,
    }),

  // SELECT COUNT(*) FROM venda (vendas canceladas não contam)
  totalVendas: async () => (await ativas()).length,

  // SELECT SUM(quantidade) FROM venda WHERE data_venda = CURDATE()
  totalVendidoHoje: async () => {
    const hoje = hojeISO();
    return (await ativas())
      .filter((v) => v.data_venda === hoje)
      .reduce((soma, v) => soma + (Number(v.quantidade) || 0), 0);
  },

  // SELECT SUM(quantidade) FROM venda
  totalQuantidadeVendida: async () =>
    (await ativas()).reduce((soma, v) => soma + (Number(v.quantidade) || 0), 0),

  // Faturamento e lucro (total e de hoje)
  financeiro: async () => {
    const linhas = (await selectComJoins()).filter((v) => !v.cancelada);
    const hoje = hojeISO();
    const soma = (lista, campo) => arred(lista.reduce((s, v) => s + (Number(v[campo]) || 0), 0));
    const deHoje = linhas.filter((v) => v.data_venda === hoje);
    return {
      faturamento: soma(linhas, 'valor_total'),
      lucro: soma(linhas, 'lucro'),
      faturamentoHoje: soma(deHoje, 'valor_total'),
      lucroHoje: soma(deHoje, 'lucro'),
    };
  },
};

export default VendaDao;
