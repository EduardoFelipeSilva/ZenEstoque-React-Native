// Fornecedores (tabela nova na versão 2 do banco)
import { criarCrudDao } from './CrudDao';
import StatusDao from './StatusDao';

const FornecedorDao = criarCrudDao({
  tabela: 'fornecedor',
  colunasBusca: ['nome', 'cnpj', 'telefone', 'email', 'contato'],
  referencias: [{ tabela: 'produto', coluna: 'id_fornecedor' }],
  mensagemReferencia: 'Não é possível excluir: existem produtos deste fornecedor.',
  juntar: async (linhas) => {
    const status = await StatusDao.mapa();
    return linhas.map((l) => ({ ...l, status: status[l.id_status] || '' }));
  },
});

export default FornecedorDao;
