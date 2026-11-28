// Dados iniciais copiados do dump zenestoque.sql do sistema PHP.
// Os nomes das tabelas e colunas são os mesmos do banco MySQL.
// Versão 2 do banco: tabelas fornecedor, forma_pagamento e movimentacao,
// e colunas novas em produto, estoque, venda e users (ver BANCO_DE_DADOS.md).

import { aplicarCatalogo, daquiA, TABELAS_CATALOGO } from './catalogo';
import { PROMO_PADRAO } from '../utils/validade';

// Fornecedor padrão de cada categoria nos produtos de exemplo
const FORNECEDOR_POR_CATEGORIA = { 1: 1, 2: 2, 4: 3, 5: 3, 10: 3, 11: 3, 7: 4, 8: 4, 9: 5 };

// Valores padrão das colunas novas (também usados na migração)
export const PADRAO_PRODUTO = { codigo_barras: '', estoque_minimo: 30, id_fornecedor: null, created_at: null, updated_at: null, validade_dias: null };
export const PADRAO_ESTOQUE = { lote: '', data_validade: null, updated_at: null };
export const PADRAO_VENDA = { id_pedido: null, cancelada: false };

// Situação dos usuários e níveis de acesso (versão 3)
export const STATUS = { ATIVO: 1, PENDENTE: 2, BLOQUEADO: 5 };
export const NIVEL = { ADMIN: 1, OPERADOR: 2 };

export const SEED = {
  status: [
    { id_status: 1, nome: 'ativo' },
    { id_status: 2, nome: 'Pendente' },
    { id_status: 5, nome: 'Bloqueado' },
  ],

  categoria: [
    { id_categoria: 1, nome: 'Bebidas' },
    { id_categoria: 2, nome: 'Doces' },
    { id_categoria: 3, nome: 'Salgados' },
    { id_categoria: 4, nome: 'Laticínios' },
    { id_categoria: 5, nome: 'Congelados' },
    { id_categoria: 6, nome: 'Padaria' },
    { id_categoria: 7, nome: 'Limpeza' },
    { id_categoria: 8, nome: 'Higiene' },
    { id_categoria: 9, nome: 'Mercearia' },
    { id_categoria: 10, nome: 'Frios' },
    { id_categoria: 11, nome: 'Carnes' },
    { id_categoria: 12, nome: 'Frutas' },
    { id_categoria: 13, nome: 'Verduras' },
    { id_categoria: 14, nome: 'Temperos' },
    { id_categoria: 15, nome: 'Pet Shop' },
  ],

  tipo: [
    { id_tipo: 1, nome: 'Unidade' },
    { id_tipo: 2, nome: 'Pacote' },
    { id_tipo: 3, nome: 'Caixa' },
    { id_tipo: 4, nome: 'Fardo' },
    { id_tipo: 5, nome: 'Garrafa' },
    { id_tipo: 6, nome: 'Lata' },
    { id_tipo: 7, nome: 'Sachê' },
    { id_tipo: 8, nome: 'Pote' },
    { id_tipo: 9, nome: 'Bandeja' },
    { id_tipo: 10, nome: 'Quilograma' },
    { id_tipo: 11, nome: 'Litro' },
    { id_tipo: 12, nome: 'Metro' },
    { id_tipo: 13, nome: 'Cartela' },
    { id_tipo: 14, nome: 'Galão' },
    { id_tipo: 15, nome: 'Rolo' },
  ],

  marca: [
    { id_marca: 1, nome: 'Coca-Cola' },
    { id_marca: 2, nome: 'Pepsi' },
    { id_marca: 3, nome: 'Nestlé' },
    { id_marca: 4, nome: 'Bauducco' },
    { id_marca: 5, nome: 'Sadia' },
    { id_marca: 6, nome: 'Perdigão' },
    { id_marca: 7, nome: 'Ypê' },
    { id_marca: 8, nome: 'OMO' },
    { id_marca: 9, nome: 'Piracanjuba' },
    { id_marca: 10, nome: 'Itambé' },
    { id_marca: 11, nome: 'Aurora' },
    { id_marca: 12, nome: 'Qualy' },
    { id_marca: 13, nome: 'Adria' },
    { id_marca: 14, nome: 'Tio João' },
    { id_marca: 15, nome: 'Bombril' },
  ],

  periodo: [
    { id_periodo: 1, nome: '05h às 06h' },
    { id_periodo: 2, nome: '06h às 08h' },
    { id_periodo: 3, nome: '08h às 10h' },
    { id_periodo: 4, nome: '10h às 12h' },
    { id_periodo: 5, nome: '12h às 14h' },
    { id_periodo: 6, nome: '14h às 16h' },
    { id_periodo: 7, nome: '16h às 18h' },
    { id_periodo: 8, nome: '18h às 20h' },
    { id_periodo: 9, nome: '20h às 22h' },
    { id_periodo: 10, nome: '22h às 00h' },
    { id_periodo: 11, nome: 'Madrugada' },
    { id_periodo: 12, nome: 'Manhã' },
    { id_periodo: 13, nome: 'Tarde' },
    { id_periodo: 14, nome: 'Noite' },
    { id_periodo: 15, nome: 'Integral' },
  ],

  armazenamento: [
    { id_armazenamento: 1, nome: 'Prateleira A1', local: 'Corredor A', capacidade: 100, id_status: 1 },
    { id_armazenamento: 2, nome: 'Prateleira A2', local: 'Corredor A', capacidade: 100, id_status: 1 },
    { id_armazenamento: 3, nome: 'Prateleira B1', local: 'Corredor B', capacidade: 120, id_status: 1 },
    { id_armazenamento: 4, nome: 'Prateleira B2', local: 'Corredor B', capacidade: 120, id_status: 1 },
    { id_armazenamento: 5, nome: 'Geladeira 1', local: 'Setor Frios', capacidade: 200, id_status: 1 },
    { id_armazenamento: 6, nome: 'Geladeira 2', local: 'Setor Frios', capacidade: 200, id_status: 1 },
    { id_armazenamento: 7, nome: 'Freezer 1', local: 'Congelados', capacidade: 150, id_status: 1 },
    { id_armazenamento: 8, nome: 'Freezer 2', local: 'Congelados', capacidade: 150, id_status: 1 },
    { id_armazenamento: 9, nome: 'Depósito Principal', local: 'Fundos', capacidade: 1000, id_status: 1 },
    { id_armazenamento: 10, nome: 'Depósito Secundário', local: 'Fundos', capacidade: 500, id_status: 1 },
    { id_armazenamento: 11, nome: 'Estoque Limpeza', local: 'Sala 1', capacidade: 300, id_status: 1 },
    { id_armazenamento: 12, nome: 'Estoque Higiene', local: 'Sala 2', capacidade: 300, id_status: 1 },
    { id_armazenamento: 13, nome: 'Vitrine 1', local: 'Loja', capacidade: 50, id_status: 1 },
    { id_armazenamento: 14, nome: 'Vitrine 2', local: 'Loja', capacidade: 50, id_status: 1 },
    { id_armazenamento: 15, nome: 'Reserva', local: 'Mezanino', capacidade: 400, id_status: 1 },
  ],

  // "lucro" não é gravado: no MySQL é uma coluna gerada (preco - custo).
  // O ProdutoDao calcula o lucro na leitura.
  produto: [
    { id_produto: 2, nome: 'Coca-Cola 2L', preco: 12.99, custo: 8.5, descricao: 'Refrigerante Coca-Cola 2L', id_categoria: 1, id_tipo: 1, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 3, nome: 'Fanta Laranja 2L', preco: 9.99, custo: 6.5, descricao: 'Refrigerante sabor laranja', id_categoria: 1, id_tipo: 5, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 4, nome: 'Sprite 2L', preco: 9.99, custo: 6.5, descricao: 'Refrigerante sabor limão', id_categoria: 1, id_tipo: 5, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 6, nome: 'Fanta Laranja 2L', preco: 9.99, custo: 6.5, descricao: 'Refrigerante sabor laranja', id_categoria: 1, id_tipo: 5, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 7, nome: 'Sprite 2L', preco: 9.99, custo: 6.5, descricao: 'Refrigerante sabor limão', id_categoria: 1, id_tipo: 5, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 9, nome: 'Fanta Laranja 2L', preco: 9.99, custo: 6.5, descricao: 'Refrigerante sabor laranja', id_categoria: 1, id_tipo: 5, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 10, nome: 'Sprite 2L', preco: 9.99, custo: 6.5, descricao: 'Refrigerante sabor limão', id_categoria: 1, id_tipo: 5, id_marca: 1, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[1] || null },
    { id_produto: 11, nome: 'Chocolate KitKat', preco: 4.99, custo: 2.5, descricao: 'Chocolate wafer', id_categoria: 2, id_tipo: 1, id_marca: 3, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[2] || null },
    { id_produto: 12, nome: 'Biscoito Bauducco', preco: 5.99, custo: 3.2, descricao: 'Biscoito recheado', id_categoria: 2, id_tipo: 2, id_marca: 4, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[2] || null },
    { id_produto: 13, nome: 'Pizza Sadia', preco: 19.9, custo: 13.5, descricao: 'Pizza congelada', id_categoria: 5, id_tipo: 1, id_marca: 5, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[5] || null },
    { id_produto: 14, nome: 'Mortadela Perdigão', preco: 8.99, custo: 5.5, descricao: 'Mortadela fatiada', id_categoria: 10, id_tipo: 10, id_marca: 6, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[10] || null },
    { id_produto: 15, nome: 'Amaciante Ypê', preco: 12.99, custo: 8, descricao: 'Amaciante concentrado', id_categoria: 7, id_tipo: 11, id_marca: 7, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[7] || null },
    { id_produto: 16, nome: 'Sabão Líquido OMO', preco: 21.9, custo: 15, descricao: 'Sabão líquido para roupas', id_categoria: 7, id_tipo: 11, id_marca: 8, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[7] || null },
    { id_produto: 17, nome: 'Leite Condensado Piracanjuba', preco: 7.99, custo: 5.2, descricao: 'Leite condensado tradicional', id_categoria: 4, id_tipo: 1, id_marca: 9, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[4] || null },
    { id_produto: 18, nome: 'Manteiga Itambé', preco: 11.99, custo: 7.5, descricao: 'Manteiga com sal', id_categoria: 4, id_tipo: 8, id_marca: 10, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[4] || null },
    { id_produto: 19, nome: 'Salsicha Aurora', preco: 12.99, custo: 8.5, descricao: 'Salsicha tradicional', id_categoria: 11, id_tipo: 2, id_marca: 11, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[11] || null },
    { id_produto: 20, nome: 'Requeijão Qualy', preco: 9.9, custo: 6.2, descricao: 'Requeijão cremoso', id_categoria: 4, id_tipo: 8, id_marca: 12, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[4] || null },
    { id_produto: 21, nome: 'Macarrão Parafuso Adria', preco: 4.5, custo: 2.3, descricao: 'Macarrão parafuso', id_categoria: 9, id_tipo: 1, id_marca: 13, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[9] || null },
    { id_produto: 22, nome: 'Feijão Carioca Tio João', preco: 8.99, custo: 5.9, descricao: 'Feijão carioca 1kg', id_categoria: 9, id_tipo: 10, id_marca: 14, id_status: null, ...PADRAO_PRODUTO, id_fornecedor: FORNECEDOR_POR_CATEGORIA[9] || null },
  ],

  estoque: [
    { id_estoque: 2, id_produto: 16, id_armazenamento: 1, quantidade: 50, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 3, id_produto: 2, id_armazenamento: 1, quantidade: 40, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 4, id_produto: 3, id_armazenamento: 2, quantidade: 60, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 5, id_produto: 4, id_armazenamento: 3, quantidade: 20, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 7, id_produto: 16, id_armazenamento: 1, quantidade: 50, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 8, id_produto: 2, id_armazenamento: 1, quantidade: 40, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 9, id_produto: 3, id_armazenamento: 2, quantidade: 60, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 10, id_produto: 4, id_armazenamento: 3, quantidade: 20, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 11, id_produto: 17, id_armazenamento: 7, quantidade: 35, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-07', data_validade: daquiA(20) },
    { id_estoque: 12, id_produto: 6, id_armazenamento: 5, quantidade: 80, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-12', data_validade: daquiA(45) },
    { id_estoque: 13, id_produto: 7, id_armazenamento: 11, quantidade: 100, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 15, id_produto: 16, id_armazenamento: 1, quantidade: 50, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 16, id_produto: 2, id_armazenamento: 1, quantidade: 40, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 17, id_produto: 3, id_armazenamento: 2, quantidade: 60, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 18, id_produto: 4, id_armazenamento: 3, quantidade: 20, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 19, id_produto: 17, id_armazenamento: 7, quantidade: 35, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-07', data_validade: daquiA(20) },
    { id_estoque: 20, id_produto: 6, id_armazenamento: 5, quantidade: 80, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-12', data_validade: daquiA(45) },
    { id_estoque: 21, id_produto: 7, id_armazenamento: 11, quantidade: 100, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 22, id_produto: 18, id_armazenamento: 11, quantidade: 75, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2610-30', data_validade: daquiA(12) },
    { id_estoque: 23, id_produto: 9, id_armazenamento: 5, quantidade: 90, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-02', data_validade: daquiA(60) },
    { id_estoque: 24, id_produto: 10, id_armazenamento: 6, quantidade: 60, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-02', data_validade: daquiA(60) },
    { id_estoque: 25, id_produto: 11, id_armazenamento: 7, quantidade: 40, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2610-15', data_validade: daquiA(5) },
    { id_estoque: 26, id_produto: 12, id_armazenamento: 2, quantidade: 55, id_status: 1, ...PADRAO_ESTOQUE },
    { id_estoque: 27, id_produto: 13, id_armazenamento: 3, quantidade: 70, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-20', data_validade: daquiA(90) },
    { id_estoque: 28, id_produto: 14, id_armazenamento: 9, quantidade: 120, id_status: 1, ...PADRAO_ESTOQUE, lote: 'L2611-25', data_validade: daquiA(8) },
    { id_estoque: 29, id_produto: 15, id_armazenamento: 12, quantidade: 200, id_status: 1, ...PADRAO_ESTOQUE },
  ],

  // O dump não traz vendas: elas nascem das saídas de estoque.
  venda: [],

  users: [
    {
      id_user: 1,
      nome: 'eduardo',
      cpf: '08899578721',
      email: 'teste@teste.com',
      senha: '12345678',
      telefone: '4002-8922',
      endereco: 'Rua: Fatec de ferraz',
      cargo: 'Analista',
      nivel_acesso: 1,
      foto: null,
      id_status: 1,
      created_at: null,
    },
  ],

  // ----- Novas tabelas (versão 2) -----
  fornecedor: [
    { id_fornecedor: 1, nome: 'Distribuidora de Bebidas Central', cnpj: '', telefone: '', email: '', contato: '', id_status: 1 },
    { id_fornecedor: 2, nome: 'Doces & Cia Atacado', cnpj: '', telefone: '', email: '', contato: '', id_status: 1 },
    { id_fornecedor: 3, nome: 'Frigorífico e Laticínios Bom Gosto', cnpj: '', telefone: '', email: '', contato: '', id_status: 1 },
    { id_fornecedor: 4, nome: 'Limpeza Total Distribuidora', cnpj: '', telefone: '', email: '', contato: '', id_status: 1 },
    { id_fornecedor: 5, nome: 'Atacado Mercearia Popular', cnpj: '', telefone: '', email: '', contato: '', id_status: 1 },
  ],

  forma_pagamento: [
    { id_forma_pagamento: 1, nome: 'Dinheiro' },
    { id_forma_pagamento: 2, nome: 'Pix' },
    { id_forma_pagamento: 3, nome: 'Cartão de débito' },
    { id_forma_pagamento: 4, nome: 'Cartão de crédito' },
    { id_forma_pagamento: 5, nome: 'Vale-alimentação' },
  ],

  // Histórico de entradas e saídas (cada mudança de quantidade gera uma linha)
  movimentacao: [],

  // ----- Versão 3 -----
  // Pedido = uma venda do caixa (PDV), com um ou mais itens na tabela venda
  pedido: [],

  // ----- Versão 4 -----
  // Configurações da loja (uma linha): promoção automática por validade
  configuracao: [{ ...PROMO_PADRAO }],
};

// Próximo valor de AUTO_INCREMENT de cada tabela, igual ao dump.
export const AUTO_INCREMENT = {
  status: 6,
  categoria: 16,
  tipo: 16,
  marca: 16,
  periodo: 16,
  armazenamento: 16,
  produto: 23,
  estoque: 30,
  venda: 1,
  users: 2,
  fornecedor: 6,
  forma_pagamento: 6,
  movimentacao: 1,
  pedido: 1,
  configuracao: 2,
};

// Coluna de chave primária de cada tabela.
export const PRIMARY_KEY = {
  status: 'id_status',
  categoria: 'id_categoria',
  tipo: 'id_tipo',
  marca: 'id_marca',
  periodo: 'id_periodo',
  armazenamento: 'id_armazenamento',
  produto: 'id_produto',
  estoque: 'id_estoque',
  venda: 'id_venda',
  users: 'id_user',
  fornecedor: 'id_fornecedor',
  forma_pagamento: 'id_forma_pagamento',
  movimentacao: 'id_movimentacao',
  pedido: 'id_pedido',
  configuracao: 'id_configuracao',
};

// ----- Versão 4 -----
// Catálogo de perecíveis (frutas, verduras, legumes, padaria, carnes,
// laticínios) com o prazo de validade padrão de cada um, mais lotes de
// exemplo com validades variadas.
const PK_CATALOGO = { categoria: 'id_categoria', tipo: 'id_tipo', fornecedor: 'id_fornecedor', armazenamento: 'id_armazenamento', produto: 'id_produto', estoque: 'id_estoque' };
Object.assign(SEED, aplicarCatalogo(Object.fromEntries(TABELAS_CATALOGO.map((k) => [k, SEED[k]])), { comLotes: true }));
TABELAS_CATALOGO.forEach((k) => {
  const maior = SEED[k].reduce((m, l) => Math.max(m, Number(l[PK_CATALOGO[k]]) || 0), 0);
  AUTO_INCREMENT[k] = Math.max(AUTO_INCREMENT[k] || 1, maior + 1);
});
