// "Mais" (antiga gerenciar.php): central com as operações do dia a dia,
// os cadastros auxiliares com a quantidade de registros e a área do
// administrador.
import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { SectionTitle, Badge, useTom, useLayout } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { ENTIDADES } from '../config/entidades';
import * as db from '../database/db';
import { STATUS, ehAdmin } from '../dao/UsuarioDao';
import EstoqueDao from '../dao/EstoqueDao';
import ValidadeDao from '../dao/ValidadeDao';
import { irPara } from '../navigation/rotas';

const DESCRICOES = {
  categoria: 'Agrupe os produtos',
  marca: 'Fabricantes e marcas',
  tipo: 'Tipos de produto',
  periodo: 'Turnos das vendas',
  armazenamento: 'Locais e capacidade',
};

export default function GerenciarScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const tom = useTom();
  const { tablet, colunas } = useLayout();
  const { usuario } = useAuth();
  const admin = ehAdmin(usuario);
  const [c, setC] = useState({});

  const carregar = useCallback(async () => {
    const tabelas = ['produto', 'movimentacao', 'pedido', 'users', ...Object.keys(ENTIDADES)];
    const totais = await Promise.all(tabelas.map((t) => db.selectAll(t)));
    const mapa = Object.fromEntries(tabelas.map((t, i) => [t, totais[i].length]));
    mapa.pendentes = totais[3].filter((u) => Number(u.id_status) === STATUS.PENDENTE).length;
    mapa.pedidosHoje = totais[2].filter(
      (p) => p.status !== 'cancelado' && new Date(p.data_pedido).toDateString() === new Date().toDateString()
    ).length;
    const linhas = await EstoqueDao.selectTodos();
    mapa.avisos = await ValidadeDao.contarAvisos();
    mapa.baixo = new Set(linhas.filter((e) => e.baixo).map((e) => e.id_produto)).size;
    setC(mapa);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const operacoes = [
    { chave: 'Vendas', titulo: 'Vendas', sub: `${c.pedidosHoje ?? '—'} pedido(s) hoje`, icone: 'receipt', tom: 'success' },
    { chave: 'Relatorios', titulo: 'Relatórios', sub: 'Faturamento e lucro', icone: 'bar-chart', tom: 'purple' },
    {
      chave: 'Reposicao',
      titulo: 'Reposição',
      sub: c.baixo ? `${c.baixo} produto(s) para comprar` : 'Lista de compras',
      icone: 'cart',
      tom: 'warning',
      alerta: c.baixo,
    },
    {
      chave: 'Validades',
      titulo: 'Validades',
      sub: c.avisos ? `${c.avisos} aviso(s) de vencimento` : 'Vencimentos e promoções',
      icone: 'hourglass',
      tom: 'danger',
      alerta: c.avisos,
    },
    { chave: 'Movimentacoes', titulo: 'Movimentações', sub: `${c.movimentacao ?? '—'} registro(s)`, icone: 'swap-vertical', tom: 'info' },
  ];

  const cadastros = Object.entries(ENTIDADES).map(([chave, cfg]) => ({
    chave,
    titulo: cfg.lista.titulo,
    sub: cfg.descricao || DESCRICOES[chave],
    icone: cfg.icone,
    tom: cfg.tom,
  }));

  // Celular: 2 por linha; tablet: 3; tela larga: 4
  const largura = colunas >= 3 ? '23.8%' : tablet ? '32%' : '48.5%';

  const tile = (it, onPress, onNovo, num) => {
    const t = tom(it.tom);
    return (
      <TouchableOpacity key={it.chave} style={[s.tile, { width: largura }]} activeOpacity={0.85} onPress={onPress}>
        <View style={s.tileTopo}>
          <View style={[s.tileIcon, { backgroundColor: t.fundo }]}>
            <Ionicons name={it.icone} size={22} color={t.cor} />
          </View>
          {onNovo ? (
            <TouchableOpacity style={s.tileMais} onPress={onNovo} accessibilityLabel={`Novo cadastro em ${it.titulo}`} hitSlop={8}>
              <Ionicons name="add" size={18} color={colors.textSecondary} />
            </TouchableOpacity>
          ) : it.alerta ? (
            <View style={s.ponto} />
          ) : null}
        </View>
        {onNovo ? <Text style={s.tileNum}>{num ?? '—'}</Text> : null}
        <Text style={[s.tileTitulo, !onNovo && { marginTop: 12 }]}>{it.titulo}</Text>
        <Text style={s.tileSub} numberOfLines={1}>
          {it.sub}
        </Text>
      </TouchableOpacity>
    );
  };

  // Mantém a última linha alinhada à esquerda
  const completar = (n) => {
    const porLinha = colunas >= 3 ? 4 : tablet ? 3 : 2;
    const sobra = n % porLinha ? porLinha - (n % porLinha) : 0;
    return Array.from({ length: sobra }, (_, i) => <View key={`vazio${i}`} style={{ width: largura }} />);
  };

  return (
    <AppLayout title="Mais" subtitle="Operações, cadastros e administração" onRefresh={carregar}>
      {/* Destaque: Produtos */}
      <TouchableOpacity style={s.destaque} activeOpacity={0.9} onPress={() => irPara(navigation, 'Produtos')}>
        <View style={s.destaqueIcon}>
          <Ionicons name="pricetags" size={28} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.destaqueTitulo}>Produtos</Text>
          <Text style={s.destaqueSub}>{c.produto ?? '—'} produto(s) no catálogo</Text>
        </View>
        <TouchableOpacity style={s.destaqueBtn} onPress={() => navigation.navigate('ProdutoForm')} accessibilityLabel="Novo produto">
          <Ionicons name="add" size={22} color={colors.purple} />
        </TouchableOpacity>
      </TouchableOpacity>

      <SectionTitle title="Operações" />
      <View style={s.grid}>
        {operacoes.map((it) => tile(it, () => navigation.navigate(it.chave)))}
        {completar(operacoes.length)}
      </View>

      <SectionTitle title="Cadastros auxiliares" />
      <View style={s.grid}>
        {cadastros.map((it) =>
          tile(
            it,
            () => navigation.navigate('Cadastros', { entidade: it.chave }),
            () => navigation.navigate('CadastroForm', { entidade: it.chave }),
            c[it.chave]
          )
        )}
        {completar(cadastros.length)}
      </View>

      <SectionTitle title="Conta" />
      {admin ? (
        <Linha
          s={s}
          colors={colors}
          icone="people"
          cor={colors.purple}
          fundo={colors.purpleLight}
          titulo="Usuários e acessos"
          sub={`${c.users ?? '—'} usuário(s) cadastrados`}
          extra={c.pendentes ? <Badge text={`${c.pendentes} pendente(s)`} tom="warning" /> : null}
          onPress={() => navigation.navigate('Usuarios')}
        />
      ) : null}
      <Linha
        s={s}
        colors={colors}
        icone="person-circle"
        cor={colors.info}
        fundo={colors.infoLight}
        titulo="Meu perfil"
        sub={admin ? 'Administrador' : 'Operador'}
        onPress={() => navigation.navigate('Perfil')}
      />
      <Linha
        s={s}
        colors={colors}
        icone="help-buoy"
        cor={colors.textSecondary}
        fundo={colors.backgroundAlt}
        titulo="Ajuda e suporte"
        sub="Perguntas frequentes e contato"
        onPress={() => navigation.navigate('Ajuda')}
      />
    </AppLayout>
  );
}

function Linha({ s, colors, icone, cor, fundo, titulo, sub, extra, onPress }) {
  return (
    <TouchableOpacity style={s.linhaAtalho} activeOpacity={0.85} onPress={onPress} accessibilityLabel={titulo}>
      <View style={[s.tileIcon, { backgroundColor: fundo }]}>
        <Ionicons name={icone} size={22} color={cor} />
      </View>
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={s.tileTitulo}>{titulo}</Text>
        <Text style={s.tileSub}>{sub}</Text>
      </View>
      {extra}
      <Ionicons name="chevron-forward" size={20} color={colors.textMuted} style={{ marginLeft: 8 }} />
    </TouchableOpacity>
  );
}

const estilos = ({ colors: c, fs }) => ({
  destaque: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.purpleDark,
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    shadowColor: c.purple,
    shadowOpacity: 0.3,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
  destaqueIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  destaqueTitulo: { color: '#fff', fontSize: fs(19), fontWeight: '800' },
  destaqueSub: { color: 'rgba(255,255,255,0.8)', fontSize: fs(13), marginTop: 2 },
  destaqueBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  linhaAtalho: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: c.borderLight,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  tile: {
    backgroundColor: c.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: c.borderLight,
  },
  tileTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tileIcon: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  tileMais: { width: 30, height: 30, borderRadius: 10, backgroundColor: c.backgroundAlt, alignItems: 'center', justifyContent: 'center' },
  ponto: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.danger },
  tileNum: { fontSize: fs(26), fontWeight: '800', color: c.text, marginTop: 12 },
  tileTitulo: { fontSize: fs(15), fontWeight: '800', color: c.text },
  tileSub: { fontSize: fs(12), color: c.textMuted, marginTop: 2 },
});
