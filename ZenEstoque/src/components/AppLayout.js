// Estrutura das telas logadas: cabeçalho roxo, conteúdo e barra de abas
// embaixo. O menu do perfil (antigo drop_up.php) abre pelo avatar.
import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import ValidadeDao from '../dao/ValidadeDao';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { NOTIFICATION_KEY } from '../storage/storageKeys';
import { MENU, irPara, abaAtiva } from '../navigation/rotas';
import { Avatar, LARGURA_MAXIMA } from './ui';

const LOGO = require('../../assets/logo.png');

export default function AppLayout({
  title,
  subtitle,
  onBack,
  right,
  headerExtra,
  children,
  fab,
  scroll = true,
  onRefresh,
}) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const navigation = useNavigation();
  const route = useRoute();
  const insets = useSafeAreaInsets();
  const { usuario } = useAuth();
  const [perfilAberto, setPerfilAberto] = useState(false);
  const [atualizando, setAtualizando] = useState(false);
  const ativa = abaAtiva(route.name);
  const [avisos, setAvisos] = useState(0);

  useFocusEffect(
    useCallback(() => {
      let vivo = true;
      ValidadeDao.contarAvisos()
        .then((n) => vivo && setAvisos(n))
        .catch(() => {});
      return () => {
        vivo = false;
      };
    }, [])
  );

  const atualizar = async () => {
    if (!onRefresh) return;
    setAtualizando(true);
    try {
      await onRefresh();
    } finally {
      setAtualizando(false);
    }
  };

  const conteudo = scroll ? (
    <ScrollView
      style={s.content}
      contentContainerStyle={[s.contentInner, fab && { paddingBottom: 110 }]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={colors.purple} colors={[colors.purple]} />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[s.content, s.contentInner]}>{children}</View>
  );

  return (
    <SafeAreaView style={s.container} edges={['left', 'right']}>
      <StatusBar style="light" />

      {/* Cabeçalho roxo */}
      <View style={[s.header, { paddingTop: insets.top + 10 }]}>
        <View style={[s.headerRow, s.limite]}>
          {onBack ? (
            <TouchableOpacity style={s.headerBtn} onPress={onBack} accessibilityLabel="Voltar">
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>
          ) : (
            <View style={s.logoBox}>
              <Image source={LOGO} style={s.logo} resizeMode="contain" />
            </View>
          )}

          <View style={s.headerTitles}>
            <Text style={s.headerTitle} numberOfLines={1}>
              {title}
            </Text>
            {subtitle ? (
              <Text style={s.headerSubtitle} numberOfLines={2}>
                {subtitle}
              </Text>
            ) : null}
          </View>

          {right}

          {/* Avisos de validade (versão 4): o sino mostra quantos lotes
              venceram ou vencem em até 7 dias e abre a tela Validades */}
          {route.name !== 'Validades' ? (
            <TouchableOpacity
              style={s.sino}
              onPress={() => navigation.navigate('Validades')}
              accessibilityLabel={avisos ? `${avisos} avisos de validade` : 'Avisos de validade'}
            >
              <Ionicons name={avisos ? 'notifications' : 'notifications-outline'} size={21} color="#fff" />
              {avisos ? (
                <View style={s.sinoBadge}>
                  <Text style={s.sinoBadgeTxt}>{avisos > 99 ? '99+' : avisos}</Text>
                </View>
              ) : null}
            </TouchableOpacity>
          ) : null}

          <TouchableOpacity
            style={s.avatarBtn}
            onPress={() => setPerfilAberto(true)}
            accessibilityLabel="Abrir menu do perfil"
          >
            <Avatar nome={usuario?.nome} size={40} tom="neutral" />
          </TouchableOpacity>
        </View>
        {headerExtra ? <View style={[s.headerExtra, s.limite]}>{headerExtra}</View> : null}
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {conteudo}
        {fab}
      </KeyboardAvoidingView>

      {/* Barra de abas */}
      <View style={[s.tabBar, { paddingBottom: Math.max(insets.bottom, 8) }]}>
        <View style={s.tabBarInner}>
        {MENU.map((item) => {
          const ativo = ativa === item.rota;
          if (item.destaque) {
            return (
              <TouchableOpacity
                key={item.rota}
                style={s.tab}
                onPress={() => route.name !== item.rota && irPara(navigation, item.rota)}
                accessibilityLabel={item.titulo}
                accessibilityState={{ selected: ativo }}
              >
                <View style={[s.tabDestaque, ativo && s.tabDestaqueAtivo]}>
                  <Ionicons name={item.icone} size={26} color="#fff" />
                </View>
                <Text style={[s.tabText, { color: colors.purple, fontWeight: '800' }]}>{item.titulo}</Text>
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity
              key={item.rota}
              style={s.tab}
              onPress={() => route.name !== item.rota && irPara(navigation, item.rota)}
              accessibilityLabel={item.titulo}
              accessibilityState={{ selected: ativo }}
            >
              <View style={[s.tabIcon, ativo && s.tabIconActive]}>
                <Ionicons
                  name={ativo ? item.icone : `${item.icone}-outline`}
                  size={21}
                  color={ativo ? colors.purple : colors.textMuted}
                />
              </View>
              <Text style={[s.tabText, ativo && s.tabTextActive]}>{item.titulo}</Text>
            </TouchableOpacity>
          );
        })}
        </View>
      </View>

      <MenuPerfil visible={perfilAberto} onClose={() => setPerfilAberto(false)} />
    </SafeAreaView>
  );
}

// ---------------------------------------------------------------------------
// Menu do perfil: Meu Perfil, Ajuda, Configurações, Notificação, Sair
// ---------------------------------------------------------------------------
function MenuPerfil({ visible, onClose }) {
  const s = useThemedStyles(estilos);
  const { colors, tema, setTema, fonte, setFonte } = useTheme();
  const { usuario, sair } = useAuth();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const [notificacao, setNotificacao] = useState('Permitir');

  useEffect(() => {
    AsyncStorage.getItem(NOTIFICATION_KEY)
      .then((v) => v && setNotificacao(v))
      .catch(() => {});
  }, []);

  const alternarNotificacao = () => {
    const novo = notificacao === 'Permitir' ? 'Silenciar' : 'Permitir';
    setNotificacao(novo);
    AsyncStorage.setItem(NOTIFICATION_KEY, novo).catch(() => {});
  };

  const abrir = (rota) => {
    onClose();
    navigation.navigate(rota);
  };

  const handleSair = async () => {
    onClose();
    await sair();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={s.sheetOverlay} onPress={onClose}>
        <Pressable style={[s.sheet, { paddingBottom: insets.bottom + 16 }]} onPress={() => {}}>
          <View style={s.sheetHandle} />

          <View style={s.profileHeader}>
            <Avatar nome={usuario?.nome} size={56} />
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={s.profileName}>{usuario?.nome}</Text>
              <Text style={s.profileEmail}>{usuario?.email}</Text>
              {usuario?.cargo ? (
                <View style={s.cargo}>
                  <Text style={s.cargoText}>{usuario.cargo}</Text>
                </View>
              ) : null}
            </View>
          </View>

          <View style={s.menuGroup}>
            <MenuItem icon="person-outline" texto="Meu Perfil" onPress={() => abrir('Perfil')} />
            <MenuItem icon="help-buoy-outline" texto="Central de Ajuda" onPress={() => abrir('Ajuda')} />
          </View>

          <Text style={s.menuGroupTitle}>Configurações</Text>
          <View style={s.menuGroup}>
            <MenuSwitch
              icon={tema === 'dark' ? 'moon' : 'sunny-outline'}
              texto="Tema escuro"
              ativo={tema === 'dark'}
              onPress={() => setTema(tema === 'dark' ? 'light' : 'dark')}
            />
            <MenuSwitch
              icon="text-outline"
              texto="Fonte grande"
              ativo={fonte === 'large'}
              onPress={() => setFonte(fonte === 'large' ? 'normal' : 'large')}
            />
            <MenuSwitch
              icon={notificacao === 'Permitir' ? 'notifications-outline' : 'notifications-off-outline'}
              texto="Notificações"
              ativo={notificacao === 'Permitir'}
              onPress={alternarNotificacao}
            />
            <MenuItem icon="language-outline" texto="Idioma" valor="PT-BR" semSeta />
          </View>

          <TouchableOpacity style={s.logout} onPress={handleSair}>
            <Ionicons name="log-out-outline" size={20} color={colors.danger} />
            <Text style={s.logoutText}>Sair da conta</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function MenuItem({ icon, texto, valor, onPress, semSeta }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <TouchableOpacity style={s.menuItem} onPress={onPress} disabled={!onPress}>
      <View style={s.menuIcon}>
        <Ionicons name={icon} size={19} color={colors.purple} />
      </View>
      <Text style={s.menuItemText}>{texto}</Text>
      {valor ? <Text style={s.menuItemValue}>{valor}</Text> : null}
      {!semSeta ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null}
    </TouchableOpacity>
  );
}

function MenuSwitch({ icon, texto, ativo, onPress }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <TouchableOpacity style={s.menuItem} onPress={onPress} accessibilityRole="switch" accessibilityState={{ checked: ativo }}>
      <View style={s.menuIcon}>
        <Ionicons name={icon} size={19} color={colors.purple} />
      </View>
      <Text style={s.menuItemText}>{texto}</Text>
      <View style={[s.switch, ativo && s.switchOn]}>
        <View style={[s.knob, ativo && s.knobOn]} />
      </View>
    </TouchableOpacity>
  );
}

const estilos = ({ colors: c, fs }) => ({
  container: { flex: 1, backgroundColor: c.background },

  header: {
    backgroundColor: c.header,
    paddingHorizontal: 16,
    paddingBottom: 18,
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    shadowColor: c.purple,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
    zIndex: 2,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center' },
  headerBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBox: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logo: { width: 38, height: 22 },
  headerTitles: { flex: 1, marginHorizontal: 12 },
  headerTitle: { color: c.headerText, fontSize: fs(20), fontWeight: '800' },
  headerSubtitle: { color: 'rgba(255,255,255,0.78)', fontSize: fs(13), marginTop: 2 },
  sino: { width: 42, height: 42, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  sinoBadge: { position: 'absolute', top: -4, right: -4, minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: c.purple },
  sinoBadgeTxt: { color: '#fff', fontSize: 10.5, fontWeight: '800' },
  avatarBtn: { marginLeft: 8, borderRadius: 22, borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)' },
  headerExtra: { marginTop: 14 },

  content: { flex: 1 },
  contentInner: { padding: 16, paddingBottom: 30, width: '100%', maxWidth: LARGURA_MAXIMA, alignSelf: 'center' },
  limite: { width: '100%', maxWidth: LARGURA_MAXIMA - 32, alignSelf: 'center' },
  tabBarInner: { flexDirection: 'row', width: '100%', maxWidth: 640, alignSelf: 'center' },
  tabDestaque: {
    width: 56,
    height: 56,
    borderRadius: 20,
    marginTop: -26,
    backgroundColor: c.purple,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: c.tabBar,
    shadowColor: c.purple,
    shadowOpacity: 0.45,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
  tabDestaqueAtivo: { backgroundColor: c.purpleDark },

  tabBar: {
    backgroundColor: c.tabBar,
    borderTopWidth: 1,
    borderTopColor: c.borderLight,
    paddingTop: 8,
    shadowColor: c.shadow,
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: -4 },
    elevation: 12,
  },
  tab: { flex: 1, alignItems: 'center' },
  tabIcon: { width: 52, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tabIconActive: { backgroundColor: c.purpleLight },
  tabText: { fontSize: fs(11), color: c.textMuted, marginTop: 3, fontWeight: '600' },
  tabTextActive: { color: c.purple, fontWeight: '800' },

  sheetOverlay: { flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 18,
  },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, backgroundColor: c.border, alignSelf: 'center', marginTop: 10, marginBottom: 14 },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.purpleSoft,
    borderRadius: 20,
    padding: 14,
    marginBottom: 14,
  },
  profileName: { fontSize: fs(18), fontWeight: '800', color: c.text, textTransform: 'capitalize' },
  profileEmail: { fontSize: fs(13), color: c.textMuted, marginTop: 1 },
  cargo: { alignSelf: 'flex-start', backgroundColor: c.purple, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, marginTop: 6 },
  cargoText: { color: '#fff', fontSize: fs(11), fontWeight: '700' },
  menuGroupTitle: { fontSize: fs(12), fontWeight: '800', color: c.textMuted, textTransform: 'uppercase', letterSpacing: 0.6, marginTop: 4, marginBottom: 6, marginLeft: 4 },
  menuGroup: { backgroundColor: c.field, borderRadius: 18, paddingHorizontal: 10, marginBottom: 12 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 11 },
  menuIcon: { width: 34, height: 34, borderRadius: 10, backgroundColor: c.purpleLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  menuItemText: { flex: 1, fontSize: fs(15), color: c.text, fontWeight: '600' },
  menuItemValue: { fontSize: fs(13), color: c.textMuted, marginRight: 6, fontWeight: '700' },
  switch: { width: 44, height: 26, borderRadius: 13, backgroundColor: c.border, padding: 3 },
  switchOn: { backgroundColor: c.purple },
  knob: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#fff' },
  knobOn: { transform: [{ translateX: 18 }] },
  logout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.dangerLight,
    borderRadius: 16,
    paddingVertical: 14,
    marginTop: 4,
  },
  logoutText: { color: c.danger, fontWeight: '800', fontSize: fs(15), marginLeft: 8 },
});
