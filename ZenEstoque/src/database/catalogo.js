// Catálogo de perecíveis de mercado e feira (versão 4 do banco).
// "validade_dias" é o prazo padrão a partir do dia da entrada no estoque:
// ao dar entrada, o app já preenche a data de validade com esse prazo.
// Os prazos são estimativas comuns para o produto bem armazenado (geladeira
// para carnes, laticínios e folhas; temperatura ambiente para frutas
// inteiras, pães e grãos). Cada loja pode ajustar no cadastro do produto.

// Categorias, fornecedores e locais novos usados pelo catálogo
export const CATEGORIAS_NOVAS = ['Legumes', 'Peixes', 'Ovos'];
export const FORNECEDORES_NOVOS = [
  { nome: 'Ceasa Hortifruti', contato: 'Feira do produtor' },
  { nome: 'Padaria Pão Nosso', contato: 'Entrega diária' },
  { nome: 'Açougue e Peixaria Boi Bom', contato: 'Entrega 3x por semana' },
];
export const LOCAIS_NOVOS = [
  { nome: 'Bancada Hortifruti', local: 'Loja', capacidade: 400 },
  { nome: 'Câmara Fria', local: 'Fundos', capacidade: 600 },
];

// nome, categoria, tipo (unidade de venda), preço, custo, prazo em dias,
// estoque mínimo, local sugerido e fornecedor
const p = (nome, categoria, tipo, preco, custo, validade_dias, minimo, local, fornecedor, descricao) => ({
  nome, categoria, tipo, preco, custo, validade_dias, minimo, local, fornecedor, descricao,
});

const HORTI = 'Ceasa Hortifruti';
const PADARIA = 'Padaria Pão Nosso';
const ACOUGUE = 'Açougue e Peixaria Boi Bom';
const FRIOS = 'Frigorífico e Laticínios Bom Gosto';
const BANCADA = 'Bancada Hortifruti';
const CAMARA = 'Câmara Fria';

export const CATALOGO_PERECIVEIS = [
  // Frutas
  p('Banana Prata', 'Frutas', 'Quilograma', 6.99, 3.9, 7, 20, BANCADA, HORTI, 'Banana prata a granel (kg)'),
  p('Maçã Gala', 'Frutas', 'Quilograma', 9.99, 5.8, 21, 15, BANCADA, HORTI, 'Maçã gala nacional (kg)'),
  p('Laranja Pera', 'Frutas', 'Quilograma', 4.99, 2.6, 14, 20, BANCADA, HORTI, 'Laranja pera para suco (kg)'),
  p('Mamão Formosa', 'Frutas', 'Quilograma', 7.49, 4.2, 5, 10, BANCADA, HORTI, 'Mamão formosa (kg)'),
  p('Morango', 'Frutas', 'Bandeja', 8.99, 5.5, 3, 10, 'Geladeira 1', HORTI, 'Bandeja 250 g'),
  p('Uva Thompson', 'Frutas', 'Bandeja', 12.99, 8, 5, 8, 'Geladeira 1', HORTI, 'Uva sem semente, bandeja 500 g'),
  p('Abacaxi Pérola', 'Frutas', 'Unidade', 7.99, 4.5, 5, 10, BANCADA, HORTI, 'Abacaxi pérola unidade'),
  p('Manga Palmer', 'Frutas', 'Quilograma', 8.49, 4.9, 7, 10, BANCADA, HORTI, 'Manga palmer (kg)'),
  p('Limão Tahiti', 'Frutas', 'Quilograma', 5.99, 3.2, 14, 10, BANCADA, HORTI, 'Limão tahiti (kg)'),
  p('Abacate', 'Frutas', 'Quilograma', 9.49, 5.6, 5, 8, BANCADA, HORTI, 'Abacate manteiga (kg)'),
  p('Melancia', 'Frutas', 'Quilograma', 3.49, 1.8, 10, 10, BANCADA, HORTI, 'Melancia inteira (kg)'),
  // Verduras
  p('Alface Crespa', 'Verduras', 'Unidade', 3.49, 1.6, 4, 15, 'Geladeira 2', HORTI, 'Pé de alface crespa'),
  p('Couve Manteiga', 'Verduras', 'Unidade', 3.99, 1.8, 4, 10, 'Geladeira 2', HORTI, 'Maço de couve'),
  p('Rúcula', 'Verduras', 'Unidade', 3.99, 1.9, 3, 10, 'Geladeira 2', HORTI, 'Maço de rúcula'),
  p('Cheiro-Verde', 'Temperos', 'Unidade', 2.99, 1.2, 4, 15, 'Geladeira 2', HORTI, 'Maço de salsinha e cebolinha'),
  p('Brócolis Ninja', 'Verduras', 'Unidade', 7.99, 4.3, 5, 8, 'Geladeira 2', HORTI, 'Cabeça de brócolis'),
  p('Repolho Verde', 'Verduras', 'Quilograma', 4.49, 2.2, 14, 8, BANCADA, HORTI, 'Repolho verde (kg)'),
  // Legumes
  p('Tomate Italiano', 'Legumes', 'Quilograma', 8.99, 5.1, 7, 20, BANCADA, HORTI, 'Tomate italiano (kg)'),
  p('Cebola', 'Legumes', 'Quilograma', 5.49, 2.9, 30, 20, BANCADA, HORTI, 'Cebola amarela (kg)'),
  p('Batata Inglesa', 'Legumes', 'Quilograma', 5.99, 3.1, 30, 25, BANCADA, HORTI, 'Batata lavada (kg)'),
  p('Cenoura', 'Legumes', 'Quilograma', 4.99, 2.5, 21, 15, BANCADA, HORTI, 'Cenoura (kg)'),
  p('Alho', 'Temperos', 'Quilograma', 29.9, 18, 60, 5, BANCADA, HORTI, 'Alho nacional (kg)'),
  p('Pimentão Verde', 'Legumes', 'Quilograma', 9.99, 5.6, 7, 8, BANCADA, HORTI, 'Pimentão verde (kg)'),
  p('Abobrinha', 'Legumes', 'Quilograma', 6.49, 3.4, 7, 8, BANCADA, HORTI, 'Abobrinha italiana (kg)'),
  p('Pepino', 'Legumes', 'Quilograma', 5.99, 3, 7, 8, BANCADA, HORTI, 'Pepino japonês (kg)'),
  p('Mandioca Descascada', 'Legumes', 'Pacote', 7.99, 4.4, 4, 8, 'Geladeira 2', HORTI, 'Pacote 1 kg, refrigerada'),
  p('Beterraba', 'Legumes', 'Quilograma', 5.49, 2.8, 21, 8, BANCADA, HORTI, 'Beterraba (kg)'),
  // Padaria
  p('Pão Francês', 'Padaria', 'Quilograma', 16.9, 8.5, 1, 10, 'Vitrine 1', PADARIA, 'Pão de sal fresco (kg)'),
  p('Pão de Forma Caseiro', 'Padaria', 'Pacote', 9.99, 5.2, 7, 10, 'Vitrine 1', PADARIA, 'Pão de forma 500 g'),
  p('Bolo de Fubá', 'Padaria', 'Unidade', 14.9, 7, 4, 4, 'Vitrine 2', PADARIA, 'Bolo caseiro inteiro'),
  p('Pão Doce', 'Padaria', 'Unidade', 2.49, 1.1, 3, 15, 'Vitrine 1', PADARIA, 'Pão doce com coco'),
  // Carnes e peixes
  p('Carne Moída (Patinho)', 'Carnes', 'Quilograma', 42.9, 30, 2, 8, CAMARA, ACOUGUE, 'Moída na hora, refrigerada'),
  p('Alcatra', 'Carnes', 'Quilograma', 54.9, 39, 3, 6, CAMARA, ACOUGUE, 'Peça resfriada (kg)'),
  p('Frango Inteiro Resfriado', 'Carnes', 'Quilograma', 13.9, 9.2, 3, 10, CAMARA, ACOUGUE, 'Frango resfriado (kg)'),
  p('Peito de Frango', 'Carnes', 'Quilograma', 21.9, 15, 3, 10, CAMARA, ACOUGUE, 'Peito com osso resfriado (kg)'),
  p('Linguiça Toscana', 'Carnes', 'Quilograma', 24.9, 16, 5, 8, CAMARA, ACOUGUE, 'Linguiça fresca (kg)'),
  p('Filé de Tilápia', 'Peixes', 'Quilograma', 49.9, 34, 2, 5, CAMARA, ACOUGUE, 'Filé fresco resfriado (kg)'),
  // Laticínios, frios e ovos
  p('Leite Pasteurizado 1L', 'Laticínios', 'Litro', 5.49, 3.6, 5, 20, 'Geladeira 1', FRIOS, 'Leite de saquinho/garrafa, refrigerado'),
  p('Iogurte Natural', 'Laticínios', 'Pote', 4.99, 2.9, 20, 15, 'Geladeira 1', FRIOS, 'Pote 170 g'),
  p('Queijo Minas Frescal', 'Laticínios', 'Quilograma', 39.9, 26, 10, 5, 'Geladeira 1', FRIOS, 'Queijo fresco (kg)'),
  p('Queijo Muçarela Fatiado', 'Frios', 'Quilograma', 49.9, 33, 7, 5, 'Geladeira 1', FRIOS, 'Fatiado na hora (kg)'),
  p('Presunto Fatiado', 'Frios', 'Quilograma', 34.9, 22, 5, 5, 'Geladeira 1', FRIOS, 'Fatiado na hora (kg)'),
  p('Ovos Brancos (dúzia)', 'Ovos', 'Bandeja', 11.99, 7.5, 21, 15, 'Prateleira B1', HORTI, 'Bandeja com 12 ovos'),
];

// Prazos padrão dos produtos que já vinham no banco (por nome).
// null = não perecível (produtos de limpeza e higiene).
export const VALIDADE_PRODUTOS_EXISTENTES = {
  'Coca-Cola 2L': 180,
  'Fanta Laranja 2L': 180,
  'Sprite 2L': 180,
  'Chocolate KitKat': 240,
  'Biscoito Bauducco': 180,
  'Pizza Sadia': 120,
  'Mortadela Perdigão': 10,
  'Leite Condensado Piracanjuba': 365,
  'Manteiga Itambé': 90,
  'Salsicha Aurora': 30,
  'Requeijão Qualy': 45,
  'Macarrão Parafuso Adria': 540,
  'Feijão Carioca Tio João': 180,
};

// Lotes de exemplo (só na instalação nova): dias até vencer, para a tela de
// validades já mostrar todas as cores. Negativo = já vencido.
export const LOTES_EXEMPLO = [
  ['Banana Prata', 40, 2],
  ['Banana Prata', 30, 6],
  ['Morango', 12, -1],
  ['Alface Crespa', 18, 1],
  ['Tomate Italiano', 35, 3],
  ['Mamão Formosa', 14, 4],
  ['Pão Francês', 8, 0],
  ['Leite Pasteurizado 1L', 36, 5],
  ['Carne Moída (Patinho)', 10, 2],
  ['Frango Inteiro Resfriado', 25, 3],
  ['Maçã Gala', 30, 18],
  ['Cebola', 45, 26],
  ['Batata Inglesa', 50, 28],
  ['Ovos Brancos (dúzia)', 30, 19],
  ['Iogurte Natural', 24, 15],
  ['Queijo Minas Frescal', 6, 9],
];

// Data ISO daqui a N dias
export const daquiA = (dias, base = new Date()) => {
  const d = new Date(base);
  d.setDate(d.getDate() + dias);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Junta o catálogo às tabelas (usado na instalação nova e na migração v4).
// Nada é duplicado: categoria, fornecedor, local e produto são procurados
// pelo nome antes de criar. Devolve as tabelas alteradas.
export const aplicarCatalogo = (tabelas, { comLotes = false } = {}) => {
  const t = Object.fromEntries(Object.entries(tabelas).map(([k, v]) => [k, (v || []).map((l) => ({ ...l }))]));
  const norm = (s) => String(s || '').trim().toLowerCase();
  const prox = (linhas, pk) => linhas.reduce((m, l) => Math.max(m, Number(l[pk]) || 0), 0) + 1;
  const acharOuCriar = (tabela, pk, nome, extra = {}) => {
    let r = t[tabela].find((l) => norm(l.nome) === norm(nome));
    if (!r) {
      r = { [pk]: prox(t[tabela], pk), nome, ...extra };
      t[tabela].push(r);
    }
    return r[pk];
  };

  CATEGORIAS_NOVAS.forEach((n) => acharOuCriar('categoria', 'id_categoria', n));
  FORNECEDORES_NOVOS.forEach((f) =>
    acharOuCriar('fornecedor', 'id_fornecedor', f.nome, { cnpj: '', telefone: '', email: '', contato: f.contato, id_status: 1 })
  );
  LOCAIS_NOVOS.forEach((l) => acharOuCriar('armazenamento', 'id_armazenamento', l.nome, { local: l.local, capacidade: l.capacidade, id_status: 1 }));

  // Prazo padrão dos produtos que já existiam
  t.produto = t.produto.map((p) => ({
    ...p,
    validade_dias:
      p.validade_dias ??
      VALIDADE_PRODUTOS_EXISTENTES[p.nome] ??
      // Produto do usuário com o mesmo nome de um item do catálogo
      CATALOGO_PERECIVEIS.find((c) => norm(c.nome) === norm(p.nome))?.validade_dias ??
      null,
  }));

  CATALOGO_PERECIVEIS.forEach((c) => {
    if (t.produto.some((p) => norm(p.nome) === norm(c.nome))) return;
    t.produto.push({
      id_produto: prox(t.produto, 'id_produto'),
      nome: c.nome,
      preco: c.preco,
      custo: c.custo,
      descricao: c.descricao,
      id_categoria: acharOuCriar('categoria', 'id_categoria', c.categoria),
      id_tipo: acharOuCriar('tipo', 'id_tipo', c.tipo),
      id_marca: null,
      id_status: 1,
      codigo_barras: '',
      estoque_minimo: c.minimo,
      id_fornecedor: acharOuCriar('fornecedor', 'id_fornecedor', c.fornecedor, { cnpj: '', telefone: '', email: '', contato: '', id_status: 1 }),
      validade_dias: c.validade_dias,
      created_at: null,
      updated_at: null,
    });
  });

  if (comLotes) {
    const hoje = new Date();
    LOTES_EXEMPLO.forEach(([nome, quantidade, dias], i) => {
      const produto = t.produto.find((p) => norm(p.nome) === norm(nome));
      const c = CATALOGO_PERECIVEIS.find((x) => x.nome === nome);
      if (!produto || !c) return;
      // Data da entrada = validade menos o prazo padrão
      const entrada = daquiA(dias - c.validade_dias, hoje).replace(/-/g, '').slice(2);
      t.estoque.push({
        id_estoque: prox(t.estoque, 'id_estoque'),
        id_produto: produto.id_produto,
        id_armazenamento: acharOuCriar('armazenamento', 'id_armazenamento', c.local, { local: '', capacidade: 100, id_status: 1 }),
        quantidade,
        id_status: 1,
        lote: `L${entrada}-${String(i + 1).padStart(2, '0')}`,
        data_validade: daquiA(dias, hoje),
        updated_at: null,
      });
    });
  }
  return t;
};

// Tabelas que o catálogo pode alterar
export const TABELAS_CATALOGO = ['categoria', 'tipo', 'fornecedor', 'armazenamento', 'produto', 'estoque'];
