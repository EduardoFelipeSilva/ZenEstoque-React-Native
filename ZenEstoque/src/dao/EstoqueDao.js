// Espelho do EstoqueDao.php + regras do controllerEstoque.php.
// Versão 2: estoque mínimo por produto, lote/validade e histórico de
// movimentações em toda entrada e saída.
import * as db from '../database/db';
import { selectDashboard } from '../utils/consulta';
import { diasAte } from '../utils/formatar';
import { LIMITE_AMARELO, validadePadrao } from '../utils/validade';
import PedidoDao from './PedidoDao';
import MovimentacaoDao from './MovimentacaoDao';

// Dias para considerar um item "vencendo" (faixas amarela e vermelha)
export const DIAS_ALERTA_VALIDADE = LIMITE_AMARELO;

// Lote automático: L + data da entrada (aammdd)
export const loteAutomatico = (d = new Date()) =>
  `L${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;

export const MOTIVOS_AJUSTE = [
  { value: 'contagem', label: 'Contagem de inventário', perda: false },
  { value: 'avaria', label: 'Avaria / quebra', perda: true },
  { value: 'vencido', label: 'Produto vencido', perda: true },
  { value: 'furto', label: 'Furto / extravio', perda: true },
  { value: 'consumo', label: 'Uso interno', perda: true },
];

const selectComJoins = async () => {
  const [estoques, produtos, armazenamentos, status] = await Promise.all([
    db.selectAll('estoque'),
    db.selectAll('produto'),
    db.selectAll('armazenamento'),
    db.selectAll('status'),
  ]);
  const nome = (linhas, pk, id) => (linhas.find((l) => l[pk] === id) || {}).nome || '';
  // O mínimo vale para o produto somando todos os locais (versão 3):
  // transferir uma parte para outra prateleira não gera alerta falso.
  const totalPorProduto = estoques.reduce(
    (m, e) => ({ ...m, [e.id_produto]: (m[e.id_produto] || 0) + (Number(e.quantidade) || 0) }),
    {}
  );

  return estoques.map((e) => {
    const produto = produtos.find((p) => p.id_produto === e.id_produto) || {};
    const local = armazenamentos.find((a) => a.id_armazenamento === e.id_armazenamento) || {};
    const minimo = Number(produto.estoque_minimo ?? 30) || 0;
    const dias = diasAte(e.data_validade);
    return {
      ...e,
      produto_nome: produto.nome || '',
      armazenamento_nome: local.nome || '',
      armazenamento_local: local.local || '',
      capacidade: Number(local.capacidade) || 0,
      preco: Number(produto.preco) || 0,
      custo: Number(produto.custo) || 0,
      estoque_minimo: minimo,
      validade_dias: produto.validade_dias ?? null,
      total_produto: totalPorProduto[e.id_produto] || 0,
      baixo: (totalPorProduto[e.id_produto] || 0) < minimo,
      dias_para_vencer: dias,
      vencendo: dias !== null && dias <= DIAS_ALERTA_VALIDADE,
      status_nome: nome(status, 'id_status', e.id_status),
    };
  });
};

const quantidadeValida = (quantidade) => {
  const n = parseInt(quantidade, 10);
  if (!Number.isFinite(n) || n < 1) {
    throw new Error('Informe uma quantidade maior que zero.');
  }
  return n;
};

const FILTROS = {
  baixo: (e) => e.baixo,
  vencendo: (e) => e.vencendo,
};

const EstoqueDao = {
  selectById: (id) => db.selectById('estoque', id),

  // Todas as linhas com produto, local, mínimo e validade (sem paginação)
  selectTodos: () => selectComJoins(),

  buscarProdutoArmazenamento: async (idProduto, idArmazenamento) =>
    (await db.selectAll('estoque')).find(
      (e) =>
        Number(e.id_produto) === Number(idProduto) &&
        Number(e.id_armazenamento) === Number(idArmazenamento)
    ) || null,

  // Lote do produto no local com a mesma validade (é onde a entrada soma)
  buscarLote: async (idProduto, idArmazenamento, dataValidade) => {
    const doLocal = (await db.selectAll('estoque')).filter(
      (e) => Number(e.id_produto) === Number(idProduto) && Number(e.id_armazenamento) === Number(idArmazenamento)
    );
    return {
      lote: doLocal.find((e) => (e.data_validade || null) === (dataValidade || null)) || null,
      totalLocal: doLocal.reduce((s, e) => s + (Number(e.quantidade) || 0), 0),
    };
  },

  alterarQuantidade: (id, quantidade, extras = {}) =>
    db.update('estoque', id, { ...extras, quantidade, updated_at: new Date().toISOString() }),

  delete: (id) => db.remove('estoque', id),

  // filtro: null (todos), 'baixo' (abaixo do mínimo do produto) ou 'vencendo'
  selectDashboard: async ({ busca = '', ordenarPor = 'id_estoque', ordem = 'DESC', pagina = 1, filtro = null }) =>
    selectDashboard(
      (await selectComJoins()).filter(FILTROS[filtro] || (() => true)),
      {
        busca,
        colunasBusca: ['produto_nome', 'armazenamento_nome', 'quantidade', 'id_status', 'status_nome', 'lote'],
        ordenarPor,
        ordem,
        pagina,
      }
    ),

  contagens: async () => {
    const linhas = await selectComJoins();
    return { todos: linhas.length, baixo: linhas.filter(FILTROS.baixo).length, vencendo: linhas.filter(FILTROS.vencendo).length };
  },

  // acao = "Salvar": se o mesmo lote (produto + local + validade) já está
  // no local, soma a quantidade ('entrada'); senão cria um lote novo
  // ('sucesso'). Versão 4: sem validade informada, usa o prazo padrão do
  // produto; perecível sem lote ganha um lote automático pela data.
  salvar: async ({ idProduto, idArmazenamento, quantidade, lote = '', dataValidade = null, idUser = null, observacao = '' }) => {
    if (!idArmazenamento) throw new Error('Selecione o armazenamento.');
    const qtd = quantidadeValida(quantidade);
    const produto = await db.selectById('produto', idProduto);
    if (!produto) throw new Error('Produto não encontrado.');
    const validade = dataValidade || validadePadrao(produto.validade_dias);
    if (validade && diasAte(validade) < 0) throw new Error('A validade informada já passou. Confira a data.');
    const loteFinal = String(lote || '').trim() || (validade && produto.validade_dias ? loteAutomatico() : '');

    const doLocal = (await db.selectAll('estoque')).filter(
      (e) => Number(e.id_produto) === Number(idProduto) && Number(e.id_armazenamento) === Number(idArmazenamento)
    );
    // Mesmo lote = mesma validade; um registro zerado pode ser reaproveitado
    const existente =
      doLocal.find((e) => (e.data_validade || null) === (validade || null)) ||
      doLocal.find((e) => (Number(e.quantidade) || 0) === 0);
    if (existente) {
      const anterior = parseInt(existente.quantidade, 10) || 0;
      const extras = { data_validade: validade || null };
      if (loteFinal) extras.lote = loteFinal;
      const atualizado = await EstoqueDao.alterarQuantidade(existente.id_estoque, anterior + qtd, extras);
      await MovimentacaoDao.registrar({ estoque: atualizado, tipo: 'entrada', quantidade: qtd, saldoAnterior: anterior, saldoAtual: anterior + qtd, idUser, observacao });
      return 'entrada';
    }

    const novo = await db.insert('estoque', {
      id_produto: Number(idProduto),
      id_armazenamento: Number(idArmazenamento),
      quantidade: qtd,
      id_status: 1,
      lote: loteFinal,
      data_validade: validade || null,
      updated_at: new Date().toISOString(),
    });
    await MovimentacaoDao.registrar({
      estoque: novo,
      tipo: 'entrada',
      quantidade: qtd,
      saldoAnterior: 0,
      saldoAtual: qtd,
      idUser,
      observacao: observacao || (doLocal.length ? 'Lote novo (validade diferente)' : 'Cadastro no estoque'),
    });
    return 'sucesso';
  },

  // Baixa de lote vencido: zera o lote e registra como perda
  baixarVencido: async (id, { idUser = null } = {}) => {
    const atual = await EstoqueDao.selectById(id);
    if (!atual) throw new Error('Estoque não encontrado.');
    if (!(diasAte(atual.data_validade) < 0)) throw new Error('Este lote ainda está dentro da validade.');
    if (!(Number(atual.quantidade) > 0)) throw new Error('Este lote já está zerado.');
    return EstoqueDao.ajustar(id, 0, 'vencido', { idUser });
  },

  // acao = "AdicionarQuantidade"
  adicionarQuantidade: async (id, quantidade, { idUser = null, observacao = '' } = {}) => {
    const qtd = quantidadeValida(quantidade);
    const atual = await EstoqueDao.selectById(id);
    if (!atual) throw new Error('Estoque não encontrado.');
    const anterior = parseInt(atual.quantidade, 10) || 0;
    await EstoqueDao.alterarQuantidade(id, anterior + qtd);
    await MovimentacaoDao.registrar({ estoque: atual, tipo: 'entrada', quantidade: qtd, saldoAnterior: anterior, saldoAtual: anterior + qtd, idUser, observacao });
  },

  // acao = "RemoverQuantidade": baixa o estoque e registra a venda.
  // Na versão 3 a saída vira um pedido de um item (mesmas regras do caixa).
  removerQuantidade: async (id, quantidade, idPeriodo, { idFormaPagamento = null, usuario = null, observacao = '' } = {}) => {
    const qtd = quantidadeValida(quantidade);
    if (!idPeriodo) throw new Error('Selecione o período da venda.');
    const atual = await EstoqueDao.selectById(id);
    if (!atual) throw new Error('Estoque não encontrado.');
    if (qtd > (parseInt(atual.quantidade, 10) || 0)) {
      throw new Error('Quantidade maior que o estoque atual.');
    }
    return PedidoDao.finalizar({
      itens: [{ id_produto: atual.id_produto, quantidade: qtd, id_estoque: atual.id_estoque }],
      idFormaPagamento,
      usuario,
      observacao,
      idPeriodo,
      exigirPagamento: false,
    });
  },

  // Transferência entre locais: sai de um, entra no outro (soma se o produto
  // já estiver lá). Lote e validade vão junto.
  transferir: async (id, idArmazenamentoDestino, quantidade, { idUser = null } = {}) => {
    const qtd = quantidadeValida(quantidade);
    if (!idArmazenamentoDestino) throw new Error('Escolha o local de destino.');
    const origem = await EstoqueDao.selectById(id);
    if (!origem) throw new Error('Estoque não encontrado.');
    if (Number(origem.id_armazenamento) === Number(idArmazenamentoDestino)) {
      throw new Error('O destino precisa ser diferente do local atual.');
    }
    const saldoOrigem = parseInt(origem.quantidade, 10) || 0;
    if (qtd > saldoOrigem) throw new Error('Quantidade maior que o estoque deste local.');

    const destinoLocal = await db.selectById('armazenamento', idArmazenamentoDestino);
    const origemLocal = await db.selectById('armazenamento', origem.id_armazenamento);
    let destino = await EstoqueDao.buscarProdutoArmazenamento(origem.id_produto, idArmazenamentoDestino);
    const saldoDestino = destino ? parseInt(destino.quantidade, 10) || 0 : 0;

    await EstoqueDao.alterarQuantidade(origem.id_estoque, saldoOrigem - qtd);
    if (destino) {
      destino = await EstoqueDao.alterarQuantidade(destino.id_estoque, saldoDestino + qtd);
    } else {
      destino = await db.insert('estoque', {
        id_produto: origem.id_produto,
        id_armazenamento: Number(idArmazenamentoDestino),
        quantidade: qtd,
        id_status: 1,
        lote: origem.lote || '',
        data_validade: origem.data_validade || null,
        updated_at: new Date().toISOString(),
      });
    }
    await MovimentacaoDao.registrar({ estoque: origem, tipo: 'transferencia', quantidade: qtd, saldoAnterior: saldoOrigem, saldoAtual: saldoOrigem - qtd, idUser, observacao: `Para ${destinoLocal?.nome || 'outro local'}` });
    await MovimentacaoDao.registrar({ estoque: destino, tipo: 'transferencia', quantidade: qtd, saldoAnterior: saldoDestino, saldoAtual: saldoDestino + qtd, idUser, observacao: `Vindo de ${origemLocal?.nome || 'outro local'}` });
  },

  // Ajuste de inventário (contagem) ou baixa por perda/avaria/vencimento.
  // Motivo obrigatório; perdas não viram venda.
  ajustar: async (id, novaQuantidade, motivo, { idUser = null } = {}) => {
    const n = parseInt(novaQuantidade, 10);
    if (!Number.isFinite(n) || n < 0) throw new Error('Informe a quantidade contada (0 ou mais).');
    if (!motivo) throw new Error('Escolha o motivo do ajuste.');
    const atual = await EstoqueDao.selectById(id);
    if (!atual) throw new Error('Estoque não encontrado.');
    const anterior = parseInt(atual.quantidade, 10) || 0;
    if (n === anterior) throw new Error('A quantidade é a mesma de hoje. Nada a ajustar.');
    await EstoqueDao.alterarQuantidade(id, n);
    const perda = MOTIVOS_AJUSTE.find((m) => m.value === motivo)?.perda && n < anterior;
    await MovimentacaoDao.registrar({
      estoque: atual,
      tipo: perda ? 'perda' : 'ajuste',
      quantidade: Math.abs(n - anterior),
      saldoAnterior: anterior,
      saldoAtual: n,
      idUser,
      observacao: MOTIVOS_AJUSTE.find((m) => m.value === motivo)?.label || motivo,
    });
  },
};

export default EstoqueDao;
