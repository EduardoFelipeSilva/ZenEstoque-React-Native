import { criarCrudDao } from './CrudDao';

const CategoriaDao = criarCrudDao({
  tabela: 'categoria',
  referencias: [{ tabela: 'produto', coluna: 'id_categoria' }],
  mensagemReferencia: 'Não é possível excluir: existem produtos nesta categoria.',
});

export default CategoriaDao;
