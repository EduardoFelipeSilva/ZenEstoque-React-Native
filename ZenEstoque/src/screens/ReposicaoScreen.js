// Reposição (lista de compras): produtos abaixo do estoque mínimo,
// agrupados por fornecedor, com quantidade sugerida e custo estimado.
import React, { useCallback, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, EmptyState, Badge, Botao, Grade } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import RelatorioDao from '../dao/RelatorioDao';
import { formatarMoeda } from '../utils/formatar';
import { voltar } from '../navigation/rotas';

export default function ReposicaoScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const [grupos, setGrupos] = useState([]);

  const carregar = useCallback(async () => setGrupos(await RelatorioDao.reposicao()), []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const totalItens = grupos.reduce((n, g) => n + g.itens.length, 0);
  const totalCusto = grupos.reduce((n, g) => n + g.custoTotal, 0);

  return (
    <AppLayout title="Reposição" subtitle="Lista de compras por fornecedor" onBack={() => voltar(navigation)} onRefresh={carregar}>
      <View style={s.hero}>
        <Ionicons name="cart" size={30} color="#fff" />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={s.heroValor}>{totalItens} produto(s) para repor</Text>
          <Text style={s.heroSub}>Custo estimado da compra: {formatarMoeda(totalCusto)}</Text>
        </View>
      </View>
      <Text style={s.explica}>
        A sugestão completa o estoque até o dobro do mínimo de cada produto. O mínimo se ajusta no cadastro do produto.
      </Text>

      {grupos.length === 0 ? (
        <Card>
          <EmptyState icon="checkmark-done" titulo="Nada para repor" texto="Todos os produtos estão acima do estoque mínimo." />
        </Card>
      ) : (
        <Grade max={2}>
          {grupos.map((g) => (
            <Card key={g.id_fornecedor} style={{ marginBottom: 14 }}>
              <View style={s.topo}>
                <View style={s.icone}>
                  <Ionicons name={g.id_fornecedor ? 'car' : 'help-circle'} size={22} color={colors.purple} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.forn} numberOfLines={2}>
                    {g.fornecedor}
                  </Text>
                  <Text style={s.sub}>
                    {g.itens.length} item(ns) · {formatarMoeda(g.custoTotal)}
                  </Text>
                </View>
              </View>
              {g.itens.map((i) => (
                <View key={i.id_produto} style={s.item}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.nome} numberOfLines={1}>
                      {i.nome}
                    </Text>
                    <Text style={s.sub}>
                      Tem {i.atual} · mínimo {i.minimo}
                    </Text>
                  </View>
                  <Badge text={`Comprar ${i.sugestao}`} tom={i.atual === 0 ? 'danger' : 'warning'} icon="add-circle-outline" />
                </View>
              ))}
              <Botao
                title="Dar entrada"
                icon="archive-outline"
                variant="soft"
                small
                block
                style={{ marginTop: 10 }}
                onPress={() => navigation.navigate('CadastroEstoque', { idProduto: g.itens[0].id_produto })}
              />
            </Card>
          ))}
        </Grade>
      )}
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  hero: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.purpleDark, borderRadius: 22, padding: 18, marginBottom: 10 },
  heroValor: { color: '#fff', fontSize: fs(18), fontWeight: '800' },
  heroSub: { color: 'rgba(255,255,255,0.82)', fontSize: fs(13), marginTop: 2 },
  explica: { fontSize: fs(13), color: c.textMuted, marginBottom: 14, lineHeight: fs(18) },
  topo: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  icone: { width: 44, height: 44, borderRadius: 14, backgroundColor: c.purpleLight, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  forn: { fontSize: fs(16), fontWeight: '800', color: c.text },
  sub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderTopWidth: 1, borderTopColor: c.borderLight, gap: 10 },
  nome: { fontSize: fs(14.5), fontWeight: '700', color: c.text },
});
