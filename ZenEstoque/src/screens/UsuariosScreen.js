// Usuários (só administrador): libera cadastros pendentes, bloqueia acesso
// e define quem é administrador. No PHP isso era feito direto no banco.
import React, { useCallback, useState } from 'react';
import { View, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import AppLayout from '../components/AppLayout';
import { Card, Chips, Badge, Botao, Avatar, EmptyState, AlertBanner, useAlerta, Grade, StatCard } from '../components/ui';
import { useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import UsuarioDao, { STATUS, NIVEL, ehAdmin } from '../dao/UsuarioDao';
import { formatarData } from '../utils/formatar';
import { voltar } from '../navigation/rotas';

const SITUACAO = {
  [STATUS.ATIVO]: { texto: 'Ativo', tom: 'success', icone: 'checkmark-circle' },
  [STATUS.PENDENTE]: { texto: 'Aguardando liberação', tom: 'warning', icone: 'time' },
  [STATUS.BLOQUEADO]: { texto: 'Bloqueado', tom: 'danger', icone: 'lock-closed' },
};

const FILTROS = [
  { value: 'todos', label: 'Todos', icon: 'people' },
  { value: STATUS.PENDENTE, label: 'Pendentes', icon: 'time' },
  { value: STATUS.ATIVO, label: 'Ativos', icon: 'checkmark-circle' },
  { value: STATUS.BLOQUEADO, label: 'Bloqueados', icon: 'lock-closed' },
];

export default function UsuariosScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { usuario } = useAuth();
  const [lista, setLista] = useState([]);
  const [filtro, setFiltro] = useState('todos');
  const [alerta, mostrarAlerta] = useAlerta();
  const admin = ehAdmin(usuario);

  const carregar = useCallback(async () => setLista(await UsuarioDao.listar()), []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar])
  );

  const alterar = async (u, mudanca, mensagem) => {
    try {
      await UsuarioDao.alterarAcesso(usuario, u.id_user, mudanca);
      mostrarAlerta(mensagem);
      carregar();
    } catch (e) {
      mostrarAlerta(e.message, 'danger');
    }
  };

  if (!admin) {
    return (
      <AppLayout title="Usuários" subtitle="Acesso restrito" onBack={() => voltar(navigation)}>
        <Card>
          <EmptyState icon="lock-closed" titulo="Área do administrador" texto="Só o administrador libera cadastros e altera acessos." />
        </Card>
      </AppLayout>
    );
  }

  const conta = (st) => lista.filter((u) => Number(u.id_status) === st).length;
  const visiveis = filtro === 'todos' ? lista : lista.filter((u) => Number(u.id_status) === filtro);

  return (
    <AppLayout title="Usuários" subtitle="Liberação e níveis de acesso" onBack={() => voltar(navigation)} onRefresh={carregar}>
      <AlertBanner alerta={alerta} />

      <View style={s.stats}>
        <StatCard style={s.stat} icon="people" tom="purple" value={lista.length} label="Usuários" />
        <StatCard style={s.stat} icon="time" tom="warning" value={conta(STATUS.PENDENTE)} label="Pendentes" onPress={() => setFiltro(STATUS.PENDENTE)} />
        <StatCard style={s.stat} icon="shield-checkmark" tom="info" value={lista.filter(ehAdmin).length} label="Admins" />
      </View>

      <Chips options={FILTROS} value={filtro} onChange={setFiltro} style={{ marginBottom: 12 }} />

      {visiveis.length === 0 ? (
        <Card>
          <EmptyState icon="people-outline" titulo="Ninguém aqui" texto="Nenhum usuário nesta situação." />
        </Card>
      ) : (
        <Grade max={2}>
          {visiveis.map((u) => {
            const st = SITUACAO[Number(u.id_status)] || SITUACAO[STATUS.ATIVO];
            const eu = Number(u.id_user) === Number(usuario.id_user);
            const pendente = Number(u.id_status) === STATUS.PENDENTE;
            const bloqueado = Number(u.id_status) === STATUS.BLOQUEADO;
            return (
              <Card key={u.id_user} style={pendente ? s.cardPendente : null}>
                <View style={s.topo}>
                  <Avatar nome={u.nome} tom={ehAdmin(u) ? 'purple' : 'info'} />
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={s.nome} numberOfLines={1}>
                      {u.nome || 'Sem nome'}
                      {eu ? ' (você)' : ''}
                    </Text>
                    <Text style={s.sub} numberOfLines={1}>
                      {u.email}
                    </Text>
                  </View>
                </View>
                <View style={s.badges}>
                  <Badge text={st.texto} tom={st.tom} icon={st.icone} />
                  <Badge
                    text={ehAdmin(u) ? 'Administrador' : 'Operador'}
                    tom={ehAdmin(u) ? 'purple' : 'neutral'}
                    icon={ehAdmin(u) ? 'shield-checkmark' : 'person'}
                  />
                </View>
                {u.created_at ? <Text style={s.sub}>Cadastro em {formatarData(u.created_at)}</Text> : null}

                {!eu ? (
                  <View style={s.acoes}>
                    {pendente || bloqueado ? (
                      <Botao
                        small
                        variant="success"
                        icon="checkmark"
                        title={pendente ? 'Liberar' : 'Desbloquear'}
                        style={s.botao}
                        onPress={() => alterar(u, { id_status: STATUS.ATIVO }, `${u.nome} pode entrar no sistema.`)}
                      />
                    ) : (
                      <Botao
                        small
                        variant="outline-danger"
                        icon="lock-closed-outline"
                        title="Bloquear"
                        style={s.botao}
                        onPress={() => alterar(u, { id_status: STATUS.BLOQUEADO }, `Acesso de ${u.nome} bloqueado.`)}
                      />
                    )}
                    {pendente ? (
                      <Botao
                        small
                        variant="outline-danger"
                        icon="close"
                        title="Recusar"
                        style={s.botao}
                        onPress={() => alterar(u, { id_status: STATUS.BLOQUEADO }, `Cadastro de ${u.nome} recusado.`)}
                      />
                    ) : (
                      <Botao
                        small
                        variant="outline"
                        icon={ehAdmin(u) ? 'person-outline' : 'shield-checkmark-outline'}
                        title={ehAdmin(u) ? 'Tornar operador' : 'Tornar admin'}
                        style={s.botao}
                        onPress={() =>
                          alterar(
                            u,
                            { nivel_acesso: ehAdmin(u) ? NIVEL.OPERADOR : NIVEL.ADMIN },
                            `${u.nome} agora é ${ehAdmin(u) ? 'operador' : 'administrador'}.`
                          )
                        }
                      />
                    )}
                  </View>
                ) : null}
              </Card>
            );
          })}
        </Grade>
      )}

      <Text style={s.nota}>
        Operador vende com até 10% de desconto. Administrador pode dar até 50%, vender abaixo do custo, cancelar vendas e liberar usuários.
      </Text>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  stats: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  stat: { width: '32%' },
  cardPendente: { borderColor: c.warning, borderWidth: 1.5 },
  topo: { flexDirection: 'row', alignItems: 'center' },
  nome: { fontSize: fs(16), fontWeight: '800', color: c.text },
  sub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12, marginBottom: 6 },
  acoes: { flexDirection: 'row', gap: 8, marginTop: 12 },
  botao: { flex: 1 },
  nota: { fontSize: fs(12.5), color: c.textMuted, textAlign: 'center', marginTop: 8, lineHeight: 18 },
});
