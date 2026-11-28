// Produtos (produtos.php): lista em cartões com busca, ordenação,
// detalhes, edição, exclusão, atalho para estoque e menu "Novo".
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Modal, Pressable } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppLayout from '../components/AppLayout';
import {
  Card,
  SearchBox,
  SortBar,
  IconButton,
  Badge,
  EmptyState,
  Pagination,
  AlertBanner,
  useAlerta,
  ModalDialog,
  DeleteModal,
  SuccessToast,
  Botao,
  Fab,
  InfoRow,
  useTom,
} from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import ProdutoDao from '../dao/ProdutoDao';
import { formatarMoeda } from '../utils/formatar';
import { MENU_NOVO_PRODUTOS } from '../config/entidades';

const ORDENAR_POR = [
  { value: 'id_produto', label: 'Recentes' },
  { value: 'nome', label: 'Nome' },
  { value: 'preco', label: 'Preço' },
  { value: 'custo', label: 'Custo' },
  { value: 'lucro', label: 'Lucro' },
  { value: 'categoria', label: 'Categoria' },
  { value: 'tipo', label: 'Tipo' },
  { value: 'marca', label: 'Marca' },
  { value: 'status', label: 'Status' },
  { value: 'estoque_total', label: 'Em estoque' },
  { value: 'fornecedor', label: 'Fornecedor' },
];

const MENSAGENS = {
  excluido: 'Produto excluído com sucesso!',
  update: 'Produto atualizado com sucesso!',
  sucesso: 'Produto cadastrado com sucesso!',
};

const margem = (p) => (p.preco > 0 ? Math.round((p.lucro / p.preco) * 100) : 0);

export default function ProdutosScreen({ navigation, route }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const tom = useTom();
  const insets = useSafeAreaInsets();

  const [busca, setBusca] = useState('');
  const [ordenarPor, setOrdenarPor] = useState('id_produto');
  const [ordem, setOrdem] = useState('DESC');
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState({ itens: [], totalPaginas: 1, pagina: 1, total: 0 });

  const [detalhe, setDetalhe] = useState(null);
  const [excluir, setExcluir] = useState(null);
  const [menuNovo, setMenuNovo] = useState(false);
  const [toast, setToast] = useState(null);
  const [alerta, mostrarAlerta] = useAlerta();
  const esconderToast = useCallback(() => setToast(null), []);

  const carregar = useCallback(async () => {
    try {
      setDados(await ProdutoDao.selectDashboard({ busca, ordenarPor, ordem, pagina }));
    } catch (e) {
      mostrarAlerta('Ocorreu um erro na operação.', 'danger');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busca, ordenarPor, ordem, pagina]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const alertaRota = route.params?.alerta;
  useEffect(() => {
    if (alertaRota && MENSAGENS[alertaRota.chave]) setToast(MENSAGENS[alertaRota.chave]);
  }, [alertaRota]);

  const confirmarExclusao = async () => {
    const alvo = excluir;
    setExcluir(null);
    try {
      await ProdutoDao.delete(alvo.id_produto);
      setToast(MENSAGENS.excluido);
      carregar();
    } catch (e) {
      mostrarAlerta(e.message || 'Ocorreu um erro na operação.', 'danger');
    }
  };

  const abrirNovo = (valor) => {
    setMenuNovo(false);
    if (valor === 'produto') navigation.navigate('ProdutoForm');
    else navigation.navigate('CadastroForm', { entidade: valor });
  };

  return (
    <AppLayout
      title="Produtos"
      subtitle={`${dados.total} produto(s) cadastrado(s)`}
      onRefresh={carregar}
      headerExtra={
        <SearchBox
          value={busca}
          onChangeText={(t) => {
            setBusca(t);
            setPagina(1);
          }}
          placeholder="Buscar por nome, marca, categoria..."
        />
      }
      fab={<Fab icon="add" label="Novo" onPress={() => setMenuNovo(true)} />}
    >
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
          <EmptyState
            icon="pricetags-outline"
            titulo="Nenhum produto encontrado"
            texto="Tente outra busca ou cadastre um novo produto no botão Novo."
          />
        </Card>
      ) : (
        dados.itens.map((p) => {
          const m = margem(p);
          return (
            <Card key={p.id_produto} onPress={() => setDetalhe(p)} style={s.item}>
              <View style={s.itemTop}>
                <View style={s.thumb}>
                  <Ionicons name="pricetag" size={22} color={colors.purple} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.nome} numberOfLines={2}>
                    {p.nome}
                  </Text>
                  <View style={s.badges}>
                    {p.categoria ? <Badge text={p.categoria} tom="purple" /> : null}
                    {p.marca ? <Badge text={p.marca} tom="info" /> : null}
                    {p.tipo ? <Badge text={p.tipo} tom="neutral" /> : null}
                    {p.validade_dias ? <Badge text={`Validade ${p.validade_dias}d`} tom={p.validade_dias <= 7 ? 'warning' : 'neutral'} icon="hourglass-outline" /> : null}
                    <Badge
                      text={`${p.estoque_total} em estoque`}
                      tom={p.estoque_total < p.estoque_minimo ? 'warning' : 'success'}
                      icon={p.estoque_total < p.estoque_minimo ? 'warning-outline' : 'cube-outline'}
                    />
                  </View>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.preco}>{formatarMoeda(p.preco)}</Text>
                  <Text style={s.precoLabel}>preço</Text>
                </View>
              </View>

              <View style={s.valores}>
                <View style={s.valorBox}>
                  <Text style={s.valorLabel}>Custo</Text>
                  <Text style={s.valorNum}>{formatarMoeda(p.custo)}</Text>
                </View>
                <View style={s.valorBox}>
                  <Text style={s.valorLabel}>Lucro</Text>
                  <Text style={[s.valorNum, { color: p.lucro >= 0 ? colors.success : colors.danger }]}>
                    {formatarMoeda(p.lucro)}
                  </Text>
                </View>
                <View style={s.valorBox}>
                  <Text style={s.valorLabel}>Margem</Text>
                  <Text style={[s.valorNum, { color: tom(m >= 30 ? 'success' : m >= 15 ? 'warning' : 'danger').cor }]}>
                    {m}%
                  </Text>
                </View>
              </View>

              <View style={s.acoes}>
                <Botao
                  small
                  variant="soft"
                  icon="cube-outline"
                  title="Estoque"
                  onPress={() => navigation.navigate('CadastroEstoque', { idProduto: p.id_produto })}
                  style={{ flex: 1 }}
                />
                <View style={{ width: 8 }} />
                <IconButton
                  name="create-outline"
                  tom="purple"
                  label="Editar"
                  onPress={() => navigation.navigate('ProdutoForm', { id: p.id_produto })}
                />
                <View style={{ width: 8 }} />
                <IconButton name="trash-outline" tom="danger" label="Excluir" onPress={() => setExcluir(p)} />
              </View>
            </Card>
          );
        })
      )}

      <Pagination pagina={dados.pagina} totalPaginas={dados.totalPaginas} total={dados.total} onChange={setPagina} />

      {/* Menu "Novo" */}
      <Modal visible={menuNovo} transparent animationType="slide" onRequestClose={() => setMenuNovo(false)}>
        <Pressable style={s.sheetOverlay} onPress={() => setMenuNovo(false)}>
          <Pressable style={[s.sheet, { paddingBottom: insets.bottom + 20 }]} onPress={() => {}}>
            <View style={s.sheetHandle} />
            <Text style={s.sheetTitle}>O que você quer cadastrar?</Text>
            <View style={s.novoGrid}>
              {MENU_NOVO_PRODUTOS.map((item) => {
                const t = tom(item.tom);
                return (
                  <TouchableOpacity key={item.value} style={s.novoItem} onPress={() => abrirNovo(item.value)}>
                    <View style={[s.novoIcon, { backgroundColor: t.fundo }]}>
                      <Ionicons name={item.icone} size={24} color={t.cor} />
                    </View>
                    <Text style={s.novoText}>{item.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      {/* Detalhes do Produto */}
      <ModalDialog
        visible={!!detalhe}
        onClose={() => setDetalhe(null)}
        icon="pricetag"
        title={detalhe?.nome || ''}
        subtitle={detalhe ? `Produto #${detalhe.id_produto}` : ''}
        footer={
          detalhe ? (
            <>
              <Botao
                title="Editar"
                icon="create-outline"
                variant="soft"
                style={{ flex: 1 }}
                onPress={() => {
                  const id = detalhe.id_produto;
                  setDetalhe(null);
                  navigation.navigate('ProdutoForm', { id });
                }}
              />
              <Botao
                title="Estoque"
                icon="cube-outline"
                style={{ flex: 1, marginLeft: 10 }}
                onPress={() => {
                  const id = detalhe.id_produto;
                  setDetalhe(null);
                  navigation.navigate('CadastroEstoque', { idProduto: id });
                }}
              />
            </>
          ) : null
        }
      >
        {detalhe ? (
          <View>
            <View style={s.detalheValores}>
              <View style={[s.detalheBox, { backgroundColor: colors.backgroundAlt }]}>
                <Text style={s.valorLabel}>Custo</Text>
                <Text style={s.detalheNum}>{formatarMoeda(detalhe.custo)}</Text>
              </View>
              <View style={[s.detalheBox, { backgroundColor: colors.purpleLight }]}>
                <Text style={s.valorLabel}>Preço</Text>
                <Text style={[s.detalheNum, { color: colors.purple }]}>{formatarMoeda(detalhe.preco)}</Text>
              </View>
              <View style={[s.detalheBox, { backgroundColor: colors.successLight }]}>
                <Text style={s.valorLabel}>Lucro</Text>
                <Text style={[s.detalheNum, { color: colors.success }]}>{formatarMoeda(detalhe.lucro)}</Text>
              </View>
            </View>
            <InfoRow icon="pricetags-outline" label="Categoria" value={detalhe.categoria} />
            <InfoRow icon="git-network-outline" label="Tipo" value={detalhe.tipo} />
            <InfoRow icon="bookmark-outline" label="Marca" value={detalhe.marca} />
            <InfoRow icon="car-outline" label="Fornecedor" value={detalhe.fornecedor} />
            <InfoRow icon="barcode-outline" label="Código de barras" value={detalhe.codigo_barras} />
            <InfoRow icon="cube-outline" label="Em estoque (todos os locais)" value={`${detalhe.estoque_total} unid.`} />
            <InfoRow icon="alert-circle-outline" label="Estoque mínimo" value={`${detalhe.estoque_minimo} unid.`} />
            <InfoRow icon="hourglass-outline" label="Validade padrão" value={detalhe.validade_dias ? `${detalhe.validade_dias} dia(s)` : 'Não perecível'} />
            <InfoRow icon="ellipse-outline" label="Status" value={detalhe.status} />
            <InfoRow icon="trending-up-outline" label="Margem de lucro" value={`${margem(detalhe)}%`} forte />
            <Text style={s.descTitulo}>Descrição</Text>
            <Text style={s.desc}>{detalhe.descricao || 'Sem descrição'}</Text>
          </View>
        ) : null}
      </ModalDialog>

      <DeleteModal
        visible={!!excluir}
        onClose={() => setExcluir(null)}
        onConfirm={confirmarExclusao}
        titulo="Excluir produto"
        pergunta="Deseja realmente excluir este produto?"
        rotulo="Produto"
        nome={excluir?.nome}
        botao="Excluir"
      />

      <SuccessToast texto={toast} onHide={esconderToast} />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  item: { padding: 14 },
  itemTop: { flexDirection: 'row', alignItems: 'flex-start' },
  thumb: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: c.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  nome: { fontSize: fs(16), fontWeight: '800', color: c.text },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  preco: { fontSize: fs(17), fontWeight: '800', color: c.purple, marginLeft: 8 },
  precoLabel: { fontSize: fs(11), color: c.textMuted },
  valores: { flexDirection: 'row', backgroundColor: c.field, borderRadius: 14, marginTop: 12, paddingVertical: 10 },
  valorBox: { flex: 1, alignItems: 'center' },
  valorLabel: { fontSize: fs(11.5), color: c.textMuted, fontWeight: '600' },
  valorNum: { fontSize: fs(14), fontWeight: '800', color: c.text, marginTop: 2 },
  acoes: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },

  sheetOverlay: { flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' },
  sheet: { backgroundColor: c.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 18 },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, backgroundColor: c.border, alignSelf: 'center', marginTop: 10 },
  sheetTitle: { fontSize: fs(18), fontWeight: '800', color: c.text, marginVertical: 16 },
  novoGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  novoItem: {
    width: '31.5%',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 18,
    backgroundColor: c.field,
    marginBottom: 10,
  },
  novoIcon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  novoText: { fontSize: fs(13.5), fontWeight: '700', color: c.text },

  detalheValores: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  detalheBox: { flex: 1, borderRadius: 14, padding: 10, alignItems: 'center' },
  detalheNum: { fontSize: fs(14), fontWeight: '800', color: c.text, marginTop: 2 },
  descTitulo: { fontSize: fs(13), fontWeight: '800', color: c.textMuted, marginTop: 14, textTransform: 'uppercase', letterSpacing: 0.5 },
  desc: { fontSize: fs(15), color: c.text, marginTop: 6, lineHeight: fs(21) },
});
