import { criarCrudDao } from './CrudDao';

const TipoDao = criarCrudDao({
  tabela: 'tipo',
  referencias: [{ tabela: 'produto', coluna: 'id_tipo' }],
  mensagemReferencia: 'Não é possível excluir: existem produtos deste tipo.',
});

export default TipoDao;
