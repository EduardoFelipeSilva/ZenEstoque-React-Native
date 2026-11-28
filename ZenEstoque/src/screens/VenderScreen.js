// Vender (caixa / PDV): escolhe os produtos, monta o carrinho e fecha a
// venda com desconto, forma de pagamento e troco. Gera um pedido com recibo.
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, Pressable, useWindowDimensions } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppLayout from '../components/AppLayout';
import Recibo from '../components/Recibo';
import {
  SearchBox,
  EmptyState,
  Card,
  Chips,
  Stepper,
  Input,
  FormGroup,
  LinhaValor,
  AlertBanner,
  useAlerta,
  Botao,
  useLayout,
  LARGURA_MAXIMA,
} from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import PedidoDao, { LIMITE_DESCONTO } from '../dao/PedidoDao';
import FormaPagamentoDao from '../dao/FormaPagamentoDao';
import { ehAdmin } from '../dao/UsuarioDao';
import { formatarMoeda, paraNumero } from '../utils/formatar';
import { dividirPorLotes } from '../utils/validade';

const ICONE_FORMA = (nome) =>
  /dinheiro/i.test(nome) ? 'cash-outline' : /pix/i.test(nome) ? 'flash-outline' : /cr[eé]dito|d[eé]bito|cart/i.test(nome) ? 'card-outline' : 'wallet-outline';

export default function VenderScreen() {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const { usuario } = useAuth();
  const { largura } = useLayout();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const admin = ehAdmin(usuario);

  const [produtos, setProdutos] = useState([]);
  const [formas, setFormas] = useState([]);
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('todas');
  const [carrinho, setCarrinho] = useState({}); // id_produto -> quantidade
  const [aberto, setAberto] = useState(false);
  const [desconto, setDesconto] = useState('');
  const [idForma, setIdForma] = useState(null);
  const [recebido, setRecebido] = useState('');
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);
  const [recibo, setRecibo] = useState(null);
  const [alerta, mostrarAlerta] = useAlerta();

  const carregar = useCallback(async () => {
    const [lista, fp] = await Promise.all([PedidoDao.vitrine(), FormaPagamentoDao.selectAll()]);
    // Com estoque primeiro (em ordem alfabética); sem estoque no fim
    setProdutos(lista.sort((a, b) => (b.estoque_total > 0) - (a.estoque_total > 0) || a.nome.localeCompare(b.nome, 'pt-BR')));
    setFormas(fp);
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const categorias = useMemo(() => {
    const nomes = [...new Set(produtos.map((p) => p.categoria).filter(Boolean))].sort();
    return [{ value: 'todas', label: 'Todas' }, ...nomes.map((n) => ({ value: n, label: n }))];
  }, [produtos]);

  const filtrados = useMemo(() => {
    const b = busca.trim().toLowerCase();
    return produtos.filter(
      (p) =>
        (categoria === 'todas' || p.categoria === categoria) &&
        (!b || p.nome.toLowerCase().includes(b) || String(p.codigo_barras || '').includes(b) || p.marca.toLowerCase().includes(b))
    );
  }, [produtos, busca, categoria]);

  const porId = useMemo(() => Object.fromEntries(produtos.map((p) => [p.id_produto, p])), [produtos]);
  const itens = Object.entries(carrinho)
    .filter(([id]) => porId[id])
    .map(([id, qtd]) => ({ produto: porId[id], quantidade: qtd, ...dividirPorLotes(porId[id].lotes, qtd) }));
  const qtdItens = itens.reduce((s2, i) => s2 + i.quantidade, 0);
  const subtotal = Math.round(itens.reduce((s2, i) => s2 + i.valor, 0) * 100) / 100;
  const economia = itens.reduce((s2, i) => s2 + i.quantidade * i.produto.preco - i.valor, 0);
  const desc = Math.min(paraNumero(desconto) || 0, subtotal);
  const total = Math.max(0, subtotal - desc);
  const forma = formas.find((f) => f.id_forma_pagamento === idForma);
  const emDinheiro = forma && /dinheiro/i.test(forma.nome);
  const valorRecebido = paraNumero(recebido);
  const troco = emDinheiro && valorRecebido != null ? valorRecebido - total : 0;

  const valorItem = (p, q) => dividirPorLotes(p.lotes, q).valor;

  const adicionar = (p, delta = 1) => {
    setErro('');
    setCarrinho((c) => {
      const atual = c[p.id_produto] || 0;
      const novo = Math.max(0, Math.min(p.estoque_total, atual + delta));
      if (atual + delta > p.estoque_total) mostrarAlerta(`Só há ${p.estoque_total} unid. de ${p.nome} em estoque.`, 'danger');
      const copia = { ...c };
      if (novo === 0) delete copia[p.id_produto];
      else copia[p.id_produto] = novo;
      return copia;
    });
  };

  const definirQtd = (p, v) => {
    const n = Math.min(parseInt(v, 10) || 0, p.estoque_total);
    setCarrinho((c) => {
      const copia = { ...c };
      if (n <= 0) delete copia[p.id_produto];
      else copia[p.id_produto] = n;
      return copia;
    });
  };

  // Código de barras digitado/lido + Enter adiciona direto ao carrinho
  const buscarCodigo = () => {
    const achado = produtos.find((p) => p.codigo_barras && p.codigo_barras === busca.trim());
    if (achado) {
      adicionar(achado);
      setBusca('');
    }
  };

  const limpar = () => {
    setCarrinho({});
    setDesconto('');
    setIdForma(null);
    setRecebido('');
    setErro('');
  };

  const finalizar = async () => {
    setErro('');
    setSalvando(true);
    try {
      const pedido = await PedidoDao.finalizar({
        itens: itens.map((i) => ({ id_produto: i.produto.id_produto, quantidade: i.quantidade })),
        desconto: desc,
        idFormaPagamento: idForma,
        valorRecebido: emDinheiro ? valorRecebido ?? total : null,
        usuario,
      });
      setAberto(false);
      limpar();
      setRecibo(await PedidoDao.selectById(pedido.id_pedido));
      carregar();
    } catch (e) {
      setErro(e.message || 'Não foi possível finalizar a venda.');
    } finally {
      setSalvando(false);
    }
  };

  // Colunas da grade de produtos conforme a largura
  const colunas = largura >= 1050 ? 5 : largura >= 800 ? 4 : largura >= 560 ? 3 : 2;
  const limiteDesc = admin ? LIMITE_DESCONTO.admin : LIMITE_DESCONTO.operador;

  return (
    <AppLayout
      title="Vender"
      subtitle={qtdItens ? `${qtdItens} item(ns) no carrinho` : 'Toque nos produtos para adicionar'}
      headerExtra={<SearchBox value={busca} onChangeText={setBusca} onSubmit={buscarCodigo} placeholder="Buscar produto ou código de barras" />}
      fab={
        qtdItens ? (
          <View style={s.barraWrap} pointerEvents="box-none">
            <TouchableOpacity style={s.barra} onPress={() => setAberto(true)} activeOpacity={0.9} accessibilityLabel="Abrir carrinho">
              <View style={s.barraIcone}>
                <Ionicons name="cart" size={22} color={colors.purple} />
                <View style={s.barraQtd}>
                  <Text style={s.barraQtdTxt}>{qtdItens}</Text>
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.barraLabel}>Total</Text>
                <Text style={s.barraTotal}>{formatarMoeda(subtotal)}</Text>
              </View>
              <Text style={s.barraBtn}>Finalizar</Text>
              <Ionicons name="chevron-forward" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : null
      }
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingBottom: 12 }}>
        {categorias.map((c) => {
          const ativo = categoria === c.value;
          return (
            <TouchableOpacity key={c.value} style={[s.cat, ativo && s.catAtiva]} onPress={() => setCategoria(c.value)}>
              <Text style={[s.catTxt, ativo && { color: '#fff' }]}>{c.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <AlertBanner alerta={alerta} />

      {filtrados.length === 0 ? (
        <Card>
          <EmptyState icon="search" titulo="Nenhum produto encontrado" texto="Tente outro nome, marca ou código de barras." />
        </Card>
      ) : (
        <View style={s.grade}>
          {filtrados.map((p) => {
            const noCarrinho = carrinho[p.id_produto] || 0;
            const semEstoque = p.estoque_total <= 0;
            return (
              <View key={p.id_produto} style={{ width: `${100 / colunas}%`, padding: 5 }}>
                <TouchableOpacity
                  style={[s.prod, noCarrinho > 0 && s.prodAtivo, semEstoque && { opacity: 0.5 }]}
                  onPress={() => !semEstoque && adicionar(p)}
                  disabled={semEstoque}
                  activeOpacity={0.85}
                  accessibilityLabel={`Adicionar ${p.nome}`}
                >
                  <View style={s.prodTopo}>
                    <View style={s.prodIcone}>
                      <Ionicons name="pricetag" size={18} color={colors.purple} />
                    </View>
                    {p.promocao_pct > 0 && !semEstoque ? (
                      <View style={s.promoTag}>
                        <Text style={s.promoTagTxt}>−{p.promocao_pct}%</Text>
                      </View>
                    ) : null}
                    {noCarrinho > 0 ? (
                      <View style={s.prodQtd}>
                        <Text style={s.prodQtdTxt}>{noCarrinho}</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={s.prodNome} numberOfLines={2}>
                    {p.nome}
                  </Text>
                  {p.preco_promocional != null && !semEstoque ? (
                    <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
                      <Text style={[s.prodPreco, { color: colors.success }]}>{formatarMoeda(p.preco_promocional)}</Text>
                      <Text style={s.prodDe}>{formatarMoeda(p.preco)}</Text>
                    </View>
                  ) : (
                    <Text style={s.prodPreco}>{formatarMoeda(p.preco)}</Text>
                  )}
                  <Text style={[s.prodEstoque, semEstoque && { color: colors.danger }, p.estoque_total < p.estoque_minimo && !semEstoque && { color: colors.warning }]}>
                    {semEstoque
                      ? p.vencidos ? 'Só lotes vencidos' : 'Sem estoque'
                      : p.qtd_promocao ? `${p.estoque_total} em estoque · ${p.qtd_promocao} na promoção` : `${p.estoque_total} em estoque`}
                  </Text>
                </TouchableOpacity>
              </View>
            );
          })}
        </View>
      )}
      {qtdItens ? <View style={{ height: 70 }} /> : null}

      {/* Carrinho / pagamento */}
      <Modal visible={aberto} transparent animationType="slide" onRequestClose={() => setAberto(false)}>
        <Pressable style={s.overlay} onPress={() => setAberto(false)}>
          <Pressable style={[s.sheet, { paddingBottom: insets.bottom + 14, maxHeight: height * 0.92 }]} onPress={() => {}}>
            <View style={s.alca} />
            <View style={s.sheetTopo}>
              <Text style={s.sheetTitulo}>Carrinho</Text>
              <TouchableOpacity onPress={limpar} accessibilityLabel="Esvaziar carrinho">
                <Text style={s.limpar}>Esvaziar</Text>
              </TouchableOpacity>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 8 }}>
              {itens.map(({ produto: p, quantidade }) => (
                <View key={p.id_produto} style={s.linhaItem}>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <Text style={s.itemNome} numberOfLines={1}>
                      {p.nome}
                    </Text>
                    <Text style={s.itemSub}>
                      {formatarMoeda(p.preco)} · {formatarMoeda(valorItem(p, quantidade))}
                    </Text>
                    {valorItem(p, quantidade) < p.preco * quantidade - 0.001 ? (
                      <Text style={s.itemPromo}>Promoção de validade: economia de {formatarMoeda(p.preco * quantidade - valorItem(p, quantidade))}</Text>
                    ) : null}
                  </View>
                  <View style={{ width: 140 }}>
                    <Stepper value={String(quantidade)} onChange={(v) => definirQtd(p, v)} min={0} />
                  </View>
                </View>
              ))}

              <FormGroup label="Forma de pagamento">
                <Chips
                  options={formas.map((f) => ({ value: f.id_forma_pagamento, label: f.nome, icon: ICONE_FORMA(f.nome) }))}
                  value={idForma}
                  onChange={(v) => {
                    setIdForma(v);
                    setErro('');
                  }}
                />
              </FormGroup>

              <FormGroup label="Desconto" hint={`Até ${Math.round(limiteDesc * 100)}% ${admin ? '(administrador)' : 'para operador'}.`}>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <Input prefixo="R$" value={desconto} onChangeText={(v) => setDesconto(v.replace(/[^0-9.,]/g, ''))} placeholder="0,00" keyboardType="decimal-pad" style={{ flex: 1 }} />
                  {[5, 10].map((pct) => (
                    <TouchableOpacity key={pct} style={s.pct} onPress={() => setDesconto(((subtotal * pct) / 100).toFixed(2).replace('.', ','))}>
                      <Text style={s.pctTxt}>{pct}%</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </FormGroup>

              {emDinheiro ? (
                <FormGroup label="Valor recebido">
                  <Input prefixo="R$" value={recebido} onChangeText={(v) => setRecebido(v.replace(/[^0-9.,]/g, ''))} placeholder={total.toFixed(2).replace('.', ',')} keyboardType="decimal-pad" />
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
                    {['Exato', 20, 50, 100].map((v) => (
                      <TouchableOpacity key={v} style={s.pct} onPress={() => setRecebido(v === 'Exato' ? total.toFixed(2).replace('.', ',') : String(v))}>
                        <Text style={s.pctTxt}>{v === 'Exato' ? 'Exato' : `R$ ${v}`}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </FormGroup>
              ) : null}

              <View style={s.totais}>
                <LinhaValor label="Subtotal" valor={formatarMoeda(subtotal + economia)} />
                {economia > 0.009 ? <LinhaValor label="Promoção de validade" valor={`− ${formatarMoeda(economia)}`} cor={colors.success} /> : null}
                {desc > 0 ? <LinhaValor label="Desconto" valor={`− ${formatarMoeda(desc)}`} cor={colors.danger} /> : null}
                <LinhaValor label="Total" valor={formatarMoeda(total)} forte />
                {emDinheiro && valorRecebido != null ? (
                  <LinhaValor label="Troco" valor={formatarMoeda(Math.max(0, troco))} cor={troco < 0 ? colors.danger : colors.success} />
                ) : null}
              </View>

            </ScrollView>
            {erro ? (
              <View style={s.erro}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={s.erroTxt}>{erro}</Text>
              </View>
            ) : null}
            <Botao title={salvando ? 'Finalizando...' : `Confirmar venda · ${formatarMoeda(total)}`} icon="checkmark-circle-outline" variant="success" block disabled={salvando || !itens.length} onPress={finalizar} />
          </Pressable>
        </Pressable>
      </Modal>

      <Recibo
        pedido={recibo}
        visible={!!recibo}
        onClose={() => setRecibo(null)}
        rodape={<Botao title="Nova venda" icon="add-circle-outline" block style={{ flex: 1 }} onPress={() => setRecibo(null)} />}
      />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  cat: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: c.card, borderWidth: 1, borderColor: c.border },
  catAtiva: { backgroundColor: c.purple, borderColor: c.purple },
  catTxt: { fontSize: fs(13.5), fontWeight: '700', color: c.textSecondary },
  grade: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  prod: { backgroundColor: c.card, borderRadius: 18, padding: 12, borderWidth: 1.5, borderColor: c.borderLight, minHeight: 150 },
  prodAtivo: { borderColor: c.purple, backgroundColor: c.purpleSoft },
  prodTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  prodIcone: { width: 36, height: 36, borderRadius: 12, backgroundColor: c.purpleLight, alignItems: 'center', justifyContent: 'center' },
  prodQtd: { minWidth: 26, height: 26, borderRadius: 13, backgroundColor: c.purple, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  prodQtdTxt: { color: '#fff', fontWeight: '800', fontSize: fs(13) },
  prodNome: { fontSize: fs(14), fontWeight: '700', color: c.text, marginTop: 10, minHeight: fs(36) },
  prodPreco: { fontSize: fs(17), fontWeight: '800', color: c.purple, marginTop: 4 },
  prodEstoque: { fontSize: fs(11.5), color: c.textMuted, marginTop: 2, fontWeight: '600' },

  barraWrap: { position: 'absolute', left: 0, right: 0, bottom: 12, paddingHorizontal: 14, alignItems: 'center' },
  barra: {
    width: '100%',
    maxWidth: LARGURA_MAXIMA - 32,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.purple,
    borderRadius: 20,
    padding: 10,
    paddingRight: 16,
    gap: 10,
    shadowColor: c.purple,
    shadowOpacity: 0.4,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  barraIcone: { width: 46, height: 46, borderRadius: 14, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  barraQtd: { position: 'absolute', top: -6, right: -6, minWidth: 22, height: 22, borderRadius: 11, backgroundColor: c.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 5 },
  barraQtdTxt: { color: '#fff', fontSize: fs(11.5), fontWeight: '800' },
  barraLabel: { color: 'rgba(255,255,255,0.75)', fontSize: fs(12), fontWeight: '600' },
  barraTotal: { color: '#fff', fontSize: fs(19), fontWeight: '800' },
  barraBtn: { color: '#fff', fontSize: fs(15), fontWeight: '800' },

  overlay: { flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' },
  sheet: { backgroundColor: c.card, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 18, paddingTop: 10, width: '100%', maxWidth: 640, alignSelf: 'center' },
  alca: { width: 44, height: 5, borderRadius: 3, backgroundColor: c.border, alignSelf: 'center', marginBottom: 10 },
  sheetTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sheetTitulo: { fontSize: fs(20), fontWeight: '800', color: c.text },
  limpar: { fontSize: fs(14), fontWeight: '700', color: c.danger },
  linhaItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: c.borderLight, marginBottom: 4 },
  itemNome: { fontSize: fs(14.5), fontWeight: '700', color: c.text },
  itemSub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  pct: { paddingHorizontal: 14, justifyContent: 'center', borderRadius: 12, backgroundColor: c.purpleLight, minHeight: 44 },
  pctTxt: { fontSize: fs(13.5), fontWeight: '800', color: c.purple },
  totais: { backgroundColor: c.field, borderRadius: 16, padding: 14, marginTop: 4, marginBottom: 10 },
  itemPromo: { fontSize: fs(12), color: c.success, fontWeight: '700', marginTop: 2 },
  promoTag: { backgroundColor: c.success, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginLeft: 'auto', marginRight: 6 },
  promoTagTxt: { color: '#fff', fontWeight: '800', fontSize: fs(12) },
  prodDe: { fontSize: fs(12), color: c.textMuted, textDecorationLine: 'line-through' },
  erro: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: c.dangerLight, borderRadius: 12, padding: 12, marginBottom: 10 },
  erroTxt: { flex: 1, fontSize: fs(13.5), color: c.dangerText, fontWeight: '600' },
});
