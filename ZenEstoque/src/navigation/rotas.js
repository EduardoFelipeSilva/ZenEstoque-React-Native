// Links da navbarLateral.php e helpers de navegação.
import { StackActions } from '@react-navigation/native';

// Barra de abas de baixo. "Vender" fica no meio, em destaque (caixa).
export const MENU = [
  { rota: 'Home', titulo: 'Início', icone: 'home' },
  { rota: 'Produtos', titulo: 'Produtos', icone: 'pricetags' },
  { rota: 'Vender', titulo: 'Vender', icone: 'cart', destaque: true },
  { rota: 'Estoque', titulo: 'Estoque', icone: 'cube' },
  { rota: 'Gerenciar', titulo: 'Mais', icone: 'grid' },
];

// Qual aba fica acesa em cada tela
const ABA_POR_ROTA = {
  Home: 'Home',
  Estoque: 'Estoque',
  Movimentacoes: 'Estoque',
  Validades: 'Estoque',
  Produtos: 'Produtos',
  ProdutoForm: 'Produtos',
  CadastroEstoque: 'Produtos',
  Vender: 'Vender',
  Vendas: 'Gerenciar',
  Relatorios: 'Gerenciar',
  Reposicao: 'Gerenciar',
  Usuarios: 'Gerenciar',
  Gerenciar: 'Gerenciar',
  Cadastros: 'Gerenciar',
  CadastroForm: 'Gerenciar',
};

export const abaAtiva = (rota) => ABA_POR_ROTA[rota] || null;

// Clique num link da sidebar: a pilha fica [Home, destino]
export const irPara = (navigation, rota, { manterPilha = false, params } = {}) => {
  if (manterPilha) {
    navigation.navigate(rota, params);
    return;
  }
  if (rota === 'Home') {
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    return;
  }
  navigation.reset({
    index: 1,
    routes: [{ name: 'Home' }, { name: rota, params }],
  });
};

// javascript:history.back()
export const voltar = (navigation) => {
  if (navigation.canGoBack()) navigation.goBack();
  else irPara(navigation, 'Home');
};

// header("Location: ../views/x.php?sucesso=1") depois de salvar:
// volta até a tela de destino (ou a abre) levando o alerta.
export const redirecionar = (navigation, rota, params = {}, alerta) => {
  navigation.dispatch(
    StackActions.popTo(rota, {
      ...params,
      alerta: alerta ? { chave: alerta, ts: Date.now() } : undefined,
    })
  );
};
