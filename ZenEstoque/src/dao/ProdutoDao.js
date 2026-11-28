// Espelho do ProdutoDao.php + regras do controllerProduto.php
import * as db from '../database/db';
import { selectDashboard } from '../utils/consulta';

const mapaPorId = (linhas, pk) =>
  linhas.reduce((mapa, l) => ({ ...mapa, [l[pk]]: l.nome }), {});

// SELECT p.*, p.preco - p.custo AS lucro, c.nome AS categoria, t.nome AS tipo,
//        m.nome AS marca, s.nome AS status FROM produto p LEFT JOIN ...
const selectComJoins = async () => {
  const [produtos, categorias, tipos, marcas, status, fornecedores, estoques] = await Promise.all([
    db.selectAll('produto'),
    db.selectAll('categoria'),
    db.selectAll('tipo'),
    db.selectAll('marca'),
    db.selectAll('status'),
    db.selectAll('fornecedor'),
    db.selectAll('estoque'),
  ]);
  const forn = mapaPorId(fornecedores, 'id_fornecedor');
  // Quantidade total do produto somando todos os locais
  const totalEstoque = estoques.reduce(
    (mapa, e) => ({ ...mapa, [e.id_produto]: (mapa[e.id_produto] || 0) + (Number(e.quantidade) || 0) }),
    {}
  );
  const cat = mapaPorId(categorias, 'id_categoria');
  const tip = mapaPorId(tipos, 'id_tipo');
  const mar = mapaPorId(marcas, 'id_marca');
  const sta = mapaPorId(status, 'id_status');

  return produtos.map((p) => ({
    ...p,
    preco: Number(p.preco) || 0,
    custo: Number(p.custo) || 0,
    lucro: Math.round(((Number(p.preco) || 0) - (Number(p.custo) || 0)) * 100) / 100,
    categoria: cat[p.id_categoria] || '',
    tipo: tip[p.id_tipo] || '',
    marca: mar[p.id_marca] || '',
    status: sta[p.id_status] || '',
    fornecedor: forn[p.id_fornecedor] || '',
    estoque_minimo: Number(p.estoque_minimo ?? 30) || 0,
    estoque_total: totalEstoque[p.id_produto] || 0,
  }));
};

// Colunas novas da versão 2 (código de barras, estoque mínimo, fornecedor)
const colunasV2 = (produto) => ({
  codigo_barras: String(produto.codigo_barras || '').trim(),
  estoque_minimo: Math.max(0, parseInt(produto.estoque_minimo, 10) || 0),
  id_fornecedor: produto.id_fornecedor ?? null,
  // Versão 4: prazo de validade padrão (vazio = não perecível)
  validade_dias: parseInt(produto.validade_dias, 10) > 0 ? parseInt(produto.validade_dias, 10) : null,
});

// Código de barras não pode repetir entre produtos
const garantirCodigoUnico = async (codigo, ignorarId = null) => {
  const c = String(codigo || '').trim();
  if (!c) return;
  const repetido = (await db.selectAll('produto')).some(
    (p) => String(p.codigo_barras || '').trim() === c && Number(p.id_produto) !== Number(ignorarId)
  );
  if (repetido) throw new Error('Já existe um produto com este código de barras.');
};

const validar = (produto) => {
  if (!String(produto.nome || '').trim()) {
    throw new Error('Informe o nome do produto.');
  }
  if (produto.preco === null || produto.preco === undefined || Number.isNaN(produto.preco)) {
    throw new Error('Informe o preço do produto.');
  }
};

const ProdutoDao = {
  // acao = "Salvar" (id_status = 1, como no controller)
  insert: async (produto) => {
    validar(produto);
    await garantirCodigoUnico(produto.codigo_barras);
    const agora = new Date().toISOString();
    return db.insert('produto', {
      ...colunasV2(produto),
      created_at: agora,
      updated_at: agora,
      nome: produto.nome.trim(),
      preco: Number(produto.preco),
      custo: Number(produto.custo) || 0,
      descricao: produto.descricao || '',
      id_categoria: produto.id_categoria ?? null,
      id_tipo: produto.id_tipo ?? null,
      id_marca: produto.id_marca ?? null,
      id_status: 1,
    });
  },

  // acao = "Update"
  update: async (id, produto) => {
    validar(produto);
    await garantirCodigoUnico(produto.codigo_barras, id);
    return db.update('produto', id, {
      ...colunasV2(produto),
      updated_at: new Date().toISOString(),
      nome: produto.nome.trim(),
      preco: Number(produto.preco),
      custo: Number(produto.custo) || 0,
      descricao: produto.descricao || '',
      id_categoria: produto.id_categoria ?? null,
      id_tipo: produto.id_tipo ?? null,
      id_marca: produto.id_marca ?? null,
    });
  },

  // acao = "Delete" (a FK estoque.id_produto impede apagar produto com estoque)
  delete: async (id) => {
    await db.garantirSemReferencias(
      [
        { tabela: 'estoque', coluna: 'id_produto' },
        { tabela: 'venda', coluna: 'id_produto' },
      ],
      id,
      'Não é possível excluir: este produto possui estoque ou vendas registradas.'
    );
    await db.remove('produto', id);
  },

  selectById: (id) => db.selectById('produto', id),

  // Todos com as junções, sem paginação (tela Vender)
  selectTodos: () => selectComJoins(),

  selectDashboard: async ({ busca = '', ordenarPor = 'id_produto', ordem = 'DESC', pagina = 1 }) =>
    selectDashboard(await selectComJoins(), {
      busca,
      colunasBusca: ['nome', 'descricao', 'preco', 'custo', 'lucro', 'categoria', 'tipo', 'marca', 'status', 'fornecedor', 'codigo_barras'],
      ordenarPor,
      ordem,
      pagina,
    }),
};

export default ProdutoDao;
