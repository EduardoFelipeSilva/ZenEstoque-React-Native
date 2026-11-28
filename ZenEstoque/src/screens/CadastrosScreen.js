// Listagem genérica de categorias.php, marcas.php, tipos.php,
// periodos.php e armazenamentos.php, em cartões.
import React, { useCallback, useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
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
  DeleteModal,
  SuccessToast,
  Fab,
  useTom,
} from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { ENTIDADES } from '../config/entidades';
import { voltar } from '../navigation/rotas';

export default function CadastrosScreen({ navigation, route }) {
  const entidade = route.params?.entidade || 'categoria';
  const cfg = ENTIDADES[entidade];
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const t = useTom()(cfg.tom);
  const pk = cfg.dao.pk;

  const [busca, setBusca] = useState('');
  const [ordenarPor, setOrdenarPor] = useState(cfg.ordenacao[0].value);
  const [ordem, setOrdem] = useState('DESC');
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState({ itens: [], totalPaginas: 1, pagina: 1, total: 0 });
  const [excluir, setExcluir] = useState(null);
  const [toast, setToast] = useState(null);
  const [alerta, mostrarAlerta] = useAlerta();
  const esconderToast = useCallback(() => setToast(null), []);

  const carregar = useCallback(async () => {
    try {
      setDados(await cfg.dao.selectDashboard({ busca, ordenarPor, ordem, pagina }));
    } catch (e) {
      mostrarAlerta('Ocorreu um erro na operação.', 'danger');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg, busca, ordenarPor, ordem, pagina]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const alertaRota = route.params?.alerta;
  useEffect(() => {
    if (alertaRota && cfg.mensagens[alertaRota.chave]) setToast(cfg.mensagens[alertaRota.chave]);
  }, [alertaRota, cfg]);

  const confirmarExclusao = async () => {
    const alvo = excluir;
    setExcluir(null);
    try {
      await cfg.dao.delete(alvo[pk]);
      setToast(cfg.mensagens.excluido);
      carregar();
    } catch (e) {
      mostrarAlerta(e.message || 'Ocorreu um erro na operação.', 'danger');
    }
  };

  const ehLocal = entidade === 'armazenamento';

  return (
    <AppLayout
      title={cfg.lista.titulo}
      subtitle={`${dados.total} registro(s)`}
      onBack={() => voltar(navigation)}
      onRefresh={carregar}
      headerExtra={
        <SearchBox
          value={busca}
          onChangeText={(v) => {
            setBusca(v);
            setPagina(1);
          }}
          placeholder={cfg.lista.placeholderBusca}
        />
      }
      fab={<Fab icon="add" label={cfg.lista.botaoNovo} onPress={() => navigation.navigate('CadastroForm', { entidade })} />}
    >
      <SortBar
        options={cfg.ordenacao}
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
          <EmptyState icon={`${cfg.icone}-outline`} titulo={cfg.lista.vazio} texto={cfg.lista.vazioTexto} />
        </Card>
      ) : (
        dados.itens.map((item) => (
          <Card key={item[pk]} style={s.card} onPress={() => navigation.navigate('CadastroForm', { entidade, id: item[pk] })}>
            <View style={s.linha}>
              <View style={[s.icone, { backgroundColor: t.fundo }]}>
                <Ionicons name={cfg.icone} size={20} color={t.cor} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.nome} numberOfLines={2}>
                  {item.nome}
                </Text>
                <Text style={s.sub} numberOfLines={1}>
                  #{item[pk]}
                  {cfg.detalheCard && cfg.detalheCard(item) ? ` · ${cfg.detalheCard(item)}` : ''}
                </Text>
              </View>
              <IconButton
                name="create-outline"
                tom="info"
                label={`Editar ${item.nome}`}
                onPress={() => navigation.navigate('CadastroForm', { entidade, id: item[pk] })}
              />
              <View style={{ width: 8 }} />
              <IconButton name="trash-outline" tom="danger" label={`Excluir ${item.nome}`} onPress={() => setExcluir(item)} />
            </View>
            {ehLocal ? (
              <View style={s.extra}>
                <View style={s.extraLinha}>
                  <Text style={s.extraTxt}>Capacidade: {item.capacidade || '—'}</Text>
                  {item.status ? <Badge text={item.status.charAt(0).toUpperCase() + item.status.slice(1)} tom={String(item.status).toLowerCase() === 'ativo' ? 'success' : 'neutral'} /> : null}
                </View>
              </View>
            ) : null}
          </Card>
        ))
      )}

      <Pagination pagina={dados.pagina} totalPaginas={dados.totalPaginas} total={dados.total} onChange={setPagina} />

      <DeleteModal
        visible={!!excluir}
        onClose={() => setExcluir(null)}
        onConfirm={confirmarExclusao}
        titulo={cfg.lista.excluirTitulo}
        pergunta={cfg.lista.excluirPergunta}
        rotulo={cfg.lista.excluirRotulo}
        nome={excluir?.nome}
      />
      <SuccessToast texto={toast} onHide={esconderToast} />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  card: { marginBottom: 10 },
  linha: { flexDirection: 'row', alignItems: 'center' },
  icone: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  nome: { fontSize: fs(15.5), fontWeight: '800', color: c.text },
  sub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  extra: { marginTop: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.borderLight },
  extraLinha: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  extraTxt: { fontSize: fs(13), color: c.textSecondary },
});
