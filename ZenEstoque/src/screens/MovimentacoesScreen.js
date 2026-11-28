// Histórico de movimentações do estoque (novo na versão 2 do banco):
// cada entrada e saída com o saldo antes/depois, quem fez e quando.
import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, SearchBox, StatCard, Badge, EmptyState, Pagination, useTom } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import MovimentacaoDao, { TIPOS_MOVIMENTACAO } from '../dao/MovimentacaoDao';
import { voltar } from '../navigation/rotas';
import { formatarDataHora } from '../utils/formatar';

const FILTROS = [
  { v: null, t: 'Todas', i: 'list' },
  { v: 'entrada', t: 'Entradas', i: 'arrow-down' },
  { v: 'saida', t: 'Saídas', i: 'arrow-up' },
];

export default function MovimentacoesScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const tom = useTom();
  const [busca, setBusca] = useState('');
  const [tipo, setTipo] = useState(null);
  const [ordem, setOrdem] = useState('DESC');
  const [pagina, setPagina] = useState(1);
  const [dados, setDados] = useState({ itens: [], totalPaginas: 1, pagina: 1, total: 0 });
  const [resumo, setResumo] = useState({ total: 0, entradas: 0, saidas: 0 });

  const carregar = useCallback(async () => {
    const [lista, r] = await Promise.all([
      MovimentacaoDao.selectDashboard({ busca, tipo, ordem, pagina }),
      MovimentacaoDao.resumo(),
    ]);
    setDados(lista);
    setResumo(r);
  }, [busca, tipo, ordem, pagina]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  return (
    <AppLayout
      title="Movimentações"
      subtitle="Histórico de entradas e saídas"
      onBack={() => voltar(navigation)}
      onRefresh={carregar}
      headerExtra={
        <SearchBox
          value={busca}
          onChangeText={(t) => {
            setBusca(t);
            setPagina(1);
          }}
          placeholder="Buscar produto, local ou usuário..."
        />
      }
    >
      <View style={s.stats}>
        <StatCard style={s.stat} icon="swap-vertical" tom="purple" value={resumo.total} label="Registros" />
        <StatCard style={s.stat} icon="arrow-down" tom="success" value={resumo.entradas} label="Unid. que entraram" />
        <StatCard style={s.stat} icon="arrow-up" tom="danger" value={resumo.saidas} label="Unid. que saíram" />
      </View>

      <View style={s.filtros}>
        {FILTROS.map((f) => {
          const ativo = tipo === f.v;
          return (
            <TouchableOpacity
              key={f.t}
              style={[s.filtro, ativo && s.filtroAtivo]}
              onPress={() => {
                setTipo(f.v);
                setPagina(1);
              }}
            >
              <Ionicons name={f.i} size={15} color={ativo ? '#fff' : colors.textSecondary} />
              <Text style={[s.filtroTxt, ativo && { color: '#fff' }]}>{f.t}</Text>
            </TouchableOpacity>
          );
        })}
        <TouchableOpacity style={s.ordem} onPress={() => setOrdem((o) => (o === 'DESC' ? 'ASC' : 'DESC'))} accessibilityLabel="Inverter ordem">
          <Ionicons name={ordem === 'DESC' ? 'arrow-down' : 'arrow-up'} size={16} color={colors.purple} />
          <Text style={s.ordemTxt}>{ordem === 'DESC' ? 'Recentes' : 'Antigas'}</Text>
        </TouchableOpacity>
      </View>

      {dados.itens.length === 0 ? (
        <Card>
          <EmptyState
            icon="swap-vertical"
            titulo="Nenhuma movimentação"
            texto="Cada entrada ou saída feita na tela de Estoque aparece aqui, com quem fez e quando."
          />
        </Card>
      ) : (
        dados.itens.map((m) => {
          const info = TIPOS_MOVIMENTACAO[m.tipo] || TIPOS_MOVIMENTACAO.ajuste;
          const t = tom(info.tom);
          return (
            <Card key={m.id_movimentacao} style={s.card}>
              <View style={s.linha}>
                <View style={[s.icone, { backgroundColor: t.fundo }]}>
                  <Ionicons name={info.icone} size={20} color={t.cor} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.nome} numberOfLines={1}>
                    {m.produto}
                  </Text>
                  <Text style={s.sub} numberOfLines={1}>
                    {m.armazenamento} · {formatarDataHora(m.created_at)}
                  </Text>
                </View>
                <Text style={[s.qtd, { color: t.cor }]}>
                  {info.sinal}
                  {m.quantidade}
                </Text>
              </View>
              <View style={s.rodape}>
                <Badge text={info.rotulo} tom={info.tom} />
                <Text style={s.saldo}>
                  Saldo {m.saldo_anterior} → <Text style={s.saldoForte}>{m.saldo_atual}</Text>
                </Text>
                {m.usuario ? (
                  <View style={s.usuario}>
                    <Ionicons name="person-outline" size={13} color={colors.textMuted} />
                    <Text style={s.usuarioTxt} numberOfLines={1}>
                      {m.usuario}
                    </Text>
                  </View>
                ) : null}
              </View>
              {m.observacao ? <Text style={s.obs}>{m.observacao}</Text> : null}
            </Card>
          );
        })
      )}

      <Pagination pagina={dados.pagina} totalPaginas={dados.totalPaginas} total={dados.total} onChange={setPagina} />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 },
  stat: { width: '32%' },
  filtros: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  filtro: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
  },
  filtroAtivo: { backgroundColor: c.purple, borderColor: c.purple },
  filtroTxt: { fontSize: fs(13), fontWeight: '700', color: c.textSecondary },
  ordem: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', backgroundColor: c.purpleLight, borderRadius: 12, paddingHorizontal: 10, paddingVertical: 8 },
  ordemTxt: { fontSize: fs(12.5), fontWeight: '700', color: c.purple },
  card: { marginBottom: 10 },
  linha: { flexDirection: 'row', alignItems: 'center' },
  icone: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  nome: { fontSize: fs(15.5), fontWeight: '800', color: c.text },
  sub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  qtd: { fontSize: fs(20), fontWeight: '800', marginLeft: 8 },
  rodape: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: c.borderLight },
  saldo: { fontSize: fs(13), color: c.textSecondary },
  saldoForte: { fontWeight: '800', color: c.text },
  usuario: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto', maxWidth: '40%' },
  usuarioTxt: { fontSize: fs(12.5), color: c.textMuted, textTransform: 'capitalize' },
  obs: { fontSize: fs(12.5), color: c.textMuted, marginTop: 8, fontStyle: 'italic' },
});
