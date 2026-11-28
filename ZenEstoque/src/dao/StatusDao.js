import { criarCrudDao } from './CrudDao';

const StatusDao = criarCrudDao({ tabela: 'status' });

// Mapa id_status -> nome, usado nos LEFT JOIN status
StatusDao.mapa = async () => {
  const linhas = await StatusDao.selectAll();
  return linhas.reduce((mapa, s) => ({ ...mapa, [s.id_status]: s.nome }), {});
};

export default StatusDao;
