// Relatórios (versão 3): vendas por dia, mais vendidos, formas de pagamento,
// categorias, valor parado por local e sugestão de reposição.
import * as db from '../database/db';
import PedidoDao from './PedidoDao';
import EstoqueDao from './EstoqueDao';
import ValidadeDao from './ValidadeDao';

const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;

const isoDe = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

const RelatorioDao = {
  // dias: 7 ou 30
  geral: async (dias = 7) => {
    const [pedidos, vendas, produtos, categorias, formas] = await Promise.all([
      PedidoDao.selectComJoins(),
      db.selectAll('venda'),
      db.selectAll('produto'),
      db.selectAll('categoria'),
      db.selectAll('forma_pagamento'),
    ]);
    const inicio = new Date();
    inicio.setDate(inicio.getDate() - (dias - 1));
    const inicioIso = isoDe(inicio);
    const ativos = pedidos.filter((p) => p.status !== 'cancelado' && p.data_pedido >= inicioIso);
    const vendasPeriodo = vendas.filter((v) => !v.cancelada && v.data_venda >= inicioIso);

    // Faturamento por dia
    const porDia = [];
    for (let i = dias - 1; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = isoDe(d);
      const doDia = ativos.filter((p) => p.data_pedido === iso);
      porDia.push({
        iso,
        rotulo: dias <= 7 ? DIAS_SEMANA[d.getDay()] : String(d.getDate()),
        total: arred(doDia.reduce((s, p) => s + p.total, 0)),
        pedidos: doDia.length,
      });
    }

    const faturamento = arred(ativos.reduce((s, p) => s + p.total, 0));
    const lucro = arred(ativos.reduce((s, p) => s + p.lucro, 0));
    const descontos = arred(ativos.reduce((s, p) => s + (Number(p.desconto) || 0), 0));

    // Mais vendidos (por quantidade)
    const porProduto = {};
    vendasPeriodo.forEach((v) => {
      const p = produtos.find((x) => x.id_produto === v.id_produto);
      const k = v.id_produto;
      porProduto[k] = porProduto[k] || { nome: p?.nome || 'Produto excluído', quantidade: 0, total: 0, id_categoria: p?.id_categoria };
      porProduto[k].quantidade += Number(v.quantidade) || 0;
      porProduto[k].total = arred(porProduto[k].total + (Number(v.valor_total) || 0));
    });
    const maisVendidos = Object.values(porProduto).sort((a, b) => b.quantidade - a.quantidade).slice(0, 5);

    // Por forma de pagamento
    const porForma = {};
    ativos.forEach((p) => {
      const nome = p.forma_pagamento || 'Não informado';
      porForma[nome] = arred((porForma[nome] || 0) + p.total);
    });
    const formasPagamento = Object.entries(porForma)
      .map(([nome, total]) => ({ nome, total, pct: faturamento ? total / faturamento : 0 }))
      .sort((a, b) => b.total - a.total);

    // Por categoria
    const porCat = {};
    Object.values(porProduto).forEach((p) => {
      const nome = categorias.find((c) => c.id_categoria === p.id_categoria)?.nome || 'Sem categoria';
      porCat[nome] = arred((porCat[nome] || 0) + p.total);
    });
    const categoriasVendidas = Object.entries(porCat)
      .map(([nome, total]) => ({ nome, total, pct: faturamento ? total / faturamento : 0 }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 6);

    return {
      dias,
      porDia,
      faturamento,
      lucro,
      descontos,
      margem: faturamento ? lucro / faturamento : 0,
      pedidos: ativos.length,
      cancelados: pedidos.filter((p) => p.status === 'cancelado' && p.data_pedido >= inicioIso).length,
      ticketMedio: ativos.length ? arred(faturamento / ativos.length) : 0,
      itensVendidos: vendasPeriodo.reduce((s, v) => s + (Number(v.quantidade) || 0), 0),
      maisVendidos,
      formasPagamento,
      categoriasVendidas,
      semFormas: formas.length === 0,
    };
  },

  // Valor de custo parado em cada local
  valorPorLocal: async () => {
    const estoques = await EstoqueDao.selectTodos();
    const porLocal = {};
    estoques.forEach((e) => {
      const k = e.armazenamento_nome || '—';
      porLocal[k] = porLocal[k] || { nome: k, valor: 0, itens: 0, capacidade: e.capacidade };
      porLocal[k].valor = arred(porLocal[k].valor + (Number(e.quantidade) || 0) * e.custo);
      porLocal[k].itens += Number(e.quantidade) || 0;
    });
    return Object.values(porLocal).sort((a, b) => b.valor - a.valor);
  },

  // Lista de compras: produtos abaixo do mínimo, agrupados por fornecedor.
  // Sugestão = completar até o dobro do mínimo.
  reposicao: async () => {
    const [produtos, estoques, fornecedores] = await Promise.all([
      db.selectAll('produto'),
      db.selectAll('estoque'),
      db.selectAll('fornecedor'),
    ]);
    const total = estoques.reduce((m, e) => ({ ...m, [e.id_produto]: (m[e.id_produto] || 0) + (Number(e.quantidade) || 0) }), {});
    const grupos = {};
    produtos.forEach((p) => {
      const minimo = Number(p.estoque_minimo ?? 30) || 0;
      const atual = total[p.id_produto] || 0;
      if (minimo <= 0 || atual >= minimo) return;
      const sugestao = minimo * 2 - atual;
      const forn = fornecedores.find((f) => f.id_fornecedor === p.id_fornecedor);
      const chave = forn ? forn.id_fornecedor : 0;
      grupos[chave] = grupos[chave] || {
        id_fornecedor: chave,
        fornecedor: forn?.nome || 'Sem fornecedor',
        telefone: forn?.telefone || '',
        itens: [],
        custoTotal: 0,
      };
      grupos[chave].itens.push({ id_produto: p.id_produto, nome: p.nome, atual, minimo, sugestao, custo: Number(p.custo) || 0 });
      grupos[chave].custoTotal = arred(grupos[chave].custoTotal + sugestao * (Number(p.custo) || 0));
    });
    return Object.values(grupos)
      .map((g) => ({ ...g, itens: g.itens.sort((a, b) => a.atual / a.minimo - b.atual / b.minimo) }))
      .sort((a, b) => (a.id_fornecedor === 0) - (b.id_fornecedor === 0) || b.itens.length - a.itens.length);
  },
};

export default RelatorioDao;

// ---------------------------------------------------------------------------
// Exportação (versão 4): monta as tabelas que vão para o Excel/PDF.
// tipo: 'vendas' (para o contador), 'resumo' ou 'validades'
// ---------------------------------------------------------------------------
const hora = (iso) => (iso ? new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '');
const dataBR = (iso) => (iso ? String(iso).slice(0, 10).split('-').reverse().join('/') : '');

export const montarExportacao = async (tipo, dias = 30) => {
  const inicio = new Date();
  inicio.setDate(inicio.getDate() - (dias - 1));
  const inicioIso = isoDe(inicio);
  const periodo = `Período: ${dataBR(inicioIso)} a ${dataBR(isoDe(new Date()))}`;

  if (tipo === 'validades') {
    const lotes = await ValidadeDao.lotes();
    const rotulo = { vencido: 'Vencido', vermelho: 'Até 2 dias', amarelo: '3 a 7 dias', verde: 'Mais de 7 dias' };
    return {
      titulo: 'Relatório de validades',
      subtitulo: `Posição em ${dataBR(isoDe(new Date()))}`,
      secoes: [
        {
          titulo: 'Lotes por vencimento',
          colunas: ['Produto', 'Local', 'Lote', 'Validade', 'Dias', 'Situação', 'Qtd', 'Custo total (R$)', 'Promoção (%)'],
          linhas: lotes.map((l) => [l.produto_nome, l.armazenamento_nome, l.lote || '', dataBR(l.data_validade), l.dias_para_vencer, rotulo[l.faixa], Number(l.quantidade), l.valor_custo, l.promocao_pct || 0]),
        },
      ],
    };
  }

  const pedidos = (await PedidoDao.selectComJoins()).filter((p) => p.data_pedido >= inicioIso).sort((a, b) => a.id_pedido - b.id_pedido);

  if (tipo === 'vendas') {
    const ativos = pedidos.filter((p) => p.status !== 'cancelado');
    const porForma = {};
    ativos.forEach((p) => {
      const k = p.forma_pagamento || 'Não informado';
      porForma[k] = porForma[k] || { qtd: 0, total: 0 };
      porForma[k].qtd += 1;
      porForma[k].total = arred(porForma[k].total + p.total);
    });
    const porDiaMap = {};
    ativos.forEach((p) => {
      porDiaMap[p.data_pedido] = porDiaMap[p.data_pedido] || { qtd: 0, total: 0, desconto: 0 };
      porDiaMap[p.data_pedido].qtd += 1;
      porDiaMap[p.data_pedido].total = arred(porDiaMap[p.data_pedido].total + p.total);
      porDiaMap[p.data_pedido].desconto = arred(porDiaMap[p.data_pedido].desconto + (Number(p.desconto) || 0) + (p.economia_promocao || 0));
    });
    return {
      titulo: 'Relatório de vendas',
      subtitulo: periodo,
      secoes: [
        {
          titulo: 'Vendas (pedidos)',
          colunas: ['Nº', 'Data', 'Hora', 'Itens', 'Forma de pagamento', 'Vendedor', 'Subtotal (R$)', 'Desconto (R$)', 'Total (R$)', 'Situação'],
          linhas: pedidos.map((p) => [p.id_pedido, dataBR(p.data_pedido), hora(p.created_at), p.resumo_itens, p.forma_pagamento || '', p.usuario || '', arred(p.subtotal), arred(p.desconto), arred(p.total), p.status === 'cancelado' ? 'Cancelada' : 'Concluída']),
        },
        {
          titulo: 'Total por dia',
          colunas: ['Data', 'Vendas', 'Descontos e promoções (R$)', 'Total (R$)'],
          linhas: Object.keys(porDiaMap).sort().map((d) => [dataBR(d), porDiaMap[d].qtd, porDiaMap[d].desconto, porDiaMap[d].total]),
        },
        {
          titulo: 'Total por forma de pagamento',
          colunas: ['Forma de pagamento', 'Vendas', 'Total (R$)'],
          linhas: Object.entries(porForma).map(([k, v]) => [k, v.qtd, v.total]),
        },
        {
          titulo: 'Totais do período',
          colunas: ['Vendas concluídas', 'Canceladas', 'Faturamento (R$)'],
          linhas: [[ativos.length, pedidos.length - ativos.length, arred(ativos.reduce((s, p) => s + p.total, 0))]],
        },
      ],
    };
  }

  // resumo
  const g = await RelatorioDao.geral(dias);
  const locais = await RelatorioDao.valorPorLocal();
  return {
    titulo: 'Resumo gerencial',
    subtitulo: periodo,
    secoes: [
      {
        titulo: 'Indicadores',
        colunas: ['Indicador', 'Valor'],
        linhas: [
          ['Faturamento (R$)', g.faturamento],
          ['Lucro (R$)', g.lucro],
          ['Margem (%)', Math.round((g.margem || 0) * 100)],
          ['Vendas', g.pedidos],
          ['Itens vendidos', g.itensVendidos],
          ['Ticket médio (R$)', g.ticketMedio],
          ['Descontos (R$)', g.descontos],
          ['Vendas canceladas', g.cancelados],
        ],
      },
      { titulo: 'Mais vendidos', colunas: ['Produto', 'Quantidade', 'Total (R$)'], linhas: g.maisVendidos.map((m) => [m.nome, m.quantidade, m.total]) },
      { titulo: 'Formas de pagamento', colunas: ['Forma', 'Total (R$)', '%'], linhas: g.formasPagamento.map((f) => [f.nome, f.total, Math.round(f.pct * 100)]) },
      { titulo: 'Valor em estoque por local (custo)', colunas: ['Local', 'Valor (R$)'], linhas: locais.map((l) => [l.nome, l.valor]) },
    ],
  };
};
