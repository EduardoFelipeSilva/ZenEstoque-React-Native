// Pedidos do caixa (versão 3 do banco). Um pedido junta os itens de uma
// venda: cada item vira uma linha em "venda" e uma saída em "movimentacao".
//
// Regras de negócio:
// - forma de pagamento obrigatória no caixa; em dinheiro, o valor recebido
//   precisa cobrir o total e o troco é calculado;
// - a baixa sai primeiro do lote que vence antes (FEFO), depois do mais antigo;
// - não vende mais do que existe em estoque;
// - desconto de até 10% para operador e até 50% para administrador;
// - vender abaixo do custo só com administrador;
// - cancelar venda só com administrador: o estoque volta (estorno).
import * as db from '../database/db';
import { selectDashboard } from '../utils/consulta';
import { hojeISO, periodoDoHorario, formatarMoeda, diasAte } from '../utils/formatar';
import { percentualPromocao, precoPromocional, dividirPorLotes } from '../utils/validade';
import { ehAdmin } from './UsuarioDao';
import VendaDao from './VendaDao';
import ProdutoDao from './ProdutoDao';
import MovimentacaoDao from './MovimentacaoDao';
import ConfiguracaoDao from './ConfiguracaoDao';

export const LIMITE_DESCONTO = { operador: 0.1, admin: 0.5 };

const arred = (n) => Math.round((Number(n) || 0) * 100) / 100;

// Ordem de baixa: validade mais próxima primeiro, sem validade por último
const ordemFEFO = (a, b) => {
  const va = a.data_validade || '9999-12-31';
  const vb = b.data_validade || '9999-12-31';
  return va.localeCompare(vb) || a.id_estoque - b.id_estoque;
};

// Lotes que podem ser vendidos, em ordem FEFO, com o preço de cada lote.
// Versão 4: lote vencido não entra; lote perto de vencer recebe a
// promoção automática (nunca abaixo do custo).
const lotesVendaveis = (estoques, produto, cfg) =>
  estoques
    .filter((e) => Number(e.id_produto) === Number(produto.id_produto) && Number(e.quantidade) > 0)
    .map((e) => {
      const dias = diasAte(e.data_validade);
      const pct = percentualPromocao(dias, cfg);
      return { ...e, dias, vencido: dias !== null && dias < 0, promocao_pct: pct, preco_unitario: precoPromocional(produto.preco, produto.custo, pct) };
    })
    .filter((e) => !e.vencido)
    .sort(ordemFEFO);

const PedidoDao = {
  // Produtos com quantidade vendável e lotes (para a tela Vender)
  vitrine: async () => {
    const [produtos, estoques, cfg] = await Promise.all([ProdutoDao.selectTodos(), db.selectAll('estoque'), ConfiguracaoDao.get()]);
    return produtos.map((p) => {
      const lotes = lotesVendaveis(estoques, p, cfg);
      const promo = lotes.find((l) => l.promocao_pct > 0 && l === lotes[0]);
      return {
        ...p,
        lotes,
        estoque_total: lotes.reduce((s, l) => s + Number(l.quantidade), 0),
        vencidos: estoques
          .filter((e) => Number(e.id_produto) === Number(p.id_produto) && Number(e.quantidade) > 0 && diasAte(e.data_validade) < 0)
          .reduce((s, e) => s + Number(e.quantidade), 0),
        promocao_pct: promo ? promo.promocao_pct : 0,
        preco_promocional: promo ? promo.preco_unitario : null,
        qtd_promocao: lotes.filter((l) => l.promocao_pct > 0).reduce((s, l) => s + Number(l.quantidade), 0),
      };
    });
  },

  // Quanto há de cada produto somando todos os locais
  disponivel: async () => {
    const estoques = (await db.selectAll('estoque')).filter((e) => !(diasAte(e.data_validade) < 0));
    return estoques.reduce((m, e) => ({ ...m, [e.id_produto]: (m[e.id_produto] || 0) + (Number(e.quantidade) || 0) }), {});
  },

  // Confere tudo e devolve os números do pedido, sem gravar nada
  calcular: async ({ itens, desconto = 0, usuario }) => {
    const [produtos, estoques, cfg] = await Promise.all([db.selectAll('produto'), db.selectAll('estoque'), ConfiguracaoDao.get()]);
    let subtotal = 0;
    let custo = 0;
    const linhas = itens.map((it) => {
      const p = produtos.find((x) => Number(x.id_produto) === Number(it.id_produto));
      if (!p) throw new Error('Produto não encontrado.');
      const qtd = parseInt(it.quantidade, 10) || 0;
      if (qtd < 1) throw new Error(`Quantidade inválida para ${p.nome}.`);
      let lotes = lotesVendaveis(estoques, p, cfg);
      if (it.id_estoque) {
        const escolhido = estoques.find((e) => Number(e.id_estoque) === Number(it.id_estoque));
        if (escolhido && diasAte(escolhido.data_validade) < 0) {
          throw new Error(`Este lote de ${p.nome} está vencido e não pode ser vendido. Registre como perda.`);
        }
        lotes = lotes.filter((l) => Number(l.id_estoque) === Number(it.id_estoque));
      }
      const { partes, falta, valor } = dividirPorLotes(lotes, qtd);
      if (falta > 0) {
        const disp = lotes.reduce((s, l) => s + Number(l.quantidade), 0);
        throw new Error(`Estoque insuficiente para ${p.nome}: disponível ${disp}${it.id_estoque ? ' neste lote' : ''} (lotes vencidos não entram).`);
      }
      subtotal += valor;
      custo += qtd * (Number(p.custo) || 0);
      return { ...it, produto: p, quantidade: qtd, partes, valor };
    });
    subtotal = arred(subtotal);
    const desc = arred(desconto);
    if (desc < 0) throw new Error('O desconto não pode ser negativo.');
    if (desc > subtotal) throw new Error('O desconto não pode ser maior que o subtotal.');
    const limite = ehAdmin(usuario) ? LIMITE_DESCONTO.admin : LIMITE_DESCONTO.operador;
    if (subtotal > 0 && desc / subtotal > limite + 1e-9) {
      throw new Error(
        ehAdmin(usuario)
          ? 'O desconto máximo é de 50%.'
          : 'Desconto acima de 10% precisa de um administrador.'
      );
    }
    const total = arred(subtotal - desc);
    if (total < arred(custo) && !ehAdmin(usuario)) {
      throw new Error(`O total (${formatarMoeda(total)}) ficou abaixo do custo (${formatarMoeda(custo)}). Só o administrador pode vender com prejuízo.`);
    }
    return { linhas, subtotal, desconto: desc, total, custo: arred(custo), lucro: arred(total - custo) };
  },

  finalizar: async ({ itens, desconto = 0, idFormaPagamento, valorRecebido = null, usuario, observacao = '', idPeriodo = null, exigirPagamento = true }) => {
    if (!itens || !itens.length) throw new Error('Adicione pelo menos um produto.');
    if (exigirPagamento && !idFormaPagamento) throw new Error('Escolha a forma de pagamento.');
    const calc = await PedidoDao.calcular({ itens, desconto, usuario });

    const [formas, periodos] = await Promise.all([db.selectAll('forma_pagamento'), db.selectAll('periodo')]);
    const forma = formas.find((f) => Number(f.id_forma_pagamento) === Number(idFormaPagamento));
    let recebido = null;
    let troco = 0;
    if (forma && /dinheiro/i.test(forma.nome)) {
      recebido = arred(valorRecebido ?? calc.total);
      if (recebido < calc.total) throw new Error(`Valor recebido menor que o total (${formatarMoeda(calc.total)}).`);
      troco = arred(recebido - calc.total);
    }
    const periodo = idPeriodo ? { id_periodo: Number(idPeriodo) } : periodoDoHorario(periodos);
    const agora = new Date().toISOString();
    const idUser = usuario?.id_user ?? null;

    const pedido = await db.insert('pedido', {
      data_pedido: hojeISO(),
      created_at: agora,
      id_user: idUser,
      id_forma_pagamento: idFormaPagamento ? Number(idFormaPagamento) : null,
      id_periodo: periodo?.id_periodo ?? null,
      subtotal: calc.subtotal,
      desconto: calc.desconto,
      total: calc.total,
      valor_recebido: recebido,
      troco,
      quantidade_itens: calc.linhas.reduce((s, l) => s + l.quantidade, 0),
      status: 'concluido',
      observacao,
    });

    // Distribui o desconto proporcionalmente entre as linhas
    const fator = calc.subtotal > 0 ? calc.total / calc.subtotal : 1;
    let restante = calc.total;
    const partes = [];
    for (const linha of calc.linhas) {
      linha.partes.forEach((pt) => partes.push({ estoque: pt.lote, produto: linha.produto, quantidade: pt.quantidade, unitario: pt.unitario, bruto: pt.valor, promocao_pct: pt.lote.promocao_pct }));
    }

    const vendas = [];
    for (let i = 0; i < partes.length; i += 1) {
      const { estoque: lote, produto, quantidade, unitario, bruto, promocao_pct } = partes[i];
      const { dias, vencido, promocao_pct: _p, preco_unitario: _u, ...estoque } = lote;
      const valor = i === partes.length - 1 ? arred(restante) : arred(bruto * fator);
      restante = arred(restante - valor);
      const anterior = Number(estoque.quantidade) || 0;
      await db.update('estoque', estoque.id_estoque, { quantidade: anterior - quantidade, updated_at: agora });
      const venda = await VendaDao.insert({
        id_pedido: pedido.id_pedido,
        id_estoque: estoque.id_estoque,
        id_produto: produto.id_produto,
        id_armazenamento: estoque.id_armazenamento,
        id_periodo: pedido.id_periodo,
        quantidade,
        data_venda: pedido.data_pedido,
        valor_unitario: unitario,
        promocao_pct: promocao_pct || 0,
        custo_unitario: Number(produto.custo) || 0,
        valor_total: valor,
        id_forma_pagamento: pedido.id_forma_pagamento,
        id_user: idUser,
        observacao,
      });
      await MovimentacaoDao.registrar({
        estoque,
        tipo: 'saida',
        quantidade,
        saldoAnterior: anterior,
        saldoAtual: anterior - quantidade,
        idUser,
        idVenda: venda.id_venda,
        observacao: `Pedido #${pedido.id_pedido}`,
      });
      vendas.push(venda);
    }
    return { ...pedido, vendas };
  },

  cancelar: async (idPedido, usuario, motivo = '') => {
    if (!ehAdmin(usuario)) throw new Error('Só o administrador pode cancelar uma venda.');
    const pedido = await db.selectById('pedido', idPedido);
    if (!pedido) throw new Error('Pedido não encontrado.');
    if (pedido.status === 'cancelado') throw new Error('Este pedido já foi cancelado.');
    const agora = new Date().toISOString();
    const vendas = (await db.selectAll('venda')).filter((v) => Number(v.id_pedido) === Number(idPedido) && !v.cancelada);
    for (const v of vendas) {
      const e = await db.selectById('estoque', v.id_estoque);
      if (e) {
        const anterior = Number(e.quantidade) || 0;
        await db.update('estoque', e.id_estoque, { quantidade: anterior + Number(v.quantidade), updated_at: agora });
        await MovimentacaoDao.registrar({
          estoque: e,
          tipo: 'estorno',
          quantidade: v.quantidade,
          saldoAnterior: anterior,
          saldoAtual: anterior + Number(v.quantidade),
          idUser: usuario.id_user,
          idVenda: v.id_venda,
          observacao: `Cancelamento do pedido #${idPedido}${motivo ? ` · ${motivo}` : ''}`,
        });
      }
      await db.update('venda', v.id_venda, { cancelada: true });
    }
    return db.update('pedido', idPedido, {
      status: 'cancelado',
      cancelado_em: agora,
      cancelado_por: usuario.id_user,
      motivo_cancelamento: motivo,
    });
  },

  // Pedidos com itens, forma de pagamento, vendedor e lucro
  selectComJoins: async () => {
    const [pedidos, vendas, produtos, formas, usuarios, periodos] = await Promise.all([
      db.selectAll('pedido'),
      db.selectAll('venda'),
      db.selectAll('produto'),
      db.selectAll('forma_pagamento'),
      db.selectAll('users'),
      db.selectAll('periodo'),
    ]);
    const nome = (linhas, pk, id) => (linhas.find((l) => Number(l[pk]) === Number(id)) || {}).nome || '';
    return pedidos.map((p) => {
      const itensBrutos = vendas.filter((v) => Number(v.id_pedido) === Number(p.id_pedido));
      // Junta as linhas do mesmo produto (vieram de lotes diferentes)
      const porProduto = {};
      itensBrutos.forEach((v) => {
        const k = v.id_produto;
        porProduto[k] = porProduto[k] || { id_produto: k, produto: nome(produtos, 'id_produto', k) || 'Produto excluído', quantidade: 0, valor_unitario: v.valor_unitario, valor_total: 0, custo: 0 };
        porProduto[k].quantidade += Number(v.quantidade) || 0;
        porProduto[k].valor_total = arred(porProduto[k].valor_total + (Number(v.valor_total) || 0));
        porProduto[k].custo += (Number(v.custo_unitario) || 0) * (Number(v.quantidade) || 0);
        if (v.promocao_pct) {
          const cheio = Number((produtos.find((x) => Number(x.id_produto) === Number(k)) || {}).preco) || 0;
          porProduto[k].promocao_pct = v.promocao_pct;
          porProduto[k].economia = arred((porProduto[k].economia || 0) + Math.max(0, cheio - Number(v.valor_unitario)) * Number(v.quantidade));
        }
      });
      const itens = Object.values(porProduto);
      const custo = itens.reduce((s, i) => s + i.custo, 0);
      return {
        ...p,
        itens,
        resumo_itens: itens.map((i) => `${i.produto} ×${i.quantidade}`).join(', '),
        forma_pagamento: nome(formas, 'id_forma_pagamento', p.id_forma_pagamento),
        usuario: nome(usuarios, 'id_user', p.id_user),
        periodo: nome(periodos, 'id_periodo', p.id_periodo),
        lucro: p.status === 'cancelado' ? 0 : arred(p.total - custo),
        economia_promocao: arred(itens.reduce((s, i) => s + (i.economia || 0), 0)),
      };
    });
  },

  selectDashboard: async ({ busca = '', ordenarPor = 'id_pedido', ordem = 'DESC', pagina = 1, status = null }) =>
    selectDashboard(
      (await PedidoDao.selectComJoins()).filter((p) => !status || p.status === status),
      {
        busca,
        colunasBusca: ['id_pedido', 'resumo_itens', 'forma_pagamento', 'usuario', 'periodo', 'data_pedido'],
        ordenarPor,
        ordem,
        pagina,
      }
    ),

  selectById: async (id) => (await PedidoDao.selectComJoins()).find((p) => Number(p.id_pedido) === Number(id)) || null,
};

export default PedidoDao;
