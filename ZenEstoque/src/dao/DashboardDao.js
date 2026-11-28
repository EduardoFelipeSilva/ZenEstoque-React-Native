// Números do painel inicial (Home), calculados a partir das tabelas.
// Versão 2: estoque baixo pelo mínimo de cada produto, itens vencendo e
// faturamento pelo valor gravado em cada venda.
import * as db from '../database/db';
import EstoqueDao from './EstoqueDao';
import VendaDao from './VendaDao';
import PedidoDao from './PedidoDao';

const DashboardDao = {
  resumo: async () => {
    const [produtos, armazenamentos, estoques, vendas, financeiro, vendidoHoje] = await Promise.all([
      db.selectAll('produto'),
      db.selectAll('armazenamento'),
      EstoqueDao.selectTodos(),
      PedidoDao.selectDashboard({ pagina: 1, ordenarPor: 'id_pedido', ordem: 'DESC', status: 'concluido' }),
      VendaDao.financeiro(),
      VendaDao.totalVendidoHoje(),
    ]);

    const itensEstoque = estoques.reduce((s, e) => s + (Number(e.quantidade) || 0), 0);
    const valorEstoque = estoques.reduce((s, e) => s + (Number(e.quantidade) || 0) * e.custo, 0);

    // Um item por produto, com o total de todos os locais
    const porProduto = {};
    estoques
      .filter((e) => e.baixo)
      .forEach((e) => {
        const g = porProduto[e.id_produto];
        if (!g) porProduto[e.id_produto] = { ...e, quantidade: e.total_produto, locais: [e.armazenamento_nome] };
        else g.locais.push(e.armazenamento_nome);
      });
    const listaBaixo = Object.values(porProduto).map((g) => ({
      ...g,
      armazenamento_nome: g.locais.length > 1 ? `${g.locais.length} locais` : g.locais[0],
    }));
    const estoqueBaixo = [...listaBaixo]
      .sort((a, b) => a.quantidade / (a.estoque_minimo || 1) - b.quantidade / (b.estoque_minimo || 1))
      .slice(0, 5);

    const vencendo = estoques
      .filter((e) => e.vencendo && Number(e.quantidade) > 0)
      .sort((a, b) => a.dias_para_vencer - b.dias_para_vencer)
      .slice(0, 5);

    // Versão 3: últimas vendas são pedidos (podem ter vários itens)
    const ultimasVendas = vendas.itens.slice(0, 5).map((p) => ({
      id_venda: p.id_pedido,
      produto: p.resumo_itens || `Pedido #${p.id_pedido}`,
      data_venda: p.data_pedido,
      quantidade: p.quantidade_itens,
      periodo: p.forma_pagamento || '',
      valor: p.total,
    }));

    return {
      totalProdutos: produtos.length,
      itensEstoque,
      valorEstoque,
      totalLocais: armazenamentos.length,
      vendasHoje: vendidoHoje,
      faturamentoHoje: financeiro.faturamentoHoje,
      lucroHoje: financeiro.lucroHoje,
      lucroTotal: financeiro.lucro,
      totalBaixo: listaBaixo.length,
      totalVencendo: estoques.filter((e) => e.vencendo && Number(e.quantidade) > 0).length,
      estoqueBaixo,
      vencendo,
      ultimasVendas,
    };
  },
};

export default DashboardDao;
