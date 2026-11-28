// Formas de pagamento das vendas (tabela nova na versão 2 do banco)
import { criarCrudDao } from './CrudDao';

const FormaPagamentoDao = criarCrudDao({
  tabela: 'forma_pagamento',
  referencias: [{ tabela: 'venda', coluna: 'id_forma_pagamento' }],
  mensagemReferencia: 'Não é possível excluir: existem vendas com esta forma de pagamento.',
});

export default FormaPagamentoDao;
