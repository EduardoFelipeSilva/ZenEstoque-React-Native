// Fábrica de DAOs simples (Categoria, Marca, Tipo, Periodo, Status,
// Armazenamento): mesmos métodos dos DAOs PHP — insert, selectAll,
// selectById, update, delete, selectDashboard.
import * as db from '../database/db';
import { selectDashboard } from '../utils/consulta';

export const criarCrudDao = ({
  tabela,
  colunasBusca = ['nome'],
  referencias = [],
  mensagemReferencia = 'Este registro está em uso e não pode ser excluído.',
  juntar = async (linhas) => linhas,
}) => ({
  tabela,
  pk: db.PRIMARY_KEY[tabela],

  insert: (dados) => db.insert(tabela, dados),

  selectAll: async () => {
    const linhas = await db.selectAll(tabela);
    return [...linhas].sort((a, b) =>
      String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
    );
  },

  selectById: (id) => db.selectById(tabela, id),

  update: (id, dados) => db.update(tabela, id, dados),

  delete: async (id) => {
    await db.garantirSemReferencias(referencias, id, mensagemReferencia);
    await db.remove(tabela, id);
  },

  selectDashboard: async ({ busca = '', ordenarPor, ordem = 'DESC', pagina = 1 }) => {
    const linhas = await juntar(await db.selectAll(tabela));
    return selectDashboard(linhas, {
      busca,
      colunasBusca,
      ordenarPor: ordenarPor || db.PRIMARY_KEY[tabela],
      ordem,
      pagina,
    });
  },
});
