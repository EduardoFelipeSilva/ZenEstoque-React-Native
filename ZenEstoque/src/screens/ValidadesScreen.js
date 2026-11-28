// Validades (versão 4): central de avisos de vencimento dentro do app.
// Verde: mais de 7 dias · Amarelo: 3 a 7 dias · Vermelho: até 2 dias.
// Lotes perto de vencer entram sozinhos na promoção automática; lotes
// vencidos não podem ser vendidos e têm o botão de baixa como perda.
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, Switch } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, SearchBox, EmptyState, Badge, Botao, Grade, AlertBanner, useAlerta, SectionTitle, useTom, useLayout, DeleteModal } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import ValidadeDao from '../dao/ValidadeDao';
import EstoqueDao from '../dao/EstoqueDao';
import ConfiguracaoDao from '../dao/ConfiguracaoDao';
import { ehAdmin } from '../dao/UsuarioDao';
import { FAIXAS, textoDias } from '../utils/validade';
import { formatarData, formatarMoeda } from '../utils/formatar';
import { voltar, irPara } from '../navigation/rotas';

const ORDEM = ['vencido', 'vermelho', 'amarelo', 'verde'];
const OPCOES_PCT = [0, 10, 15, 20, 25, 30, 40, 50];

export default function ValidadesScreen({ navigation, route }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const tom = useTom();
  const { tablet } = useLayout();
  const { usuario } = useAuth();
  const admin = ehAdmin(usuario);
  const [lotes, setLotes] = useState([]);
  const [cfg, setCfg] = useState(null);
  const [filtro, setFiltro] = useState(route.params?.faixa || null);
  const [busca, setBusca] = useState('');
  const [baixa, setBaixa] = useState(null);
  const [alerta, mostrarAlerta] = useAlerta();

  const carregar = useCallback(async () => {
    const [l, c] = await Promise.all([ValidadeDao.lotes(), ConfiguracaoDao.get()]);
    setLotes(l);
    setCfg(c);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const resumo = useMemo(() => ValidadeDao.resumo(lotes), [lotes]);
  const visiveis = lotes.filter(
    (l) =>
      (!filtro || l.faixa === filtro) &&
      (!busca.trim() || `${l.produto_nome} ${l.armazenamento_nome} ${l.lote}`.toLowerCase().includes(busca.trim().toLowerCase()))
  );

  const confirmarBaixa = async () => {
    try {
      await EstoqueDao.baixarVencido(baixa.id_estoque, { idUser: usuario?.id_user ?? null });
      mostrarAlerta(`${baixa.quantidade} unid. de ${baixa.produto_nome} baixadas como perda (vencido).`);
      setBaixa(null);
      carregar();
    } catch (e) {
      setBaixa(null);
      mostrarAlerta(e.message, 'danger');
    }
  };

  const salvarPromo = async (mudanca) => {
    try {
      const novo = { ...cfg, ...mudanca };
      await ConfiguracaoDao.salvarPromocao(usuario, novo);
      setCfg(novo);
      setLotes(await ValidadeDao.lotes());
    } catch (e) {
      mostrarAlerta(e.message, 'danger');
    }
  };

  const avisos = [];
  if (resumo.lotes.vencido) {
    avisos.push({
      faixa: 'vencido',
      icone: 'close-circle',
      titulo: `${resumo.lotes.vencido} lote(s) vencido(s)`,
      texto: `${resumo.unidades.vencido} unid. bloqueadas para venda · ${formatarMoeda(resumo.custo.vencido)} de custo. Dê baixa como perda.`,
    });
  }
  if (resumo.lotes.vermelho) {
    avisos.push({
      faixa: 'vermelho',
      icone: 'alert-circle',
      titulo: `${resumo.lotes.vermelho} lote(s) vencem em até 2 dias`,
      texto: cfg?.promo_ativa
        ? `Já estão com ${cfg.promo_vermelho}% de desconto no caixa. Coloque na vitrine ou em destaque.`
        : 'Promoção automática desligada. Considere um desconto para vender logo.',
    });
  }
  if (resumo.lotes.amarelo) {
    avisos.push({
      faixa: 'amarelo',
      icone: 'time',
      titulo: `${resumo.lotes.amarelo} lote(s) vencem de 3 a 7 dias`,
      texto: cfg?.promo_ativa ? `Promoção automática de ${cfg.promo_amarelo}% no caixa.` : 'Fique de olho nestes lotes.',
    });
  }

  return (
    <AppLayout
      title="Validades"
      subtitle={`${lotes.length} lote(s) com validade · ${resumo.emPromocao} em promoção`}
      onBack={() => voltar(navigation)}
      onRefresh={carregar}
      headerExtra={<SearchBox value={busca} onChangeText={setBusca} placeholder="Buscar produto, local ou lote" />}
    >
      <AlertBanner alerta={alerta} />

      {/* Avisos (no lugar de notificação pop-up) */}
      <SectionTitle title="Avisos" />
      {avisos.length === 0 ? (
        <Card style={{ marginBottom: 14 }}>
          <EmptyState icon="checkmark-done" titulo="Nenhum aviso" texto="Nenhum lote vencido ou vencendo nos próximos 7 dias." />
        </Card>
      ) : (
        <Grade max={3}>
          {avisos.map((a) => {
            const t = tom(FAIXAS[a.faixa].tom);
            return (
              <TouchableOpacity key={a.faixa} style={[s.aviso, { backgroundColor: t.fundo, borderColor: t.cor }]} activeOpacity={0.85} onPress={() => setFiltro(a.faixa)}>
                <Ionicons name={a.icone} size={24} color={t.cor} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={[s.avisoTitulo, { color: t.cor }]}>{a.titulo}</Text>
                  <Text style={s.avisoTexto}>{a.texto}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </Grade>
      )}

      {/* Faixas de cor (também servem de filtro) */}
      <View style={s.faixas}>
        {ORDEM.map((k) => {
          const f = FAIXAS[k];
          const t = tom(f.tom);
          const ativo = filtro === k;
          const verm = k === 'vencido' && resumo.lotes.vencido > 0;
          return (
            <TouchableOpacity
              key={k}
              style={[s.faixa, { width: tablet ? '24%' : '48.5%', borderColor: ativo ? t.cor : 'transparent' }, verm && { backgroundColor: colors.dangerLight }]}
              onPress={() => setFiltro(ativo ? null : k)}
              activeOpacity={0.85}
              accessibilityLabel={`Filtrar ${f.titulo}`}
            >
              <View style={[s.faixaPonto, { backgroundColor: t.cor }]} />
              <Text style={s.faixaNum}>{resumo.lotes[k]}</Text>
              <Text style={s.faixaTitulo}>{f.titulo}</Text>
              <Text style={s.faixaSub}>{resumo.unidades[k]} unid.</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {filtro ? (
        <TouchableOpacity onPress={() => setFiltro(null)} style={s.limpar}>
          <Ionicons name="close-circle" size={16} color={colors.purple} />
          <Text style={s.limparTxt}>Mostrando: {FAIXAS[filtro].titulo} · ver todos</Text>
        </TouchableOpacity>
      ) : null}

      {/* Lotes */}
      <SectionTitle title="Lotes por vencimento" />
      {visiveis.length === 0 ? (
        <Card>
          <EmptyState icon="hourglass-outline" titulo="Nenhum lote" texto="Nenhum lote nesta faixa. As validades aparecem aqui quando você dá entrada no estoque." />
        </Card>
      ) : (
        <Grade max={2}>
          {visiveis.map((l) => {
            const f = FAIXAS[l.faixa];
            const t = tom(f.tom);
            return (
              <View key={l.id_estoque} style={[s.lote, { borderLeftColor: t.cor }]}>
                <View style={s.loteTopo}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.loteNome} numberOfLines={1}>
                      {l.produto_nome}
                    </Text>
                    <Text style={s.loteSub} numberOfLines={1}>
                      {l.armazenamento_nome}
                      {l.lote ? ` · ${l.lote}` : ''}
                    </Text>
                  </View>
                  <View style={[s.qtd, { backgroundColor: t.fundo }]}>
                    <Text style={[s.qtdNum, { color: t.cor }]}>{l.quantidade}</Text>
                    <Text style={[s.qtdLbl, { color: t.cor }]}>unid.</Text>
                  </View>
                </View>
                <View style={s.badges}>
                  <Badge text={textoDias(l.dias_para_vencer)} tom={f.tom} icon={f.icone} />
                  <Badge text={formatarData(l.data_validade)} tom="neutral" icon="calendar-outline" />
                  {l.promocao_pct ? <Badge text={`−${l.promocao_pct}% · ${formatarMoeda(l.preco_promocional)}`} tom="success" icon="pricetag" /> : null}
                </View>
                {l.faixa === 'vencido' ? (
                  <Botao small variant="danger" icon="trash-outline" title="Dar baixa (perda)" onPress={() => setBaixa(l)} style={{ marginTop: 10 }} />
                ) : l.faixa !== 'verde' ? (
                  <Botao small variant="soft" icon="cart-outline" title="Vender agora" onPress={() => irPara(navigation, 'Vender')} style={{ marginTop: 10 }} />
                ) : null}
              </View>
            );
          })}
        </Grade>
      )}

      {/* Promoção automática */}
      <SectionTitle title="Promoção automática" />
      <Card>
        <View style={s.promoLinha}>
          <View style={[s.promoIcone, { backgroundColor: colors.successLight }]}>
            <Ionicons name="pricetags" size={20} color={colors.success} />
          </View>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Text style={s.promoTitulo}>Desconto por validade no caixa</Text>
            <Text style={s.loteSub}>O preço nunca fica abaixo do custo.</Text>
          </View>
          <Switch
            value={!!cfg?.promo_ativa}
            disabled={!admin}
            onValueChange={(v) => salvarPromo({ promo_ativa: v })}
            trackColor={{ true: colors.success, false: colors.border }}
            thumbColor="#fff"
            accessibilityLabel="Ligar promoção automática"
          />
        </View>
        {cfg?.promo_ativa ? (
          <>
            {[
              ['promo_vermelho', 'Até 2 dias', 'danger'],
              ['promo_amarelo', '3 a 7 dias', 'warning'],
            ].map(([chave, rotulo, t]) => (
              <View key={chave} style={{ marginTop: 14 }}>
                <Text style={s.promoRotulo}>
                  <Text style={{ color: tom(t).cor }}>●</Text> {rotulo}: {cfg[chave]}% de desconto
                </Text>
                {admin ? (
                  <View style={s.pcts}>
                    {OPCOES_PCT.map((v) => (
                      <TouchableOpacity
                        key={v}
                        style={[s.pct, cfg[chave] === v && { backgroundColor: tom(t).cor, borderColor: tom(t).cor }]}
                        onPress={() => salvarPromo({ [chave]: v })}
                        accessibilityLabel={`${rotulo} ${v}%`}
                      >
                        <Text style={[s.pctTxt, cfg[chave] === v && { color: '#fff' }]}>{v}%</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                ) : null}
              </View>
            ))}
          </>
        ) : null}
        {!admin ? <Text style={[s.loteSub, { marginTop: 10 }]}>Só o administrador altera a promoção.</Text> : null}
      </Card>

      <DeleteModal
        visible={!!baixa}
        onClose={() => setBaixa(null)}
        onConfirm={confirmarBaixa}
        titulo="Baixa de vencido"
        pergunta="Zerar este lote e registrar como perda?"
        rotulo="Lote"
        nome={baixa ? `${baixa.produto_nome} · ${baixa.quantidade} unid. · venceu ${formatarData(baixa.data_validade)}` : ''}
        botao="Dar baixa"
      />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  aviso: { flexDirection: 'row', alignItems: 'flex-start', borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 1 },
  avisoTitulo: { fontSize: fs(15), fontWeight: '800' },
  avisoTexto: { fontSize: fs(13), color: c.textSecondary, marginTop: 3, lineHeight: fs(18) },
  faixas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginTop: 6 },
  faixa: { backgroundColor: c.card, borderRadius: 18, padding: 14, marginBottom: 10, borderWidth: 2 },
  faixaPonto: { width: 14, height: 14, borderRadius: 7 },
  faixaNum: { fontSize: fs(24), fontWeight: '800', color: c.text, marginTop: 8 },
  faixaTitulo: { fontSize: fs(14), fontWeight: '700', color: c.text },
  faixaSub: { fontSize: fs(12), color: c.textMuted, marginTop: 2 },
  limpar: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 },
  limparTxt: { color: c.purple, fontWeight: '700', fontSize: fs(13) },
  lote: { backgroundColor: c.card, borderRadius: 18, padding: 14, marginBottom: 12, borderLeftWidth: 6, borderWidth: 1, borderColor: c.borderLight },
  loteTopo: { flexDirection: 'row', alignItems: 'center' },
  loteNome: { fontSize: fs(16), fontWeight: '800', color: c.text },
  loteSub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  qtd: { borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6, alignItems: 'center', marginLeft: 10 },
  qtdNum: { fontSize: fs(18), fontWeight: '800' },
  qtdLbl: { fontSize: fs(10.5), fontWeight: '700' },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 10 },
  promoLinha: { flexDirection: 'row', alignItems: 'center' },
  promoIcone: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  promoTitulo: { fontSize: fs(15), fontWeight: '800', color: c.text },
  promoRotulo: { fontSize: fs(13.5), fontWeight: '700', color: c.text },
  pcts: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  pct: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.backgroundAlt },
  pctTxt: { fontSize: fs(13), fontWeight: '700', color: c.textSecondary },
});
