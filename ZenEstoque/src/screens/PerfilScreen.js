// Meu Perfil (perfil.php): dados do usuário logado e edição de nome,
// email e telefone.
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import AppLayout from '../components/AppLayout';
import { Card, SectionTitle, FormGroup, Input, BotaoSubmit, Botao, Avatar, Badge, InfoRow, AlertBanner, useAlerta } from '../components/ui';
import { useThemedStyles } from '../theme/ThemeContext';
import { useAuth } from '../context/AuthContext';
import UsuarioDao from '../dao/UsuarioDao';
import { voltar } from '../navigation/rotas';
import { apenasDigitos } from '../utils/formatar';

const formatarCpf = (cpf) => {
  const d = apenasDigitos(cpf);
  return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : d;
};

export default function PerfilScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { usuario, recarregar, sair } = useAuth();
  const [alerta, mostrarAlerta] = useAlerta();
  const [salvando, setSalvando] = useState(false);
  const [f, setF] = useState({ nome: '', email: '', telefone: '' });

  useEffect(() => {
    if (usuario) setF({ nome: usuario.nome || '', email: usuario.email || '', telefone: usuario.telefone || '' });
  }, [usuario]);

  const salvar = async () => {
    setSalvando(true);
    try {
      await UsuarioDao.updatePerfil(usuario.id_user, { ...f, foto: usuario.foto });
      await recarregar();
      mostrarAlerta('Usuario atualizado com sucesso!');
    } catch (e) {
      mostrarAlerta(e.message || 'Erro ao atualizar usuário.', 'danger');
    } finally {
      setSalvando(false);
    }
  };

  const sairDaConta = async () => {
    await sair();
    navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <AppLayout title="Meu Perfil" subtitle="Seus dados de acesso" onBack={() => voltar(navigation)}>
      <Card style={s.topo}>
        <Avatar nome={usuario?.nome} size={84} />
        <Text style={s.nome}>{usuario?.nome || 'Usuário'}</Text>
        <Text style={s.email}>{usuario?.email}</Text>
        <View style={{ marginTop: 10 }}>
          <Badge text={usuario?.cargo || 'Colaborador'} tom="purple" icon="briefcase-outline" />
        </View>
      </Card>

      <AlertBanner alerta={alerta} />

      <SectionTitle title="Editar dados" />
      <Card>
        <FormGroup label="Nome">
          <Input icon="person-outline" value={f.nome} onChangeText={(v) => setF({ ...f, nome: v })} placeholder="Seu nome" />
        </FormGroup>
        <FormGroup label="Email">
          <Input
            icon="mail-outline"
            value={f.email}
            onChangeText={(v) => setF({ ...f, email: v })}
            placeholder="seu@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </FormGroup>
        <FormGroup label="Telefone">
          <Input icon="call-outline" value={f.telefone} onChangeText={(v) => setF({ ...f, telefone: v })} placeholder="(00) 00000-0000" keyboardType="phone-pad" />
        </FormGroup>
        <BotaoSubmit title={salvando ? 'Salvando...' : 'Salvar Alterações'} onPress={salvar} disabled={salvando} />
      </Card>

      <SectionTitle title="Informações da conta" />
      <Card>
        <InfoRow icon="card-outline" label="CPF" value={formatarCpf(usuario?.cpf)} />
        <InfoRow icon="briefcase-outline" label="Cargo" value={usuario?.cargo} />
        <InfoRow icon="location-outline" label="Endereço" value={usuario?.endereco} />
      </Card>

      <Botao title="Sair da conta" icon="log-out-outline" variant="danger" block onPress={sairDaConta} style={{ marginTop: 16 }} />
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  topo: { alignItems: 'center', paddingVertical: 22, marginBottom: 6 },
  nome: { fontSize: fs(20), fontWeight: '800', color: c.text, marginTop: 12, textTransform: 'capitalize' },
  email: { fontSize: fs(13.5), color: c.textMuted, marginTop: 2 },
});
