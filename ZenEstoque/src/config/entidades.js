// Textos e campos das telas de categorias.php, marcas.php, tipos.php,
// periodos.php e armazenamentos.php (listagem) e das telas de
// cadastro/edição de cada uma — copiados das views PHP.
import CategoriaDao from '../dao/CategoriaDao';
import MarcaDao from '../dao/MarcaDao';
import TipoDao from '../dao/TipoDao';
import PeriodoDao from '../dao/PeriodoDao';
import ArmazenamentoDao from '../dao/ArmazenamentoDao';
import FornecedorDao from '../dao/FornecedorDao';
import FormaPagamentoDao from '../dao/FormaPagamentoDao';

const CAMPO_NOME = (placeholder) => ({ key: 'nome', label: 'Nome', placeholder, obrigatorio: true });

const COLUNAS_PADRAO = [
  { key: 'id', title: 'ID', width: 60 },
  { key: 'nome', title: 'Nome', width: 200 },
];

export const ENTIDADES = {
  categoria: {
    icone: 'pricetags',
    tom: 'danger',
    dao: CategoriaDao,
    lista: {
      titulo: 'Categorias',
      subtitulo: 'Abaixo estão todas categorias .',
      botaoNovo: 'Nova',
      tituloTabela: 'Categorias no Sistema',
      placeholderBusca: 'Buscar categoria...',
      vazio: 'Nenhuma categoria encontrada',
      vazioTexto: 'Tente pesquisar outro nome ou limpar os filtros.',
      excluirTitulo: 'Excluir Categoria',
      excluirPergunta: 'Deseja realmente excluir esta categoria?',
      excluirRotulo: 'Categoria',
    },
    mensagens: {
      sucesso: 'Categoria cadastrada com sucesso!',
      update: 'Categoria atualizada com sucesso!',
      excluido: 'Categoria excluída com sucesso!',
    },
    form: {
      tituloNovo: 'Cadastro de Categorias',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar a categoria!',
      botaoNovo: 'Cadastrar Categoria',
      erroNovo: 'Erro ao cadastrar categoria.',
      tituloEditar: 'Editar Categorias',
      subtituloEditar: 'Preencha o formulário abaixo para editar a categoria!',
      botaoEditar: 'Atualizar Categoria',
      erroEditar: 'Erro ao atualizar categoria.',
    },
    campos: [CAMPO_NOME('Nome da Categoria')],
    colunas: COLUNAS_PADRAO,
    ordenacao: [
      { value: 'id_categoria', label: 'ID' },
      { value: 'nome', label: 'Nome' },
    ],
  },

  marca: {
    icone: 'bookmark',
    tom: 'info',
    dao: MarcaDao,
    lista: {
      titulo: 'Marcas',
      subtitulo: 'Abaixo estão as marcas cadastradas no sistema.',
      botaoNovo: 'Novo',
      tituloTabela: 'Marcas no Sistema',
      placeholderBusca: 'Buscar marca...',
      vazio: 'Nenhuma marca encontrada',
      vazioTexto: 'Tente pesquisar outro nome ou limpar os filtros.',
      excluirTitulo: 'Excluir Marca',
      excluirPergunta: 'Deseja realmente excluir esta marca?',
      excluirRotulo: 'Marca',
    },
    mensagens: {
      sucesso: 'Marca cadastrada com sucesso!',
      update: 'Marca atualizada com sucesso!',
      excluido: 'Marca excluída com sucesso!',
    },
    form: {
      tituloNovo: 'Cadastro de Marcas',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar a marca!',
      botaoNovo: 'Cadastrar Marca',
      erroNovo: 'Erro ao cadastrar marca.',
      tituloEditar: 'Editar Marca',
      subtituloEditar: 'Preencha o formulário abaixo para editar a marca!',
      botaoEditar: 'Editar Marca',
      erroEditar: 'Erro ao atualizar marca.',
    },
    campos: [CAMPO_NOME('Nome da Marca')],
    colunas: COLUNAS_PADRAO,
    ordenacao: [
      { value: 'id_marca', label: 'ID' },
      { value: 'nome', label: 'Nome' },
    ],
  },

  tipo: {
    icone: 'git-network',
    tom: 'success',
    dao: TipoDao,
    lista: {
      titulo: 'Tipos',
      subtitulo: 'Abaixo estão os Tipos cadastrados no sistema.',
      botaoNovo: 'Novo',
      tituloTabela: 'Tipos no Sistema',
      placeholderBusca: 'Buscar tipo...',
      vazio: 'Nenhum tipo encontrado',
      vazioTexto: 'Tente pesquisar outro nome ou limpar os filtros.',
      excluirTitulo: 'Excluir Tipo',
      excluirPergunta: 'Deseja realmente excluir este tipo?',
      excluirRotulo: 'Tipo',
    },
    mensagens: {
      sucesso: 'Tipo cadastrado com sucesso!',
      update: 'Tipo atualizado com sucesso!',
      excluido: 'Tipo excluído com sucesso!',
    },
    form: {
      tituloNovo: 'Cadastro de Tipos',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar o tipo!',
      botaoNovo: 'Cadastrar Tipo',
      erroNovo: 'Erro ao cadastrar tipo.',
      tituloEditar: 'Editar Tipo',
      subtituloEditar: 'Preencha o formulário abaixo para editar o tipo!',
      botaoEditar: 'Atualizar Tipo',
      erroEditar: 'Erro ao atualizar tipo.',
    },
    campos: [CAMPO_NOME('Nome do Tipo')],
    colunas: COLUNAS_PADRAO,
    ordenacao: [
      { value: 'id_tipo', label: 'ID' },
      { value: 'nome', label: 'Nome' },
    ],
  },

  periodo: {
    icone: 'time',
    tom: 'neutral',
    dao: PeriodoDao,
    lista: {
      titulo: 'Períodos',
      subtitulo: 'Abaixo estão os períodos cadastrados no sistema.',
      botaoNovo: 'Novo',
      tituloTabela: 'Períodos no Sistema',
      placeholderBusca: 'Buscar período...',
      vazio: 'Nenhum período encontrado',
      vazioTexto: 'Tente pesquisar outro nome ou limpar os filtros.',
      excluirTitulo: 'Excluir Período',
      excluirPergunta: 'Deseja realmente excluir este período?',
      excluirRotulo: 'Período',
    },
    mensagens: {
      sucesso: 'Período cadastrado com sucesso!',
      update: 'Período atualizado com sucesso!',
      excluido: 'Período excluído com sucesso!',
    },
    form: {
      tituloNovo: 'Cadastro de Períodos',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar o período!',
      botaoNovo: 'Cadastrar Período',
      erroNovo: 'Erro ao cadastrar período.',
      tituloEditar: 'Editar Período',
      subtituloEditar: 'Preencha o formulário abaixo para editar o período!',
      botaoEditar: 'Atualizar Período',
      erroEditar: 'Erro ao atualizar período.',
    },
    campos: [CAMPO_NOME('Nome do Período')],
    colunas: COLUNAS_PADRAO,
    ordenacao: [
      { value: 'id_periodo', label: 'ID' },
      { value: 'nome', label: 'Nome' },
    ],
  },

  armazenamento: {
    icone: 'business',
    tom: 'warning',
    dao: ArmazenamentoDao,
    lista: {
      titulo: 'Armazenamento',
      subtitulo: 'Locais de armazenamento.',
      botaoNovo: 'Novo',
      tituloTabela: 'Locais de Armazenamento',
      placeholderBusca: 'Buscar local...',
      vazio: 'Nenhum local encontrado',
      vazioTexto: 'Tente pesquisar outro nome ou limpar os filtros.',
      excluirTitulo: 'Excluir Local',
      excluirPergunta: 'Deseja realmente excluir este local?',
      excluirRotulo: 'Local',
    },
    mensagens: {
      sucesso: 'Local cadastrado com sucesso!',
      update: 'Local atualizado com sucesso!',
      excluido: 'Local excluído com sucesso!',
    },
    form: {
      tituloNovo: 'Cadastro de Local',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar o local de armazenamento!',
      botaoNovo: 'Cadastrar Local de Armazenamento',
      erroNovo: 'Erro ao cadastrar local de armazenamento.',
      tituloEditar: 'Editar Local de Armazenamento',
      subtituloEditar: 'Preencha o formulário abaixo para editar o local de armazenamento!',
      botaoEditar: 'Atualizar Local de Armazenamento',
      erroEditar: 'Erro ao atualizar local de armazenamento.',
    },
    campos: [
      { key: 'nome', label: 'Nome', placeholder: 'Nome do Local', obrigatorio: true },
      { key: 'local', label: 'Local', placeholder: 'Endereço do Local' },
      { key: 'capacidade', label: 'Capacidade', placeholder: 'Capacidade de Armazenamento', numerico: true },
    ],
    // Novo local nasce com id_status = 1 (controllerArmazenamento.php)
    valoresNovos: { id_status: 1 },
    detalheCard: (item) => item.local,
    colunas: [
      { key: 'id', title: 'ID', width: 60 },
      { key: 'nome', title: 'Nome', width: 180 },
      { key: 'local', title: 'Local', width: 140 },
      { key: 'capacidade', title: 'Capacidade', width: 110 },
      { key: 'status', title: 'Status', width: 90 },
    ],
    ordenacao: [
      { value: 'id_armazenamento', label: 'ID' },
      { value: 'nome', label: 'Nome' },
      { value: 'local', label: 'Local' },
      { value: 'capacidade', label: 'Capacidade' },
    ],
  },
  // ----- Novos cadastros (versão 2 do banco) -----
  fornecedor: {
    icone: 'car',
    tom: 'purple',
    dao: FornecedorDao,
    descricao: 'Quem abastece a loja',
    lista: {
      titulo: 'Fornecedores',
      subtitulo: 'Empresas que fornecem os produtos.',
      botaoNovo: 'Novo',
      tituloTabela: 'Fornecedores',
      placeholderBusca: 'Buscar fornecedor, CNPJ, contato...',
      vazio: 'Nenhum fornecedor encontrado',
      vazioTexto: 'Tente pesquisar outro nome ou cadastre um fornecedor.',
      excluirTitulo: 'Excluir Fornecedor',
      excluirPergunta: 'Deseja realmente excluir este fornecedor?',
      excluirRotulo: 'Fornecedor',
    },
    mensagens: {
      sucesso: 'Fornecedor cadastrado com sucesso!',
      update: 'Fornecedor atualizado com sucesso!',
      excluido: 'Fornecedor excluído com sucesso!',
    },
    form: {
      tituloNovo: 'Cadastro de Fornecedor',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar o fornecedor!',
      botaoNovo: 'Cadastrar Fornecedor',
      erroNovo: 'Erro ao cadastrar fornecedor.',
      tituloEditar: 'Editar Fornecedor',
      subtituloEditar: 'Preencha o formulário abaixo para editar o fornecedor!',
      botaoEditar: 'Atualizar Fornecedor',
      erroEditar: 'Erro ao atualizar fornecedor.',
    },
    campos: [
      { key: 'nome', label: 'Nome', placeholder: 'Razão social ou nome fantasia', obrigatorio: true, icone: 'business-outline' },
      { key: 'cnpj', label: 'CNPJ', placeholder: '00.000.000/0000-00', icone: 'document-text-outline', teclado: 'number-pad' },
      { key: 'contato', label: 'Pessoa de contato', placeholder: 'Nome do vendedor/representante', icone: 'person-outline' },
      { key: 'telefone', label: 'Telefone', placeholder: '(00) 00000-0000', icone: 'call-outline', teclado: 'phone-pad' },
      { key: 'email', label: 'Email', placeholder: 'contato@fornecedor.com', icone: 'mail-outline', teclado: 'email-address' },
    ],
    valoresNovos: { id_status: 1 },
    detalheCard: (item) => [item.contato, item.telefone].filter(Boolean).join(' · '),
    colunas: COLUNAS_PADRAO,
    ordenacao: [
      { value: 'id_fornecedor', label: 'ID' },
      { value: 'nome', label: 'Nome' },
      { value: 'contato', label: 'Contato' },
    ],
  },

  forma_pagamento: {
    icone: 'card',
    tom: 'success',
    dao: FormaPagamentoDao,
    descricao: 'Pix, cartão, dinheiro...',
    lista: {
      titulo: 'Formas de Pagamento',
      subtitulo: 'Como os clientes pagam as vendas.',
      botaoNovo: 'Nova',
      tituloTabela: 'Formas de Pagamento',
      placeholderBusca: 'Buscar forma de pagamento...',
      vazio: 'Nenhuma forma de pagamento encontrada',
      vazioTexto: 'Tente pesquisar outro nome ou cadastre uma nova.',
      excluirTitulo: 'Excluir Forma de Pagamento',
      excluirPergunta: 'Deseja realmente excluir esta forma de pagamento?',
      excluirRotulo: 'Forma de pagamento',
    },
    mensagens: {
      sucesso: 'Forma de pagamento cadastrada com sucesso!',
      update: 'Forma de pagamento atualizada com sucesso!',
      excluido: 'Forma de pagamento excluída com sucesso!',
    },
    form: {
      tituloNovo: 'Nova Forma de Pagamento',
      subtituloNovo: 'Preencha o formulário abaixo para cadastrar a forma de pagamento!',
      botaoNovo: 'Cadastrar Forma de Pagamento',
      erroNovo: 'Erro ao cadastrar forma de pagamento.',
      tituloEditar: 'Editar Forma de Pagamento',
      subtituloEditar: 'Preencha o formulário abaixo para editar a forma de pagamento!',
      botaoEditar: 'Atualizar Forma de Pagamento',
      erroEditar: 'Erro ao atualizar forma de pagamento.',
    },
    campos: [CAMPO_NOME('Ex.: Pix')],
    colunas: COLUNAS_PADRAO,
    ordenacao: [
      { value: 'id_forma_pagamento', label: 'ID' },
      { value: 'nome', label: 'Nome' },
    ],
  },
};

// Itens do botão "Novo" da tela de produtos (dropdown do produtos.php)
export const MENU_NOVO_PRODUTOS = [
  { label: 'Produto', value: 'produto', icone: 'pricetag', tom: 'purple' },
  { label: 'Marca', value: 'marca', icone: 'bookmark', tom: 'info' },
  { label: 'Tipo', value: 'tipo', icone: 'git-network', tom: 'success' },
  { label: 'Local', value: 'armazenamento', icone: 'business', tom: 'warning' },
  { label: 'Categoria', value: 'categoria', icone: 'pricetags', tom: 'danger' },
  { label: 'Período', value: 'periodo', icone: 'time', tom: 'neutral' },
  { label: 'Fornecedor', value: 'fornecedor', icone: 'car', tom: 'purple' },
  { label: 'Pagamento', value: 'forma_pagamento', icone: 'card', tom: 'success' },
];
