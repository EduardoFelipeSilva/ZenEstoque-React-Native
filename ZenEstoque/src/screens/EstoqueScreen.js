// Estoque (estoque.php): cartões com quantidade, ocupação do local,
// entrada (+) e saída (−). Cada saída registra uma venda.
// Versão 2: estoque baixo pelo mínimo do produto, filtro de validade,
// forma de pagamento na saída e atalho para o histórico.
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import {
  Card,
  SearchBox,
  SortBar,
  Badge,
  EmptyState,
  Pagination,
  AlertBanner,
  useAlerta,
  ModalDialog,
  FormGroup,
  Select,
  Stepper,
  Botao,
  ProgressBar,
  Input,
  IconButton,
  Grade,
  Chips,
} from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import EstoqueDao, { MOTIVOS_AJUSTE } from '../dao/EstoqueDao';
import ArmazenamentoDao from '../dao/ArmazenamentoDao';
import PeriodoDao from '../dao/PeriodoDao';
import FormaPagamentoDao from '../dao/FormaPagamentoDao';
import { useAuth } from '../context/AuthContext';
import { formatarMoeda, formatarData, dataBRparaISO, mascaraData } from '../utils/formatar';
import { validadePadrao, faixaPorDias, textoDias } from '../utils/validade';

const ORDENAR_POR = [
  { value: 'id_estoque', label: 'Recentes' },
  { value: 'produto_nome', label: 'Produto' },
  { value: 'armazenamento_nome', label: 'Armazenamento' },
  { value: 'quantidade', label: 'Quantidade' },
  { value: 'data_validade', label: 'Validade' },
  { value: 'id_status', label: 'Status' },
];

const FILTROS = [
  { v: null, t: 'Todos', i: 'apps-outline', chave: 'todos' },
  { v: 'baixo', t: 'Baixo', i: 'warning-outline', chave: 'baixo' },
  { v: 'vencendo', t: 'Validade', i: 'hourglass-outline', chave: 'vencendo' },
];

const SUBTITULO = { baixo: 'abaixo do mínimo', vencendo: 'vencendo em breve' };

// Texto e cor do aviso de validade
const avisoValidade = (dias) => {
  // Mesmas cores da tela Validades: verde > 7 dias, amarelo 3 a 7, vermelho até 2
  const f = faixaPorDias(dias);
  if (!f) return null;
  return { texto: textoDias(dias), tom: f.tom };
};

const MENSAGENS = {
  sucesso: 'Estoque cadastrado com sucesso!',
  update: 'Estoque atualizado com sucesso!',
  entrada: 'Entrada adicionada ao estoque com sucesso!',
  saida: 'Saída registrada e venda lançada com sucesso!',
};

export default function EstoqueScreen({ navigation, route }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const { usuario } = useAuth();

  const [busca, setBusca] = useState('');
  const [ordenarPor, setOrdenarPor] = useState('id_estoque');
  const [ordem, setOrdem] = useState('DESC');
  const [filtro, setFiltro] = useState(route.params?.filtro || null);
  const [contagens, setContagens] = useState({ todos: 0, baixo: 0, vencendo: 0 });
  const [formas, setFormas] = useState([]);
  const [idFormaPagamento, setIdFormaPagamento] = useState(null);
  const [observacao, setObservacao] = useState('');
  const [validadeEntrada, setValidadeEntrada] = useState('');
  const [transferir, setTransferir] = useState(null);
  const [ajustar, setAjustar] = useState(null);
  const [destino, setDestino] = useState(null);
  const [locais, setLocais] = useState([]);
  const [contada, setContada] = useState('0');
  const [motivo, setMotivo] = useState('contagem');
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState({ itens: [], totalPaginas: 1, pagina: 1, total: 0 });
  const [periodos, setPeriodos] = useState([]);

  const [entrada, setEntrada] = useState(null);
  const [saida, setSaida] = useState(null);
  const [quantidade, setQuantidade] = useState('1');
  const [idPeriodo, setIdPeriodo] = useState(null);
  const [alerta, mostrarAlerta] = useAlerta();

  const carregar = useCallback(async () => {
    const [lista, cont] = await Promise.all([
      EstoqueDao.selectDashboard({ busca, ordenarPor, ordem, pagina, filtro }),
      EstoqueDao.contagens(),
    ]);
    setDados(lista);
    setContagens(cont);
  }, [busca, ordenarPor, ordem, pagina, filtro]);

  useFocusEffect(
    useCallback(() => {
      carregar();
      PeriodoDao.selectAll().then((lista) =>
        setPeriodos(lista.map((p) => ({ value: p.id_periodo, label: p.nome })))
      );
      ArmazenamentoDao.selectAll().then((lista) =>
        setLocais(lista.map((l) => ({ value: l.id_armazenamento, label: l.local ? `${l.nome} · ${l.local}` : l.nome })))
      );
      FormaPagamentoDao.selectAll().then((lista) =>
        setFormas(lista.map((f) => ({ value: f.id_forma_pagamento, label: f.nome })))
      );
    }, [carregar])
  );

  const alertaRota = route.params?.alerta;
  useEffect(() => {
    if (alertaRota && MENSAGENS[alertaRota.chave]) mostrarAlerta(MENSAGENS[alertaRota.chave]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alertaRota]);

  const fecharModais = () => {
    setEntrada(null);
    setSaida(null);
    setQuantidade('1');
    setIdPeriodo(null);
    setIdFormaPagamento(null);
    setObservacao('');
    setValidadeEntrada('');
    setTransferir(null);
    setAjustar(null);
    setDestino(null);
    setMotivo('contagem');
  };

  const confirmarTransferencia = async () => {
    try {
      await EstoqueDao.transferir(transferir.id_estoque, destino, quantidade, { idUser });
      fecharModais();
      mostrarAlerta('Transferência registrada com sucesso!');
      carregar();
    } catch (e) {
      mostrarAlerta(e.message, 'danger');
      fecharModais();
    }
  };

  const confirmarAjuste = async () => {
    try {
      await EstoqueDao.ajustar(ajustar.id_estoque, contada, motivo, { idUser });
      fecharModais();
      mostrarAlerta('Ajuste registrado no histórico!');
      carregar();
    } catch (e) {
      mostrarAlerta(e.message, 'danger');
      fecharModais();
    }
  };

  const idUser = usuario?.id_user ?? null;

  const confirmarEntrada = async () => {
    try {
      // Perecível com validade diferente do lote = lote novo no mesmo local
      const iso = dataBRparaISO(validadeEntrada);
      if (entrada.validade_dias && iso && iso !== entrada.data_validade) {
        await EstoqueDao.salvar({ idProduto: entrada.id_produto, idArmazenamento: entrada.id_armazenamento, quantidade, dataValidade: iso, idUser, observacao });
      } else {
        await EstoqueDao.adicionarQuantidade(entrada.id_estoque, quantidade, { idUser, observacao });
      }
      fecharModais();
      mostrarAlerta(MENSAGENS.entrada);
      carregar();
    } catch (e) {
      fecharModais();
      mostrarAlerta(`Ocorreu um erro na operação. ${e.message || ''}`.trim(), 'danger');
    }
  };

  const confirmarSaida = async () => {
    try {
      await EstoqueDao.removerQuantidade(saida.id_estoque, quantidade, idPeriodo, { idFormaPagamento, usuario, observacao });
      fecharModais();
      mostrarAlerta(MENSAGENS.saida);
      carregar();
    } catch (e) {
      fecharModais();
      mostrarAlerta(`Ocorreu um erro na operação. ${e.message || ''}`.trim(), 'danger');
    }
  };

  const qtd = parseInt(quantidade, 10) || 0;
  const alvo = entrada || saida;
  const novoSaldo = alvo ? (parseInt(alvo.quantidade, 10) || 0) + (entrada ? qtd : -qtd) : 0;

  const resumo = (item) => (
    <View style={s.resumo}>
      <Text style={s.resumoNome}>{item.produto_nome}</Text>
      <View style={s.resumoLinha}>
        <Ionicons name="location-outline" size={14} color={colors.textMuted} />
        <Text style={s.resumoSub}>{item.armazenamento_nome}</Text>
      </View>
      <View style={s.saldos}>
        <View style={s.saldoBox}>
          <Text style={s.saldoLabel}>Atual</Text>
          <Text style={s.saldoNum}>{item.quantidade}</Text>
        </View>
        <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
        <View style={s.saldoBox}>
          <Text style={s.saldoLabel}>Depois</Text>
          <Text style={[s.saldoNum, { color: novoSaldo < 0 ? colors.danger : colors.purple }]}>{novoSaldo}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <AppLayout
      title="Estoque"
      subtitle={`${dados.total} registro(s) ${SUBTITULO[filtro] || 'no estoque'}`}
      onRefresh={carregar}
      right={
        <TouchableOpacity style={s.historicoBtn} onPress={() => navigation.navigate('Movimentacoes')} accessibilityLabel="Histórico de movimentações">
          <Ionicons name="time-outline" size={22} color="#fff" />
        </TouchableOpacity>
      }
      headerExtra={
        <SearchBox
          value={busca}
          onChangeText={(t) => {
            setBusca(t);
            setPagina(1);
          }}
          placeholder="Buscar produto ou armazenamento..."
        />
      }
    >
      {/* Filtro rápido */}
      <View style={s.segment}>
        {FILTROS.map((op) => {
          const ativo = filtro === op.v;
          return (
            <TouchableOpacity
              key={op.t}
              style={[s.segmentItem, ativo && s.segmentActive]}
              onPress={() => {
                setFiltro(op.v);
                setPagina(1);
              }}
            >
              <Ionicons name={op.i} size={16} color={ativo ? '#fff' : colors.textSecondary} />
              <Text style={[s.segmentText, ativo && { color: '#fff' }]}>{op.t}</Text>
              <View style={[s.contador, ativo && s.contadorAtivo]}>
                <Text style={[s.contadorTxt, ativo && { color: colors.purple }]}>{contagens[op.chave]}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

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
            icon="cube-outline"
            titulo="Nenhum estoque encontrado"
            texto="Tente pesquisar outro item ou limpar os filtros."
          />
        </Card>
      ) : (
        <Grade max={2}>
        {dados.itens.map((e) => {
          const baixo = e.baixo;
          const validade = avisoValidade(e.dias_para_vencer);
          return (
            <Card key={e.id_estoque} style={s.item}>
              <View style={s.itemTop}>
                <View style={[s.qtdBox, baixo && { backgroundColor: colors.warningLight }]}>
                  <Text style={[s.qtdNum, baixo && { color: colors.warning }]}>{e.quantidade}</Text>
                  <Text style={[s.qtdLabel, baixo && { color: colors.warning }]}>unid.</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.nome} numberOfLines={2}>
                    {e.produto_nome}
                  </Text>
                  <View style={s.local}>
                    <Ionicons name="location-outline" size={14} color={colors.textMuted} />
                    <Text style={s.localText} numberOfLines={1}>
                      {e.armazenamento_nome}
                      {e.armazenamento_local ? ` · ${e.armazenamento_local}` : ''}
                    </Text>
                  </View>
                  <View style={s.badges}>
                    <Badge text={`#${e.id_estoque}`} tom="neutral" />
                    {e.status_nome ? <Badge text={e.status_nome} tom="success" icon="checkmark-circle" /> : null}
                    {baixo ? <Badge text={`Total ${e.total_produto} · mín. ${e.estoque_minimo}`} tom="warning" icon="warning" /> : null}
                    {validade ? <Badge text={validade.texto} tom={validade.tom} icon="hourglass-outline" /> : null}
                  </View>
                </View>
              </View>

              {e.lote || e.data_validade ? (
                <View style={s.loteRow}>
                  {e.lote ? (
                    <Text style={s.loteTxt}>
                      Lote <Text style={s.loteForte}>{e.lote}</Text>
                    </Text>
                  ) : null}
                  {e.data_validade ? (
                    <Text style={s.loteTxt}>
                      Validade <Text style={s.loteForte}>{formatarData(e.data_validade)}</Text>
                    </Text>
                  ) : null}
                </View>
              ) : null}

              {e.capacidade > 0 ? (
                <View style={{ marginTop: 12 }}>
                  <View style={s.ocupacaoRow}>
                    <Text style={s.ocupacaoLabel}>Ocupação do local</Text>
                    <Text style={s.ocupacaoLabel}>
                      {e.quantidade}/{e.capacidade}
                    </Text>
                  </View>
                  <ProgressBar valor={e.quantidade} maximo={e.capacidade} tom="purple" />
                </View>
              ) : null}

              <View style={s.acoes}>
                <Botao
                  small
                  variant="soft"
                  icon="add-circle-outline"
                  title="Entrada"
                  style={[s.acaoBtn, { backgroundColor: colors.successLight, borderColor: colors.successLight }]}
                  textStyle={{ color: colors.success }}
                  onPress={() => {
                    setEntrada(e);
                    setValidadeEntrada(e.validade_dias ? formatarData(validadePadrao(e.validade_dias)) : '');
                  }}
                />
                <View style={{ width: 10 }} />
                <Botao
                  small
                  variant="soft"
                  icon="remove-circle-outline"
                  title="Saída"
                  style={[s.acaoBtn, { backgroundColor: colors.dangerLight, borderColor: colors.dangerLight }]}
                  textStyle={{ color: colors.danger }}
                  onPress={() => setSaida(e)}
                />
                <View style={{ width: 8 }} />
                <IconButton
                  name="swap-horizontal"
                  tom="info"
                  label={`Transferir ${e.produto_nome}`}
                  onPress={() => {
                    setQuantidade('1');
                    setTransferir(e);
                  }}
                />
                <View style={{ width: 8 }} />
                <IconButton
                  name="construct-outline"
                  tom="warning"
                  label={`Ajustar ${e.produto_nome}`}
                  onPress={() => {
                    setContada(String(e.quantidade));
                    setAjustar(e);
                  }}
                />
              </View>
            </Card>
          );
        })}
        </Grade>
      )}

      <Pagination pagina={dados.pagina} totalPaginas={dados.totalPaginas} total={dados.total} onChange={setPagina} />

      {/* Entrada */}
      <ModalDialog
        visible={!!entrada}
        onClose={fecharModais}
        tom="success"
        icon="add-circle"
        title="Adicionar estoque"
        subtitle="Registre a entrada de mercadoria"
        footer={
          <>
            <Botao title="Cancelar" variant="secondary" onPress={fecharModais} style={{ flex: 1 }} />
            <Botao title="Adicionar" variant="success" icon="checkmark" onPress={confirmarEntrada} style={{ flex: 1, marginLeft: 10 }} />
          </>
        }
      >
        {entrada ? resumo(entrada) : null}
        <FormGroup label="Quantidade para adicionar">
          <Stepper value={quantidade} onChange={setQuantidade} min={1} />
        </FormGroup>
        {entrada?.validade_dias ? (
          <FormGroup
            label="Validade desta entrada"
            hint={`Prazo padrão do produto: ${entrada.validade_dias} dia(s). Data diferente da do lote atual cria um lote novo.`}
          >
            <Input
              icon="calendar-outline"
              value={validadeEntrada}
              onChangeText={(v) => setValidadeEntrada(mascaraData(v))}
              placeholder="dd/mm/aaaa"
              keyboardType="number-pad"
            />
          </FormGroup>
        ) : null}
        <FormGroup label="Observação">
          <Input icon="chatbox-outline" value={observacao} onChangeText={setObservacao} placeholder="Ex.: nota fiscal 1234 (opcional)" />
        </FormGroup>
      </ModalDialog>

      {/* Saída */}
      <ModalDialog
        visible={!!saida}
        onClose={fecharModais}
        tom="danger"
        icon="remove-circle"
        title="Remover estoque"
        subtitle="A saída é registrada como venda"
        footer={
          <>
            <Botao title="Cancelar" variant="secondary" onPress={fecharModais} style={{ flex: 1 }} />
            <Botao title="Remover" variant="danger" icon="checkmark" onPress={confirmarSaida} style={{ flex: 1, marginLeft: 10 }} />
          </>
        }
      >
        {saida ? resumo(saida) : null}
        <FormGroup label="Quantidade para remover">
          <Stepper value={quantidade} onChange={setQuantidade} min={1} />
        </FormGroup>
        <FormGroup label="Período da venda">
          <Select icon="time-outline" value={idPeriodo} options={periodos} onChange={setIdPeriodo} placeholder="Selecione o período" />
        </FormGroup>
        <FormGroup label="Forma de pagamento">
          <Select icon="card-outline" value={idFormaPagamento} options={formas} onChange={setIdFormaPagamento} placeholder="Selecione a forma de pagamento" />
        </FormGroup>
        {saida ? (
          <View style={s.totalVenda}>
            <Text style={s.totalVendaLabel}>Valor da venda</Text>
            <Text style={s.totalVendaNum}>{formatarMoeda(qtd * saida.preco)}</Text>
          </View>
        ) : null}
      </ModalDialog>

      {/* Transferência entre locais */}
      <ModalDialog
        visible={!!transferir}
        onClose={fecharModais}
        tom="info"
        icon="swap-horizontal"
        title="Transferir entre locais"
        subtitle="Move a mercadoria sem gerar venda"
        footer={
          <>
            <Botao title="Cancelar" variant="secondary" onPress={fecharModais} style={{ flex: 1 }} />
            <Botao title="Transferir" icon="checkmark" onPress={confirmarTransferencia} style={{ flex: 1, marginLeft: 10 }} />
          </>
        }
      >
        {transferir ? resumo(transferir) : null}
        <FormGroup label="Quantidade">
          <Stepper value={quantidade} onChange={setQuantidade} min={1} />
        </FormGroup>
        <FormGroup label="Destino">
          <Select
            icon="business-outline"
            value={destino}
            options={locais.filter((l) => l.value !== transferir?.id_armazenamento)}
            onChange={setDestino}
            placeholder="Selecione o local de destino"
          />
        </FormGroup>
      </ModalDialog>

      {/* Ajuste / perda */}
      <ModalDialog
        visible={!!ajustar}
        onClose={fecharModais}
        tom="warning"
        icon="construct"
        title="Ajustar estoque"
        subtitle="Contagem física, perdas e avarias"
        footer={
          <>
            <Botao title="Cancelar" variant="secondary" onPress={fecharModais} style={{ flex: 1 }} />
            <Botao title="Salvar" icon="checkmark" onPress={confirmarAjuste} style={{ flex: 1, marginLeft: 10 }} />
          </>
        }
      >
        {ajustar ? (
          <View style={s.resumo}>
            <Text style={s.resumoNome}>{ajustar.produto_nome}</Text>
            <View style={s.saldos}>
              <View style={s.saldoBox}>
                <Text style={s.saldoLabel}>No sistema</Text>
                <Text style={s.saldoNum}>{ajustar.quantidade}</Text>
              </View>
              <Ionicons name="arrow-forward" size={18} color={colors.textMuted} />
              <View style={s.saldoBox}>
                <Text style={s.saldoLabel}>Diferença</Text>
                <Text style={[s.saldoNum, { color: (parseInt(contada, 10) || 0) - ajustar.quantidade < 0 ? colors.danger : colors.success }]}>
                  {((parseInt(contada, 10) || 0) - ajustar.quantidade > 0 ? '+' : '') + ((parseInt(contada, 10) || 0) - ajustar.quantidade)}
                </Text>
              </View>
            </View>
          </View>
        ) : null}
        <FormGroup label="Quantidade real (contada)">
          <Stepper value={contada} onChange={setContada} min={0} />
        </FormGroup>
        <FormGroup label="Motivo">
          <Chips options={MOTIVOS_AJUSTE} value={motivo} onChange={setMotivo} />
        </FormGroup>
      </ModalDialog>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  segment: { flexDirection: 'row', backgroundColor: c.card, borderRadius: 16, padding: 4, borderWidth: 1, borderColor: c.borderLight },
  segmentItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 10, borderRadius: 12, gap: 6 },
  segmentActive: { backgroundColor: c.purple },
  segmentText: { fontSize: fs(13.5), fontWeight: '700', color: c.textSecondary },
  contador: { minWidth: 22, paddingHorizontal: 6, height: 20, borderRadius: 10, backgroundColor: c.backgroundAlt, alignItems: 'center', justifyContent: 'center' },
  contadorAtivo: { backgroundColor: '#fff' },
  contadorTxt: { fontSize: fs(11.5), fontWeight: '800', color: c.textSecondary },
  historicoBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center', marginRight: 8 },
  loteRow: { flexDirection: 'row', gap: 16, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.borderLight },
  loteTxt: { fontSize: fs(12.5), color: c.textMuted },
  loteForte: { fontWeight: '800', color: c.text },

  item: { padding: 14 },
  itemTop: { flexDirection: 'row', alignItems: 'center' },
  qtdBox: {
    width: 64,
    height: 64,
    borderRadius: 18,
    backgroundColor: c.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  qtdNum: { fontSize: fs(22), fontWeight: '800', color: c.purple },
  qtdLabel: { fontSize: fs(11), color: c.purple, fontWeight: '600', marginTop: -2 },
  nome: { fontSize: fs(16), fontWeight: '800', color: c.text },
  local: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  localText: { fontSize: fs(13), color: c.textMuted, marginLeft: 4, flex: 1 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
  ocupacaoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  ocupacaoLabel: { fontSize: fs(12), color: c.textMuted, fontWeight: '600' },
  acoes: { flexDirection: 'row', marginTop: 14 },
  acaoBtn: { flex: 1 },

  resumo: { backgroundColor: c.field, borderRadius: 16, padding: 14, marginBottom: 16 },
  resumoNome: { fontSize: fs(16), fontWeight: '800', color: c.text },
  resumoLinha: { flexDirection: 'row', alignItems: 'center', marginTop: 3, gap: 4 },
  resumoSub: { fontSize: fs(13), color: c.textMuted },
  saldos: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginTop: 12 },
  saldoBox: { alignItems: 'center' },
  saldoLabel: { fontSize: fs(12), color: c.textMuted, fontWeight: '600' },
  saldoNum: { fontSize: fs(24), fontWeight: '800', color: c.text },
  totalVenda: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: c.purpleLight,
    borderRadius: 14,
    padding: 14,
  },
  totalVendaLabel: { fontSize: fs(14), color: c.purple, fontWeight: '700' },
  totalVendaNum: { fontSize: fs(18), color: c.purple, fontWeight: '800' },
});
