// Vendas (vendas.php): cada pedido do caixa em um cartão, com resumo
// financeiro, filtro por situação, recibo e cancelamento (administrador).
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import Recibo from '../components/Recibo';
import { Card, SearchBox, SortBar, StatCard, Badge, EmptyState, Pagination, Chips, Grade, AlertBanner, useAlerta, Fab } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import PedidoDao from '../dao/PedidoDao';
import VendaDao from '../dao/VendaDao';
import { ehAdmin } from '../dao/UsuarioDao';
import { formatarData, formatarMoeda, formatarDataHora } from '../utils/formatar';
import { irPara } from '../navigation/rotas';

const ORDENAR_POR = [
  { value: 'id_pedido', label: 'Recentes' },
  { value: 'total', label: 'Valor' },
  { value: 'quantidade_itens', label: 'Itens' },
  { value: 'forma_pagamento', label: 'Pagamento' },
  { value: 'usuario', label: 'Vendedor' },
  { value: 'periodo', label: 'Período' },
];

const SITUACOES = [
  { value: 'todas', label: 'Todas' },
  { value: 'concluido', label: 'Concluídas', icon: 'checkmark-circle-outline' },
  { value: 'cancelado', label: 'Canceladas', icon: 'close-circle-outline' },
];

export default function VendasScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const { usuario } = useAuth();
  const [busca, setBusca] = useState('');
  const [ordenarPor, setOrdenarPor] = useState('id_pedido');
  const [ordem, setOrdem] = useState('DESC');
  const [situacao, setSituacao] = useState('todas');
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState({ itens: [], totalPaginas: 1, pagina: 1, total: 0 });
  const [totais, setTotais] = useState({ vendas: 0, itens: 0, hoje: 0 });
  const [fin, setFin] = useState({ faturamento: 0, lucro: 0, faturamentoHoje: 0, lucroHoje: 0 });
  const [aberto, setAberto] = useState(null);
  const [alerta, mostrarAlerta] = useAlerta();

  const carregar = useCallback(async () => {
    const [lista, itens, hoje, financeiro] = await Promise.all([
      PedidoDao.selectDashboard({ busca, ordenarPor, ordem, pagina, status: situacao === 'todas' ? null : situacao }),
      VendaDao.totalQuantidadeVendida(),
      VendaDao.totalVendidoHoje(),
      VendaDao.financeiro(),
    ]);
    const pedidos = await PedidoDao.selectComJoins();
    setDados(lista);
    setTotais({ vendas: pedidos.filter((p) => p.status !== 'cancelado').length, itens, hoje });
    setFin(financeiro);
  }, [busca, ordenarPor, ordem, pagina, situacao]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  useEffect(() => setPagina(1), [situacao]);

  const cancelar = async (motivo) => {
    try {
      await PedidoDao.cancelar(aberto.id_pedido, usuario, motivo);
      setAberto(await PedidoDao.selectById(aberto.id_pedido));
      mostrarAlerta(`Pedido #${aberto.id_pedido} cancelado e estoque devolvido.`);
      carregar();
    } catch (e) {
      setAberto(null);
      mostrarAlerta(e.message, 'danger');
    }
  };

  const ticket = totais.vendas ? fin.faturamento / totais.vendas : 0;

  return (
    <AppLayout
      title="Vendas"
      subtitle={`${totais.vendas} venda(s) · ticket médio ${formatarMoeda(ticket)}`}
      onBack={() => navigation.goBack()}
      onRefresh={carregar}
      headerExtra={
        <SearchBox
          value={busca}
          onChangeText={(t) => {
            setBusca(t);
            setPagina(1);
          }}
          placeholder="Buscar produto, pagamento, vendedor ou nº"
        />
      }
      fab={<Fab icon="cart" label="Vender" onPress={() => irPara(navigation, 'Vender')} />}
    >
      <View style={s.hero}>
        <View style={{ flex: 1 }}>
          <Text style={s.heroLabel}>Faturamento total</Text>
          <Text style={s.heroValor}>{formatarMoeda(fin.faturamento)}</Text>
          <Text style={s.heroSub}>Hoje: {formatarMoeda(fin.faturamentoHoje)}</Text>
        </View>
        <View style={s.heroDiv} />
        <View style={{ flex: 1 }}>
          <Text style={s.heroLabel}>Lucro total</Text>
          <Text style={s.heroValor}>{formatarMoeda(fin.lucro)}</Text>
          <Text style={s.heroSub}>Hoje: {formatarMoeda(fin.lucroHoje)}</Text>
        </View>
      </View>

      <View style={s.stats}>
        <StatCard style={s.stat} icon="receipt" tom="purple" value={totais.vendas} label="Total de vendas" />
        <StatCard style={s.stat} icon="cube" tom="info" value={totais.itens} label="Itens vendidos" />
        <StatCard style={s.stat} icon="today" tom="success" value={totais.hoje} label="Vendido hoje" />
      </View>

      <Chips options={SITUACOES} value={situacao} onChange={setSituacao} style={{ marginBottom: 12 }} />
      <SortBar
        options={ORDENAR_POR}
        value={ordenarPor}
        onChange={(v) => {
          setOrdenarPor(v);
          setPagina(1);
        }}
        ordem={ordem}
        onToggleOrdem={() => setOrdem((o) => (o === 'DESC' ? 'ASC' : 'DESC'))}
      />
      <View style={{ height: 12 }} />
      <AlertBanner alerta={alerta} />

      {dados.itens.length === 0 ? (
        <Card>
          <EmptyState icon="receipt-outline" titulo="Nenhuma venda encontrada" texto="Use o botão Vender (no meio da barra de baixo) para registrar uma venda." />
        </Card>
      ) : (
        <Grade max={2}>
          {dados.itens.map((p) => {
            const cancelado = p.status === 'cancelado';
            return (
              <Card key={p.id_pedido} style={s.card} onPress={() => setAberto(p)}>
                <View style={s.topo}>
                  <View style={[s.icone, { backgroundColor: cancelado ? colors.dangerLight : colors.successLight }]}>
                    <Ionicons name={cancelado ? 'close-circle' : 'bag-check'} size={22} color={cancelado ? colors.danger : colors.success} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.nome}>Pedido #{p.id_pedido}</Text>
                    <Text style={s.sub} numberOfLines={1}>
                      {p.created_at ? formatarDataHora(p.created_at) : formatarData(p.data_pedido)}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[s.valor, cancelado && s.riscado]}>{formatarMoeda(p.total)}</Text>
                    <Text style={s.sub}>{p.quantidade_itens} item(ns)</Text>
                  </View>
                </View>
                <Text style={s.resumo} numberOfLines={2}>
                  {p.resumo_itens || 'Sem itens'}
                </Text>
                <View style={s.rodape}>
                  {cancelado ? <Badge text="Cancelada" tom="danger" icon="close-circle-outline" /> : null}
                  {p.forma_pagamento ? <Badge text={p.forma_pagamento} tom="success" icon="card-outline" /> : null}
                  {p.periodo ? <Badge text={p.periodo} tom="info" icon="time-outline" /> : null}
                  {p.desconto > 0 ? <Badge text={`−${formatarMoeda(p.desconto)}`} tom="warning" icon="pricetag-outline" /> : null}
                  {p.usuario ? (
                    <View style={s.vendedor}>
                      <Ionicons name="person-outline" size={14} color={colors.textMuted} />
                      <Text style={s.vendedorTxt} numberOfLines={1}>
                        {p.usuario}
                      </Text>
                    </View>
                  ) : null}
                </View>
              </Card>
            );
          })}
        </Grade>
      )}

      <Pagination pagina={dados.pagina} totalPaginas={dados.totalPaginas} total={dados.total} onChange={setPagina} />

      <Recibo pedido={aberto} visible={!!aberto} onClose={() => setAberto(null)} podeCancelar={ehAdmin(usuario)} onCancelar={cancelar} />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  hero: { flexDirection: 'row', backgroundColor: c.purpleDark, borderRadius: 22, padding: 18, marginBottom: 12 },
  heroDiv: { width: 1, backgroundColor: 'rgba(255,255,255,0.2)', marginHorizontal: 14 },
  heroLabel: { color: 'rgba(255,255,255,0.75)', fontSize: fs(12.5), fontWeight: '600' },
  heroValor: { color: '#fff', fontSize: fs(20), fontWeight: '800', marginTop: 4 },
  heroSub: { color: 'rgba(255,255,255,0.8)', fontSize: fs(12), marginTop: 4 },
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  stat: { width: '32%' },
  card: { marginBottom: 12 },
  topo: { flexDirection: 'row', alignItems: 'center' },
  icone: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  nome: { fontSize: fs(16), fontWeight: '800', color: c.text },
  sub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  valor: { fontSize: fs(17), fontWeight: '800', color: c.text },
  riscado: { textDecorationLine: 'line-through', color: c.textMuted },
  resumo: { fontSize: fs(13.5), color: c.textSecondary, marginTop: 10 },
  rodape: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.borderLight, gap: 8 },
  vendedor: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', maxWidth: '40%' },
  vendedorTxt: { fontSize: fs(12.5), color: c.textMuted, textTransform: 'capitalize' },
});
