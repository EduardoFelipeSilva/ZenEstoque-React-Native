import { criarCrudDao } from './CrudDao';
import StatusDao from './StatusDao';

// SELECT la.*, s.nome AS status FROM armazenamento la LEFT JOIN status s ...
const ArmazenamentoDao = criarCrudDao({
  tabela: 'armazenamento',
  colunasBusca: ['nome', 'local', 'capacidade', 'status'],
  referencias: [
    { tabela: 'estoque', coluna: 'id_armazenamento' },
    { tabela: 'venda', coluna: 'id_armazenamento' },
  ],
  mensagemReferencia: 'Não é possível excluir: existe estoque ou venda neste local.',
  juntar: async (linhas) => {
    const status = await StatusDao.mapa();
    return linhas.map((l) => ({ ...l, status: status[l.id_status] || '' }));
  },
});

export default ArmazenamentoDao;
