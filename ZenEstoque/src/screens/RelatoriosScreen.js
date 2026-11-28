// Relatórios: faturamento por dia (gráfico de barras), indicadores,
// mais vendidos, formas de pagamento, categorias e valor parado por local.
import React, { useCallback, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, SectionTitle, StatCard, Chips, EmptyState, ProgressBar, Grade, useLayout, Botao, AlertBanner, useAlerta } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import RelatorioDao, { montarExportacao } from '../dao/RelatorioDao';
import { exportarExcel, exportarPDF } from '../utils/exportar';
import { formatarMoeda } from '../utils/formatar';
import { voltar } from '../navigation/rotas';

const PERIODOS = [
  { value: 7, label: '7 dias' },
  { value: 30, label: '30 dias' },
];

const TIPOS_EXPORT = [
  { value: 'vendas', label: 'Vendas (contador)', icon: 'receipt-outline' },
  { value: 'resumo', label: 'Resumo gerencial', icon: 'stats-chart-outline' },
  { value: 'validades', label: 'Validades', icon: 'hourglass-outline' },
];

const pct = (n) => `${Math.round((n || 0) * 100)}%`;

export default function RelatoriosScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const { tablet } = useLayout();
  const [dias, setDias] = useState(7);
  const [r, setR] = useState(null);
  const [locais, setLocais] = useState([]);
  const [tipoExport, setTipoExport] = useState('vendas');
  const [exportando, setExportando] = useState(false);
  const [alerta, mostrarAlerta] = useAlerta();

  const exportar = async (formato) => {
    setExportando(true);
    try {
      const { titulo, subtitulo, secoes } = await montarExportacao(tipoExport, dias);
      const nome = `zenestoque-${tipoExport}-${new Date().toISOString().slice(0, 10)}`;
      const r2 = formato === 'excel' ? await exportarExcel(nome, titulo, secoes) : await exportarPDF(nome, titulo, subtitulo, secoes);
      mostrarAlerta(
        r2 === 'baixado'
          ? `Planilha ${nome}.csv baixada. Ela abre direto no Excel.`
          : r2 === 'impressao'
          ? 'Na janela de impressão, escolha "Salvar como PDF".'
          : 'Relatório pronto para compartilhar.'
      );
    } catch (e) {
      mostrarAlerta(e.message || 'Não foi possível exportar.', 'danger');
    } finally {
      setExportando(false);
    }
  };

  const carregar = useCallback(async () => {
    const [geral, porLocal] = await Promise.all([RelatorioDao.geral(dias), RelatorioDao.valorPorLocal()]);
    setR(geral);
    setLocais(porLocal);
  }, [dias]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const maxDia = Math.max(1, ...(r?.porDia || []).map((d) => d.total));
  const maxLocal = Math.max(1, ...locais.map((l) => l.valor));

  return (
    <AppLayout title="Relatórios" subtitle={`Resultados dos últimos ${dias} dias`} onBack={() => voltar(navigation)} onRefresh={carregar}>
      <Chips options={PERIODOS} value={dias} onChange={setDias} style={{ marginBottom: 14 }} />
      <AlertBanner alerta={alerta} />

      {/* Exportar (versão 4) */}
      <Card style={{ marginBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 10 }}>
          <Ionicons name="download-outline" size={20} color={colors.purple} />
          <Text style={s.exportTitulo}>Exportar relatório</Text>
        </View>
        <Chips options={TIPOS_EXPORT} value={tipoExport} onChange={setTipoExport} />
        <Text style={s.exportSub}>
          {tipoExport === 'validades' ? 'Posição de hoje de todos os lotes com validade.' : `Últimos ${dias} dias.`}
        </Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Botao title="Excel" icon="grid-outline" variant="success" onPress={() => exportar('excel')} disabled={exportando} style={{ flex: 1 }} />
          <Botao title="PDF" icon="document-text-outline" variant="danger" onPress={() => exportar('pdf')} disabled={exportando} style={{ flex: 1 }} />
        </View>
      </Card>

      <View style={s.grid}>
        <StatCard style={[s.gridItem, tablet && s.gridItem4]} icon="cash" tom="success" value={r ? formatarMoeda(r.faturamento) : '—'} label="Faturamento" />
        <StatCard style={[s.gridItem, tablet && s.gridItem4]} icon="trending-up" tom="purple" value={r ? formatarMoeda(r.lucro) : '—'} label={`Lucro · margem ${pct(r?.margem)}`} />
        <StatCard style={[s.gridItem, tablet && s.gridItem4]} icon="receipt" tom="info" value={r?.pedidos ?? '—'} label={`Vendas · ${r?.itensVendidos ?? 0} itens`} />
        <StatCard style={[s.gridItem, tablet && s.gridItem4]} icon="stats-chart" tom="warning" value={r ? formatarMoeda(r.ticketMedio) : '—'} label="Ticket médio" />
      </View>

      <SectionTitle title="Faturamento por dia" />
      <Card>
        {r && r.faturamento === 0 ? (
          <EmptyState icon="bar-chart-outline" titulo="Sem vendas no período" texto="Assim que houver vendas, o gráfico aparece aqui." />
        ) : (
          <View style={s.grafico}>
            {(r?.porDia || []).map((d) => {
              const altura = Math.max(4, (d.total / maxDia) * 140);
              return (
                <View key={d.iso} style={s.coluna}>
                  {dias <= 7 && d.total > 0 ? <Text style={s.colunaValor}>{formatarMoeda(d.total).replace('R$ ', '')}</Text> : null}
                  <View style={[s.barra, { height: altura, backgroundColor: d.total > 0 ? colors.purple : colors.border }]} />
                  <Text style={s.colunaRotulo}>{d.rotulo}</Text>
                </View>
              );
            })}
          </View>
        )}
        {r && (r.descontos > 0 || r.cancelados > 0) ? (
          <View style={s.notas}>
            {r.descontos > 0 ? <Text style={s.nota}>Descontos dados: {formatarMoeda(r.descontos)}</Text> : null}
            {r.cancelados > 0 ? <Text style={s.nota}>Vendas canceladas: {r.cancelados}</Text> : null}
          </View>
        ) : null}
      </Card>

      <Grade max={2}>
        <View key="top">
          <SectionTitle title="Mais vendidos" />
          <Card>
            {r && r.maisVendidos.length === 0 ? (
              <EmptyState icon="podium-outline" titulo="Nada vendido ainda" />
            ) : (
              (r?.maisVendidos || []).map((p, i) => (
                <View key={p.nome} style={[s.linha, i > 0 && s.borda]}>
                  <View style={[s.posicao, i === 0 && { backgroundColor: colors.warningLight }]}>
                    <Text style={[s.posicaoTxt, i === 0 && { color: colors.warning }]}>{i + 1}º</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={s.nome} numberOfLines={1}>
                      {p.nome}
                    </Text>
                    <Text style={s.sub}>{p.quantidade} unid.</Text>
                  </View>
                  <Text style={s.valor}>{formatarMoeda(p.total)}</Text>
                </View>
              ))
            )}
          </Card>
        </View>

        <View key="formas">
          <SectionTitle title="Formas de pagamento" />
          <Card>
            {r && r.formasPagamento.length === 0 ? (
              <EmptyState icon="card-outline" titulo="Sem pagamentos no período" />
            ) : (
              (r?.formasPagamento || []).map((f) => (
                <View key={f.nome} style={{ marginBottom: 12 }}>
                  <View style={s.linhaTopo}>
                    <Text style={s.nome}>{f.nome}</Text>
                    <Text style={s.sub}>
                      {formatarMoeda(f.total)} · {pct(f.pct)}
                    </Text>
                  </View>
                  <ProgressBar valor={f.pct} maximo={1} tom="success" />
                </View>
              ))
            )}
          </Card>
        </View>

        <View key="cats">
          <SectionTitle title="Vendas por categoria" />
          <Card>
            {r && r.categoriasVendidas.length === 0 ? (
              <EmptyState icon="pricetags-outline" titulo="Sem vendas no período" />
            ) : (
              (r?.categoriasVendidas || []).map((c) => (
                <View key={c.nome} style={{ marginBottom: 12 }}>
                  <View style={s.linhaTopo}>
                    <Text style={s.nome}>{c.nome}</Text>
                    <Text style={s.sub}>
                      {formatarMoeda(c.total)} · {pct(c.pct)}
                    </Text>
                  </View>
                  <ProgressBar valor={c.pct} maximo={1} tom="purple" />
                </View>
              ))
            )}
          </Card>
        </View>

        <View key="locais">
          <SectionTitle title="Dinheiro parado por local (custo)" />
          <Card>
            {locais.slice(0, 6).map((l, i) => (
              <View key={l.nome} style={[s.linha, i > 0 && s.borda]}>
                <Ionicons name="business-outline" size={18} color={colors.textMuted} style={{ marginRight: 10 }} />
                <View style={{ flex: 1 }}>
                  <Text style={s.nome} numberOfLines={1}>
                    {l.nome}
                  </Text>
                  <View style={{ marginTop: 6 }}>
                    <ProgressBar valor={l.valor} maximo={maxLocal} tom="info" />
                  </View>
                </View>
                <Text style={[s.valor, { marginLeft: 12 }]}>{formatarMoeda(l.valor)}</Text>
              </View>
            ))}
          </Card>
        </View>
      </Grade>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  exportTitulo: { fontSize: fs(16), fontWeight: '800', color: c.text, marginLeft: 8 },
  exportSub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 6 },
  gridItem: { width: '48.5%', marginBottom: 10 },
  gridItem4: { width: '24%' },
  grafico: { flexDirection: 'row', alignItems: 'flex-end', height: 190, gap: 4, paddingTop: 10 },
  coluna: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  colunaValor: { fontSize: fs(9.5), color: c.textMuted, marginBottom: 4, fontWeight: '700' },
  barra: { width: '70%', maxWidth: 34, borderTopLeftRadius: 8, borderTopRightRadius: 8, minHeight: 4 },
  colunaRotulo: { fontSize: fs(10.5), color: c.textMuted, marginTop: 6, fontWeight: '600' },
  notas: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.borderLight },
  nota: { fontSize: fs(12.5), color: c.textSecondary },
  linha: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  borda: { borderTopWidth: 1, borderTopColor: c.borderLight },
  linhaTopo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  posicao: { width: 34, height: 34, borderRadius: 11, backgroundColor: c.purpleLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  posicaoTxt: { fontSize: fs(13), fontWeight: '800', color: c.purple },
  nome: { fontSize: fs(14.5), fontWeight: '700', color: c.text },
  sub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  valor: { fontSize: fs(14.5), fontWeight: '800', color: c.text },
});
