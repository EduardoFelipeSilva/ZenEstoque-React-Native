import { criarCrudDao } from './CrudDao';

const MarcaDao = criarCrudDao({
  tabela: 'marca',
  referencias: [{ tabela: 'produto', coluna: 'id_marca' }],
  mensagemReferencia: 'Não é possível excluir: existem produtos desta marca.',
});

export default MarcaDao;
