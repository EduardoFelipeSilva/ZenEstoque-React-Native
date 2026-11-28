// Busca, ordenação e paginação usadas pelas telas de listagem,
// no mesmo formato dos métodos selectDashboard/totalDashboard dos DAOs PHP.

export const LIMITE_POR_PAGINA = 10;

// Equivalente ao LIKE '%busca%' do MySQL (utf8mb4_general_ci ignora
// maiúsculas e acentos).
export const normalizar = (valor) =>
  String(valor ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

export const filtrar = (linhas, busca, colunas) => {
  const termo = normalizar(busca).trim();
  if (!termo) return linhas;
  return linhas.filter((linha) =>
    colunas.some((coluna) => normalizar(linha[coluna]).includes(termo))
  );
};

export const ordenar = (linhas, coluna, ordem = 'DESC') => {
  const fator = String(ordem).toUpperCase() === 'ASC' ? 1 : -1;
  return [...linhas].sort((a, b) => {
    const va = a[coluna];
    const vb = b[coluna];
    if (va === vb) return 0;
    if (va === null || va === undefined || va === '') return -1 * fator;
    if (vb === null || vb === undefined || vb === '') return 1 * fator;
    if (typeof va === 'number' && typeof vb === 'number') {
      return (va - vb) * fator;
    }
    return String(va).localeCompare(String(vb), 'pt-BR', { numeric: true }) * fator;
  });
};

// Devolve { itens, total, totalPaginas, pagina } como no PHP
// ($inicio = ($pagina - 1) * $limite; LIMIT $inicio, $limite).
export const paginar = (linhas, pagina, limite = LIMITE_POR_PAGINA) => {
  const total = linhas.length;
  const totalPaginas = Math.max(1, Math.ceil(total / limite));
  const paginaValida = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaValida - 1) * limite;
  return {
    itens: linhas.slice(inicio, inicio + limite),
    total,
    totalPaginas,
    pagina: paginaValida,
  };
};

export const selectDashboard = (linhas, { busca, colunasBusca, ordenarPor, ordem, pagina }) =>
  paginar(ordenar(filtrar(linhas, busca, colunasBusca), ordenarPor, ordem), pagina);
