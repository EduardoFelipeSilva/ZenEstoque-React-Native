import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ThemeProvider } from './src/theme/ThemeContext';
import { AuthProvider, useAuth } from './src/context/AuthContext';

import LoginScreen from './src/screens/LoginScreen';
import HomeScreen from './src/screens/HomeScreen';
import EstoqueScreen from './src/screens/EstoqueScreen';
import ProdutosScreen from './src/screens/ProdutosScreen';
import ProdutoFormScreen from './src/screens/ProdutoFormScreen';
import CadastroEstoqueScreen from './src/screens/CadastroEstoqueScreen';
import VendasScreen from './src/screens/VendasScreen';
import GerenciarScreen from './src/screens/GerenciarScreen';
import CadastrosScreen from './src/screens/CadastrosScreen';
import CadastroFormScreen from './src/screens/CadastroFormScreen';
import AjudaScreen from './src/screens/AjudaScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import MovimentacoesScreen from './src/screens/MovimentacoesScreen';
import VenderScreen from './src/screens/VenderScreen';
import RelatoriosScreen from './src/screens/RelatoriosScreen';
import ReposicaoScreen from './src/screens/ReposicaoScreen';
import UsuariosScreen from './src/screens/UsuariosScreen';
import ValidadesScreen from './src/screens/ValidadesScreen';

const Stack = createNativeStackNavigator();

function Rotas() {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f8f9fa' }}>
        <ActivityIndicator size="large" color="#6f42c1" />
      </View>
    );
  }

  // sessao.php: sem usuário logado, vai para o login
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={usuario ? 'Home' : 'Login'}
        screenOptions={{ headerShown: false, animation: 'fade' }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Estoque" component={EstoqueScreen} />
        <Stack.Screen name="Produtos" component={ProdutosScreen} />
        <Stack.Screen name="ProdutoForm" component={ProdutoFormScreen} />
        <Stack.Screen name="CadastroEstoque" component={CadastroEstoqueScreen} />
        <Stack.Screen name="Vendas" component={VendasScreen} />
        <Stack.Screen name="Gerenciar" component={GerenciarScreen} />
        <Stack.Screen name="Cadastros" component={CadastrosScreen} />
        <Stack.Screen name="CadastroForm" component={CadastroFormScreen} />
        <Stack.Screen name="Ajuda" component={AjudaScreen} />
        <Stack.Screen name="Perfil" component={PerfilScreen} />
        <Stack.Screen name="Movimentacoes" component={MovimentacoesScreen} />
        <Stack.Screen name="Vender" component={VenderScreen} />
        <Stack.Screen name="Relatorios" component={RelatoriosScreen} />
        <Stack.Screen name="Reposicao" component={ReposicaoScreen} />
        <Stack.Screen name="Usuarios" component={UsuariosScreen} />
        <Stack.Screen name="Validades" component={ValidadesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <Rotas />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
