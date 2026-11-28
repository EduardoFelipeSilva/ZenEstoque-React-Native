// Login e cadastro (login.php): faixa roxa com a logo e um cartão com as
// abas "Entrar" e "Criar conta".
import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { FormGroup, Input, BotaoSubmit, AlertBanner, useAlerta } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import UsuarioDao from '../dao/UsuarioDao';
import { apenasDigitos } from '../utils/formatar';

const LOGO = require('../../assets/logo.png');

const VAZIO = { nome: '', cpf: '', telefone: '', cargo: '', email: '', endereco: '', senha: '' };

export default function LoginScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const { entrar } = useAuth();
  const [aba, setAba] = useState('login');
  const [alerta, mostrarAlerta] = useAlerta();
  const [verSenha, setVerSenha] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [login, setLogin] = useState({ email: '', senha: '' });
  const [cad, setCad] = useState(VAZIO);
  const [erros, setErros] = useState([]);

  const trocarAba = (nova) => {
    setAba(nova);
    setErros([]);
    setVerSenha(false);
  };

  const fazerLogin = async () => {
    setEnviando(true);
    try {
      const u = await UsuarioDao.autenticar(login.email, login.senha);
      await entrar(u);
      navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
    } catch (e) {
      mostrarAlerta(e.message, 'danger');
    } finally {
      setEnviando(false);
    }
  };

  const cadastrar = async () => {
    setEnviando(true);
    try {
      const lista = await UsuarioDao.validarCadastro(cad);
      setErros(lista);
      if (lista.length) return;
      await UsuarioDao.insert(cad);
      setCad(VAZIO);
      setAba('login');
      setLogin({ email: cad.email.trim().toLowerCase(), senha: '' });
      mostrarAlerta('Cadastro realizado com sucesso!\nAguarde Liberação do Administrador.');
    } catch (e) {
      mostrarAlerta(e.message || 'Erro ao cadastrar.', 'danger');
    } finally {
      setEnviando(false);
    }
  };

  const campoCad = (chave, tratar) => (v) => setCad((atual) => ({ ...atual, [chave]: tratar ? tratar(v) : v }));

  const olho = (
    <TouchableOpacity onPress={() => setVerSenha((v) => !v)} style={s.olho} accessibilityLabel={verSenha ? 'Esconder senha' : 'Mostrar senha'}>
      <Ionicons name={verSenha ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.textMuted} />
    </TouchableOpacity>
  );

  return (
    <View style={s.tela}>
      <StatusBar style="light" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
          <View style={s.faixa}>
            <SafeAreaView edges={['top']} style={s.faixaConteudo}>
              <View style={s.logoBox}>
                <Image source={LOGO} style={s.logo} resizeMode="contain" />
              </View>
              <Text style={s.marca}>ZenEstoque</Text>
              <Text style={s.slogan}>Seu estoque organizado, em qualquer lugar.</Text>
            </SafeAreaView>
          </View>

          <View style={s.cartao}>
            <View style={s.abas}>
              {[
                ['login', 'Entrar'],
                ['cadastro', 'Criar conta'],
              ].map(([valor, rotulo]) => (
                <TouchableOpacity key={valor} style={[s.aba, aba === valor && s.abaAtiva]} onPress={() => trocarAba(valor)}>
                  <Text style={[s.abaTexto, aba === valor && s.abaTextoAtivo]}>{rotulo}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <AlertBanner alerta={alerta} />

            {aba === 'login' ? (
              <>
                <Text style={s.titulo}>Bem-vindo de volta!</Text>
                <Text style={s.subtitulo}>Entre com seu email e senha para continuar.</Text>
                <FormGroup label="Email">
                  <Input
                    icon="mail-outline"
                    value={login.email}
                    onChangeText={(v) => setLogin({ ...login, email: v })}
                    placeholder="seu@email.com"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoComplete="email"
                  />
                </FormGroup>
                <FormGroup label="Senha">
                  <View>
                    <Input
                      icon="lock-closed-outline"
                      value={login.senha}
                      onChangeText={(v) => setLogin({ ...login, senha: v })}
                      placeholder="Sua senha"
                      secureTextEntry={!verSenha}
                      onSubmitEditing={fazerLogin}
                      style={{ paddingRight: 44 }}
                    />
                    {olho}
                  </View>
                </FormGroup>
                <BotaoSubmit title={enviando ? 'Entrando...' : 'Entrar'} icon="log-in-outline" onPress={fazerLogin} disabled={enviando} />
                <TouchableOpacity onPress={() => trocarAba('cadastro')} style={s.link}>
                  <Text style={s.linkTexto}>
                    Ainda não tem conta? <Text style={s.linkForte}>Cadastre-se</Text>
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <Text style={s.titulo}>Criar conta</Text>
                <Text style={s.subtitulo}>Depois do cadastro, o administrador libera seu acesso.</Text>
                {erros.length ? (
                  <View style={s.erros}>
                    {erros.map((e) => (
                      <View key={e} style={s.erroLinha}>
                        <Ionicons name="alert-circle" size={16} color={colors.danger} />
                        <Text style={s.erroTexto}>{e}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                <FormGroup label="Nome">
                  <Input icon="person-outline" value={cad.nome} onChangeText={campoCad('nome')} placeholder="Nome completo" />
                </FormGroup>
                <View style={s.dupla}>
                  <View style={s.metade}>
                    <FormGroup label="CPF">
                      <Input value={cad.cpf} onChangeText={campoCad('cpf', (v) => apenasDigitos(v).slice(0, 11))} placeholder="Só números" keyboardType="number-pad" />
                    </FormGroup>
                  </View>
                  <View style={s.metade}>
                    <FormGroup label="Telefone">
                      <Input value={cad.telefone} onChangeText={campoCad('telefone')} placeholder="(00) 00000-0000" keyboardType="phone-pad" />
                    </FormGroup>
                  </View>
                </View>
                <FormGroup label="Cargo">
                  <Input icon="briefcase-outline" value={cad.cargo} onChangeText={campoCad('cargo')} placeholder="Ex.: Estoquista" />
                </FormGroup>
                <FormGroup label="Email">
                  <Input icon="mail-outline" value={cad.email} onChangeText={campoCad('email')} placeholder="seu@email.com" keyboardType="email-address" autoCapitalize="none" />
                </FormGroup>
                <FormGroup label="Endereço">
                  <Input icon="location-outline" value={cad.endereco} onChangeText={campoCad('endereco')} placeholder="Rua, número, bairro" />
                </FormGroup>
                <FormGroup label="Senha" hint="Mínimo de 8 caracteres">
                  <View>
                    <Input
                      icon="lock-closed-outline"
                      value={cad.senha}
                      onChangeText={campoCad('senha')}
                      placeholder="Crie uma senha"
                      secureTextEntry={!verSenha}
                      style={{ paddingRight: 44 }}
                    />
                    {olho}
                  </View>
                </FormGroup>
                <BotaoSubmit title={enviando ? 'Enviando...' : 'Cadastrar'} icon="person-add-outline" onPress={cadastrar} disabled={enviando} />
                <TouchableOpacity onPress={() => trocarAba('login')} style={s.link}>
                  <Text style={s.linkTexto}>
                    Já tem conta? <Text style={s.linkForte}>Entrar</Text>
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const estilos = ({ colors: c, fs }) => ({
  tela: { flex: 1, backgroundColor: c.background },
  faixa: { backgroundColor: c.purpleDark, borderBottomLeftRadius: 36, borderBottomRightRadius: 36, paddingBottom: 70 },
  faixaConteudo: { alignItems: 'center', paddingTop: 28, paddingHorizontal: 24 },
  logoBox: { width: 84, height: 84, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 60, height: 60 },
  marca: { color: '#fff', fontSize: fs(28), fontWeight: '800', marginTop: 14 },
  slogan: { color: 'rgba(255,255,255,0.8)', fontSize: fs(14), marginTop: 4, textAlign: 'center' },
  cartao: {
    backgroundColor: c.card,
    marginHorizontal: 16,
    marginTop: -48,
    marginBottom: 24,
    borderRadius: 26,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  abas: { flexDirection: 'row', backgroundColor: c.backgroundAlt, borderRadius: 16, padding: 4, marginBottom: 18 },
  aba: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  abaAtiva: { backgroundColor: c.card, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 6, elevation: 2 },
  abaTexto: { fontSize: fs(14.5), fontWeight: '700', color: c.textMuted },
  abaTextoAtivo: { color: c.purple },
  titulo: { fontSize: fs(21), fontWeight: '800', color: c.text },
  subtitulo: { fontSize: fs(13.5), color: c.textMuted, marginTop: 4, marginBottom: 18 },
  olho: { position: 'absolute', right: 6, top: 0, bottom: 0, width: 40, alignItems: 'center', justifyContent: 'center' },
  link: { alignItems: 'center', marginTop: 16 },
  linkTexto: { fontSize: fs(14), color: c.textSecondary },
  linkForte: { color: c.purple, fontWeight: '800' },
  dupla: { flexDirection: 'row', justifyContent: 'space-between' },
  metade: { width: '48.5%' },
  erros: { backgroundColor: c.dangerBg, borderRadius: 14, padding: 12, marginBottom: 14, gap: 6 },
  erroLinha: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  erroTexto: { fontSize: fs(13), color: c.dangerText, flex: 1 },
});
