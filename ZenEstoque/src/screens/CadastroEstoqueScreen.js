// Adicionar produto ao estoque (cadastro_estoque.php): escolhe o local e a
// quantidade. Se o produto já estiver no local, a quantidade é somada.
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, FormGroup, Select, Stepper, Input, BotaoSubmit, Botao, AlertBanner, useAlerta, InfoRow } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import ProdutoDao from '../dao/ProdutoDao';
import ArmazenamentoDao from '../dao/ArmazenamentoDao';
import EstoqueDao from '../dao/EstoqueDao';
import { voltar, redirecionar } from '../navigation/rotas';
import { formatarMoeda, dataBRparaISO, mascaraData, formatarData } from '../utils/formatar';
import { validadePadrao } from '../utils/validade';

export default function CadastroEstoqueScreen({ navigation, route }) {
  // Vindo de um produto já chega escolhido; pelo atalho "Entrada" da tela
  // Início o usuário escolhe o produto aqui mesmo.
  const fixo = route.params?.idProduto ?? null;
  const [idProduto, setIdProduto] = useState(fixo);
  const [produtos, setProdutos] = useState([]);
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const [alerta, mostrarAlerta] = useAlerta();
  const [produto, setProduto] = useState(null);
  const [locais, setLocais] = useState([]);
  const [idArmazenamento, setIdArmazenamento] = useState(null);
  const [quantidade, setQuantidade] = useState('1');
  const [atual, setAtual] = useState(null);
  const [salvando, setSalvando] = useState(false);
  const [lote, setLote] = useState('');
  const [validade, setValidade] = useState('');
  const { usuario } = useAuth();

  useEffect(() => {
    (async () => {
      const [p, l] = await Promise.all([idProduto ? ProdutoDao.selectById(idProduto) : null, ArmazenamentoDao.selectAll()]);
      setProduto(p);
      if (!fixo && !produtos.length) {
        const todos = await ProdutoDao.selectTodos();
        setProdutos(todos.map((x) => ({ value: x.id_produto, label: x.nome })));
      }
      setLocais(l.map((x) => ({ value: x.id_armazenamento, label: x.local ? `${x.nome} · ${x.local}` : x.nome })));
    })();
  }, [idProduto]);

  // Versão 4: perecível já vem com a validade padrão (hoje + prazo do produto)
  useEffect(() => {
    setValidade(produto?.validade_dias ? formatarData(validadePadrao(produto.validade_dias)) : '');
  }, [produto]);

  // Mostra quanto já existe desse produto no local escolhido
  useEffect(() => {
    if (!idArmazenamento || !idProduto) return setAtual(null);
    const iso = dataBRparaISO(validade) || (validade ? 'invalida' : null);
    EstoqueDao.buscarLote(idProduto, idArmazenamento, iso).then(({ lote: l, totalLocal }) =>
      setAtual({ quantidade: l ? Number(l.quantidade) || 0 : 0, novoLote: !l && totalLocal > 0, totalLocal })
    );
  }, [idProduto, idArmazenamento, validade]);

  const salvar = async () => {
    setSalvando(true);
    try {
      if (!idProduto) throw new Error('Selecione o produto.');
      const resultado = await EstoqueDao.salvar({
        idProduto,
        idArmazenamento,
        quantidade,
        lote,
        dataValidade: dataBRparaISO(validade),
        idUser: usuario?.id_user ?? null,
      });
      redirecionar(navigation, 'Estoque', {}, resultado);
    } catch (e) {
      mostrarAlerta(e.message || 'Ocorreu um erro na operação.', 'danger');
      setSalvando(false);
    }
  };

  const qtd = parseInt(quantidade, 10) || 0;

  return (
    <AppLayout title="Adicionar ao Estoque" subtitle="Entrada de produto" onBack={() => voltar(navigation)}>
      <AlertBanner alerta={alerta} />

      {!fixo ? (
        <Card style={{ marginBottom: 14 }}>
          <FormGroup label="Produto *">
            <Select icon="pricetag-outline" value={idProduto} options={produtos} onChange={setIdProduto} placeholder="Selecione o produto" />
          </FormGroup>
        </Card>
      ) : null}

      {produto ? (
      <Card style={{ marginBottom: 14 }}>
        <View style={s.produto}>
          <View style={s.thumb}>
            <Ionicons name="cube" size={26} color={colors.purple} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={s.label}>Produto</Text>
            <Text style={s.nome} numberOfLines={2}>
              {produto?.nome || 'Carregando...'}
            </Text>
          </View>
          {produto ? <Text style={s.preco}>{formatarMoeda(produto.preco)}</Text> : null}
        </View>
      </Card>
      ) : null}

      <Card>
        <FormGroup label="Armazenamento *">
          <Select icon="business-outline" value={idArmazenamento} options={locais} onChange={setIdArmazenamento} placeholder="Selecione o armazenamento" />
        </FormGroup>
        <FormGroup label="Quantidade *">
          <Stepper value={quantidade} onChange={setQuantidade} min={1} />
        </FormGroup>

        <View style={s.dupla}>
          <View style={s.metade}>
            <FormGroup label="Lote">
              <Input icon="barcode-outline" value={lote} onChangeText={setLote} placeholder="Opcional" />
            </FormGroup>
          </View>
          <View style={s.metade}>
            <FormGroup label="Validade" hint={produto?.validade_dias ? `Padrão: ${produto.validade_dias} dia(s)` : undefined}>
              <Input
                icon="calendar-outline"
                value={validade}
                onChangeText={(v) => setValidade(mascaraData(v))}
                placeholder="dd/mm/aaaa"
                keyboardType="number-pad"
              />
            </FormGroup>
          </View>
        </View>

        {atual !== null ? (
          <View style={s.resumo}>
            {atual.novoLote ? (
              <InfoRow icon="git-branch-outline" label="Validade nova: vira outro lote" value={`${atual.totalLocal} unid. em outros lotes`} />
            ) : (
              <InfoRow icon="layers-outline" label="Já neste lote" value={`${atual.quantidade} unid.`} />
            )}
            <InfoRow icon="add-circle-outline" label="Entrada" value={`+${qtd} unid.`} />
            <InfoRow icon="checkmark-done-outline" label="Saldo deste lote" value={`${atual.quantidade + qtd} unid.`} forte />
          </View>
        ) : null}

        <BotaoSubmit title={salvando ? 'Salvando...' : 'Adicionar ao Estoque'} icon="archive-outline" onPress={salvar} disabled={salvando} />
        <Botao title="Cancelar" variant="secondary" block onPress={() => voltar(navigation)} style={{ marginTop: 10 }} />
      </Card>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  produto: { flexDirection: 'row', alignItems: 'center' },
  thumb: { width: 52, height: 52, borderRadius: 16, backgroundColor: c.purpleLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  label: { fontSize: fs(12), color: c.textMuted, fontWeight: '600' },
  nome: { fontSize: fs(16.5), fontWeight: '800', color: c.text, marginTop: 2 },
  preco: { fontSize: fs(15), fontWeight: '800', color: c.purple, marginLeft: 8 },
  dupla: { flexDirection: 'row', justifyContent: 'space-between' },
  metade: { width: '48.5%' },
  resumo: { backgroundColor: c.backgroundAlt, borderRadius: 16, padding: 12, marginBottom: 6 },
});
