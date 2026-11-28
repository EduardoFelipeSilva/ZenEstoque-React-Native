// Início: resumo do estoque, atalhos e alertas.
// (No PHP era a index.php com os botões Cadastro, Consultar e Remover —
// eles continuam aqui, entre as ações rápidas.)
import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, SectionTitle, StatCard, Badge, ProgressBar, EmptyState, useTom, useLayout, Grade } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import DashboardDao from '../dao/DashboardDao';
import { formatarMoeda, formatarData } from '../utils/formatar';
import { irPara } from '../navigation/rotas';
import { faixaPorDias, textoDias } from '../utils/validade';

const ACOES = [
  { titulo: 'Vender', sub: 'Caixa / PDV', icone: 'cart', tom: 'success', rota: 'Vender' },
  { titulo: 'Cadastro', sub: 'Novo produto', icone: 'add-circle', tom: 'purple', rota: 'ProdutoForm', pilha: true },
  { titulo: 'Entrada', sub: 'Receber mercadoria', icone: 'download', tom: 'info', rota: 'CadastroEstoque', pilha: true },
  { titulo: 'Validades', sub: 'Vencimentos', icone: 'hourglass', tom: 'danger', rota: 'Validades', pilha: true },
  { titulo: 'Relatórios', sub: 'Lucro e gráficos', icone: 'bar-chart', tom: 'purple', rota: 'Relatorios', pilha: true },
  { titulo: 'Reposição', sub: 'O que comprar', icone: 'reload-circle', tom: 'warning', rota: 'Reposicao', pilha: true },
];

const saudacao = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
};

const dataPorExtenso = () =>
  new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

export default function HomeScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const tom = useTom();
  const { usuario } = useAuth();
  const { tablet } = useLayout();
  const [r, setR] = useState(null);

  const carregar = useCallback(async () => {
    setR(await DashboardDao.resumo());
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const nome = (usuario?.nome || 'Usuário').split(' ')[0];

  return (
    <AppLayout
      title={`${saudacao()}, ${nome.charAt(0).toUpperCase()}${nome.slice(1)}!`}
      subtitle={dataPorExtenso()}
      onRefresh={carregar}
    >
      {/* Destaque: valor do estoque */}
      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <Text style={s.heroLabel}>Valor do estoque (custo)</Text>
          <Text style={s.heroValue}>{r ? formatarMoeda(r.valorEstoque) : '—'}</Text>
          <Text style={s.heroSub}>
            {r ? `${r.itensEstoque} itens guardados em ${r.totalLocais} locais` : 'Carregando...'}
          </Text>
        </View>
        <View style={s.heroIcon}>
          <Ionicons name="cube" size={34} color="#fff" />
        </View>
      </View>

      {/* Indicadores */}
      <View style={s.grid}>
        <StatCard style={[s.gridItem, tablet && s.gridItemTablet]} icon="pricetags" tom="purple" value={r?.totalProdutos ?? '—'} label="Produtos cadastrados" onPress={() => irPara(navigation, 'Produtos')} />
        <StatCard style={[s.gridItem, tablet && s.gridItemTablet]} icon="layers" tom="info" value={r?.itensEstoque ?? '—'} label="Itens em estoque" onPress={() => irPara(navigation, 'Estoque')} />
        <StatCard style={[s.gridItem, tablet && s.gridItemTablet]} icon="cart" tom="success" value={r?.vendasHoje ?? '—'} label="Itens vendidos hoje" onPress={() => irPara(navigation, 'Vendas')} />
        <StatCard style={[s.gridItem, tablet && s.gridItemTablet]} icon="cash" tom="warning" value={r ? formatarMoeda(r.faturamentoHoje) : '—'} label="Faturamento hoje" onPress={() => irPara(navigation, 'Vendas')} />
      </View>

      {/* Ações rápidas */}
      <SectionTitle title="Ações rápidas" />
      <View style={s.acoes}>
        {ACOES.map((a) => {
          const t = tom(a.tom);
          return (
            <TouchableOpacity
              key={a.titulo}
              style={[s.acao, tablet && s.acaoTablet]}
              activeOpacity={0.85}
              onPress={() => irPara(navigation, a.rota, { manterPilha: a.pilha })}
            >
              <View style={[s.acaoIcon, { backgroundColor: t.fundo }]}>
                <Ionicons name={a.icone} size={24} color={t.cor} />
              </View>
              <Text style={s.acaoTitulo}>{a.titulo}</Text>
              <Text style={s.acaoSub} numberOfLines={1}>
                {a.sub}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Estoque baixo */}
      <SectionTitle
        title={`Estoque baixo${r?.totalBaixo ? ` (${r.totalBaixo})` : ''}`}
        action="Ver todos"
        onAction={() => irPara(navigation, 'Estoque', { params: { filtro: 'baixo' } })}
      />
      <Card>
        {r && r.estoqueBaixo.length === 0 ? (
          <EmptyState icon="checkmark-done" titulo="Tudo em ordem" texto="Nenhum item abaixo do estoque mínimo do produto." />
        ) : (
          (r?.estoqueBaixo || []).map((e, i) => (
            <View key={e.id_estoque} style={[s.linha, i > 0 && s.linhaBorda]}>
              <View style={{ flex: 1 }}>
                <Text style={s.linhaTitulo} numberOfLines={1}>
                  {e.produto_nome}
                </Text>
                <Text style={s.linhaSub}>{e.armazenamento_nome}</Text>
                <View style={{ marginTop: 8 }}>
                  <ProgressBar valor={e.quantidade} maximo={e.estoque_minimo || 1} tom={e.quantidade < e.estoque_minimo / 2 ? 'danger' : 'warning'} />
                </View>
              </View>
              <View style={{ marginLeft: 12, alignItems: 'flex-end' }}>
                <Text style={[s.qtd, { color: e.quantidade < e.estoque_minimo / 2 ? colors.danger : colors.warning }]}>{e.quantidade}</Text>
                <Text style={s.linhaSub}>mín. {e.estoque_minimo}</Text>
              </View>
            </View>
          ))
        )}
      </Card>

      {/* Validade (novo na versão 2 do banco) */}
      <SectionTitle
        title={`Vencendo em breve${r?.totalVencendo ? ` (${r.totalVencendo})` : ''}`}
        action="Ver todos"
        onAction={() => navigation.navigate('Validades')}
      />
      <Card>
        {r && r.vencendo.length === 0 ? (
          <EmptyState icon="hourglass-outline" titulo="Nada vencendo" texto="Nenhum lote vence nos próximos 7 dias." />
        ) : (
          (r?.vencendo || []).map((e, i) => {
            const f = faixaPorDias(e.dias_para_vencer);
            const cor = f.tom === 'danger' ? colors.danger : colors.warning;
            const fundo = f.tom === 'danger' ? colors.dangerLight : colors.warningLight;
            return (
              <TouchableOpacity key={e.id_estoque} style={[s.linha, i > 0 && s.linhaBorda]} onPress={() => navigation.navigate('Validades', { faixa: f.chave })}>
                <View style={[s.vendaIcon, { backgroundColor: fundo }]}>
                  <Ionicons name={f.chave === 'vencido' ? 'close-circle' : 'hourglass'} size={18} color={cor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.linhaTitulo} numberOfLines={1}>
                    {e.produto_nome}
                  </Text>
                  <Text style={s.linhaSub}>
                    {formatarData(e.data_validade)} · {e.quantidade} unid. · {e.armazenamento_nome}
                  </Text>
                </View>
                <Badge text={f.chave === 'vencido' ? 'Vencido' : textoDias(e.dias_para_vencer).replace('Vence ', '')} tom={f.tom} />
              </TouchableOpacity>
            );
          })
        )}
      </Card>

      {/* Últimas vendas */}
      <SectionTitle title="Últimas vendas" action="Ver todas" onAction={() => irPara(navigation, 'Vendas')} />
      <Card>
        {r && r.ultimasVendas.length === 0 ? (
          <EmptyState
            icon="receipt-outline"
            titulo="Nenhuma venda ainda"
            texto="As vendas aparecem aqui quando você registra uma saída no estoque."
          />
        ) : (
          (r?.ultimasVendas || []).map((v, i) => (
            <View key={v.id_venda} style={[s.linha, i > 0 && s.linhaBorda]}>
              <View style={[s.vendaIcon, { backgroundColor: colors.successLight }]}>
                <Ionicons name="arrow-up" size={18} color={colors.success} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.linhaTitulo} numberOfLines={1}>
                  {v.produto}
                </Text>
                <Text style={s.linhaSub}>
                  {formatarData(v.data_venda)} · {v.quantidade} unid.
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.valor}>{formatarMoeda(v.valor)}</Text>
                {v.periodo ? <Badge text={v.periodo} tom="neutral" /> : null}
              </View>
            </View>
          ))
        )}
      </Card>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.purpleDark,
    borderRadius: 22,
    padding: 20,
    marginBottom: 14,
    shadowColor: c.purple,
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
  heroLabel: { color: 'rgba(255,255,255,0.75)', fontSize: fs(13), fontWeight: '600' },
  heroValue: { color: '#fff', fontSize: fs(28), fontWeight: '800', marginTop: 4 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: fs(13), marginTop: 4 },
  heroIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 },
  gridItem: { width: '48.5%', marginBottom: 10 },
  gridItemTablet: { width: '24%' },
  acoes: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 },
  acao: {
    width: '31.5%',
    backgroundColor: c.card,
    borderRadius: 18,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: c.borderLight,
  },
  acaoTablet: { width: '15.8%' },
  acaoIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  acaoTitulo: { fontSize: fs(13.5), fontWeight: '800', color: c.text },
  acaoSub: { fontSize: fs(11), color: c.textMuted, marginTop: 2 },
  linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  linhaBorda: { borderTopWidth: 1, borderTopColor: c.borderLight },
  linhaTitulo: { fontSize: fs(15), fontWeight: '700', color: c.text },
  linhaSub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  qtd: { fontSize: fs(22), fontWeight: '800' },
  vendaIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  valor: { fontSize: fs(15), fontWeight: '800', color: c.text, marginBottom: 4 },
});
