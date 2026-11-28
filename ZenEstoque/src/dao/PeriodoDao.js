import { criarCrudDao } from './CrudDao';
import * as db from '../database/db';

const PeriodoDao = criarCrudDao({
  tabela: 'periodo',
  referencias: [{ tabela: 'venda', coluna: 'id_periodo' }],
  mensagemReferencia: 'Não é possível excluir: existem vendas neste período.',
});

// No PHP os períodos aparecem na ordem do id (05h às 06h, 06h às 08h...)
PeriodoDao.selectAll = async () => {
  const linhas = await db.selectAll('periodo');
  return [...linhas].sort((a, b) => a.id_periodo - b.id_periodo);
};

export default PeriodoDao;
