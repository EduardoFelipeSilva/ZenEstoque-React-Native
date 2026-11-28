// Cadastro e edição de produto (cadastro_produto.php / editar_produto.php),
// com prévia do lucro e da margem enquanto o usuário digita.
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, FormGroup, Input, Select, Stepper, BotaoSubmit, Botao, AlertBanner, useAlerta, SectionTitle } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import ProdutoDao from '../dao/ProdutoDao';
import CategoriaDao from '../dao/CategoriaDao';
import TipoDao from '../dao/TipoDao';
import MarcaDao from '../dao/MarcaDao';
import FornecedorDao from '../dao/FornecedorDao';
import { voltar, redirecionar } from '../navigation/rotas';
import { formatarMoeda, paraNumero } from '../utils/formatar';

const opcoes = (linhas, pk) => linhas.map((l) => ({ value: l[pk], label: l.nome }));

export default function ProdutoFormScreen({ navigation, route }) {
  const id = route.params?.id;
  const editando = id !== undefined && id !== null;
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const [alerta, mostrarAlerta] = useAlerta();
  const [salvando, setSalvando] = useState(false);
  const [listas, setListas] = useState({ categorias: [], tipos: [], marcas: [], fornecedores: [] });
  const [f, setF] = useState({
    nome: '',
    preco: '',
    custo: '',
    descricao: '',
    id_categoria: null,
    id_tipo: null,
    id_marca: null,
    codigo_barras: '',
    estoque_minimo: '30',
    id_fornecedor: null,
    validade_dias: '',
  });
  const campo = (chave) => (valor) => setF((atual) => ({ ...atual, [chave]: valor }));

  useEffect(() => {
    (async () => {
      const [categorias, tipos, marcas, fornecedores] = await Promise.all([
        CategoriaDao.selectAll(),
        TipoDao.selectAll(),
        MarcaDao.selectAll(),
        FornecedorDao.selectAll(),
      ]);
      setListas({
        categorias: opcoes(categorias, 'id_categoria'),
        tipos: opcoes(tipos, 'id_tipo'),
        marcas: opcoes(marcas, 'id_marca'),
        fornecedores: opcoes(fornecedores, 'id_fornecedor'),
      });
      if (editando) {
        const p = await ProdutoDao.selectById(id);
        if (p) {
          setF({
            nome: p.nome || '',
            preco: p.preco == null ? '' : String(p.preco).replace('.', ','),
            custo: p.custo == null ? '' : String(p.custo).replace('.', ','),
            descricao: p.descricao || '',
            id_categoria: p.id_categoria ?? null,
            id_tipo: p.id_tipo ?? null,
            id_marca: p.id_marca ?? null,
            codigo_barras: p.codigo_barras || '',
            estoque_minimo: String(p.estoque_minimo ?? 30),
            id_fornecedor: p.id_fornecedor ?? null,
            validade_dias: p.validade_dias ? String(p.validade_dias) : '',
          });
        }
      }
    })();
  }, [id, editando]);

  const preco = paraNumero(f.preco) || 0;
  const custo = paraNumero(f.custo) || 0;
  const lucro = preco - custo;
  const margem = preco > 0 ? Math.round((lucro / preco) * 100) : 0;
  const corLucro = lucro < 0 ? colors.danger : colors.success;

  const salvar = async () => {
    const produto = { ...f, preco: paraNumero(f.preco), custo: paraNumero(f.custo) };
    setSalvando(true);
    try {
      if (editando) {
        await ProdutoDao.update(id, produto);
        redirecionar(navigation, 'Produtos', {}, 'update');
      } else {
        await ProdutoDao.insert(produto);
        redirecionar(navigation, 'Produtos', {}, 'sucesso');
      }
    } catch (e) {
      mostrarAlerta(e.message || 'Ocorreu um erro na operação.', 'danger');
      setSalvando(false);
    }
  };

  const soDinheiro = (v) => v.replace(/[^0-9.,]/g, '');

  return (
    <AppLayout
      title={editando ? 'Editar Produto' : 'Cadastro de Produtos'}
      subtitle={editando ? 'Altere os dados e salve' : 'Preencha os dados do novo produto'}
      onBack={() => voltar(navigation)}
    >
      <AlertBanner alerta={alerta} />

      <SectionTitle title="Informações" />
      <Card>
        <FormGroup label="Nome *">
          <Input icon="pricetag-outline" value={f.nome} onChangeText={campo('nome')} placeholder="Nome do produto" />
        </FormGroup>
        <FormGroup label="Código de barras">
          <Input
            icon="barcode-outline"
            value={f.codigo_barras}
            onChangeText={(v) => campo('codigo_barras')(v.replace(/[^0-9A-Za-z-]/g, ''))}
            placeholder="EAN / código interno (opcional)"
          />
        </FormGroup>
        <View style={s.dupla}>
          <View style={s.metade}>
            <FormGroup label="Preço de venda *">
              <Input prefixo="R$" value={f.preco} onChangeText={(v) => campo('preco')(soDinheiro(v))} placeholder="0,00" keyboardType="decimal-pad" />
            </FormGroup>
          </View>
          <View style={s.metade}>
            <FormGroup label="Custo">
              <Input prefixo="R$" value={f.custo} onChangeText={(v) => campo('custo')(soDinheiro(v))} placeholder="0,00" keyboardType="decimal-pad" />
            </FormGroup>
          </View>
        </View>

        {/* Prévia do lucro */}
        <View style={[s.previa, { borderColor: corLucro }]}>
          <View style={s.previaItem}>
            <Text style={s.previaLabel}>Lucro por unidade</Text>
            <Text style={[s.previaValor, { color: corLucro }]}>{formatarMoeda(lucro)}</Text>
          </View>
          <View style={s.previaDiv} />
          <View style={s.previaItem}>
            <Text style={s.previaLabel}>Margem</Text>
            <Text style={[s.previaValor, { color: corLucro }]}>{margem}%</Text>
          </View>
          <Ionicons name={lucro < 0 ? 'trending-down' : 'trending-up'} size={26} color={corLucro} />
        </View>

        <FormGroup label="Descrição">
          <Input multiline value={f.descricao} onChangeText={campo('descricao')} placeholder="Detalhes do produto (opcional)" />
        </FormGroup>
      </Card>

      <SectionTitle title="Classificação" />
      <Card>
        <FormGroup label="Categoria">
          <Select icon="pricetags-outline" value={f.id_categoria} options={listas.categorias} onChange={campo('id_categoria')} placeholder="Selecione a categoria" />
        </FormGroup>
        <FormGroup label="Tipo">
          <Select icon="git-network-outline" value={f.id_tipo} options={listas.tipos} onChange={campo('id_tipo')} placeholder="Selecione o tipo" />
        </FormGroup>
        <FormGroup label="Marca">
          <Select icon="bookmark-outline" value={f.id_marca} options={listas.marcas} onChange={campo('id_marca')} placeholder="Selecione a marca" />
        </FormGroup>
        <FormGroup label="Fornecedor">
          <Select icon="car-outline" value={f.id_fornecedor} options={listas.fornecedores} onChange={campo('id_fornecedor')} placeholder="Selecione o fornecedor" />
        </FormGroup>
      </Card>

      <SectionTitle title="Controle de estoque" />
      <Card>
        <FormGroup label="Estoque mínimo" hint="Abaixo dessa quantidade o item aparece como estoque baixo.">
          <Stepper value={f.estoque_minimo} onChange={campo('estoque_minimo')} min={0} />
        </FormGroup>
        <FormGroup
          label="Validade padrão (dias)"
          hint="Ao dar entrada no estoque, a validade já vem preenchida com hoje + este prazo. Deixe em branco se o produto não vence."
        >
          <Input
            icon="hourglass-outline"
            value={f.validade_dias}
            onChangeText={(v) => campo('validade_dias')(v.replace(/[^0-9]/g, '').slice(0, 4))}
            placeholder="Não perecível"
            keyboardType="number-pad"
          />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 }}>
            {[['', 'Não vence'], ['1', '1 dia'], ['3', '3'], ['7', '7'], ['15', '15'], ['30', '30'], ['90', '90'], ['180', '180']].map(([v, r]) => (
              <TouchableOpacity
                key={r}
                onPress={() => campo('validade_dias')(v)}
                style={[s.prazo, f.validade_dias === v && s.prazoAtivo]}
                accessibilityLabel={v ? `Validade ${v} dias` : 'Não vence'}
              >
                <Text style={[s.prazoTxt, f.validade_dias === v && { color: '#fff' }]}>{r}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </FormGroup>
      </Card>

      <BotaoSubmit title={salvando ? 'Salvando...' : editando ? 'Atualizar Produto' : 'Cadastrar Produto'} onPress={salvar} disabled={salvando} />
      <Botao title="Cancelar" variant="secondary" block onPress={() => voltar(navigation)} style={{ marginTop: 10 }} />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  prazo: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 12, borderWidth: 1, borderColor: c.border, backgroundColor: c.backgroundAlt },
  prazoAtivo: { backgroundColor: c.purple, borderColor: c.purple },
  prazoTxt: { fontSize: fs(13), fontWeight: '700', color: c.textSecondary },
  dupla: { flexDirection: 'row', justifyContent: 'space-between' },
  metade: { width: '48.5%' },
  previa: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderRadius: 16,
    padding: 14,
    marginBottom: 16,
    backgroundColor: c.backgroundAlt,
  },
  previaItem: { flex: 1 },
  previaDiv: { width: 1, alignSelf: 'stretch', backgroundColor: c.border, marginHorizontal: 12 },
  previaLabel: { fontSize: fs(12), color: c.textMuted, fontWeight: '600' },
  previaValor: { fontSize: fs(18), fontWeight: '800', marginTop: 2 },
});
