// Chaves do AsyncStorage.
// Cada tabela do banco MySQL do sistema PHP (zenestoque.sql) vira uma chave.
const PREFIXO = '@zenestoque_';

export const TABELAS = [
  'status',
  'categoria',
  'tipo',
  'marca',
  'periodo',
  'armazenamento',
  'produto',
  'estoque',
  'venda',
  'users',
  // Novas na versão 2 do banco
  'fornecedor',
  'forma_pagamento',
  'movimentacao',
  // Nova na versão 3
  'pedido',
  'configuracao',
];

export const tabelaKey = (tabela) => `${PREFIXO}tabela_${tabela}`;
export const autoIncrementKey = (tabela) => `${PREFIXO}ai_${tabela}`;

export const DB_VERSION_KEY = `${PREFIXO}db_version`;

// Equivalente ao $_SESSION['usuario_id'] do PHP
export const SESSION_KEY = `${PREFIXO}sessao_usuario_id`;

// Preferências do drop-up de perfil (no PHP ficavam no localStorage)
export const THEME_KEY = `${PREFIXO}appTheme`;
export const FONT_SIZE_KEY = `${PREFIXO}appFontSize`;
export const NOTIFICATION_KEY = `${PREFIXO}appNotification`;
