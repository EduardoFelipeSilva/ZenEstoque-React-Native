// Formulário genérico de cadastro/edição de categoria, marca, tipo,
// período e local de armazenamento (as telas cadastro_*.php e editar_*.php).
import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, FormGroup, Input, BotaoSubmit, Botao, AlertBanner, useAlerta, useTom } from '../components/ui';
import { useThemedStyles } from '../theme/ThemeContext';
import { ENTIDADES } from '../config/entidades';
import { voltar, redirecionar } from '../navigation/rotas';
import { paraNumero } from '../utils/formatar';

export default function CadastroFormScreen({ navigation, route }) {
  const entidade = route.params?.entidade || 'categoria';
  const id = route.params?.id;
  const cfg = ENTIDADES[entidade];
  const editando = id !== undefined && id !== null;
  const s = useThemedStyles(estilos);
  const t = useTom()(cfg.tom);
  const [valores, setValores] = useState(() => Object.fromEntries(cfg.campos.map((c) => [c.key, ''])));
  const [salvando, setSalvando] = useState(false);
  const [alerta, mostrarAlerta] = useAlerta();

  useEffect(() => {
    if (!editando) return;
    (async () => {
      const atual = await cfg.dao.selectById(id);
      if (atual) {
        setValores(Object.fromEntries(cfg.campos.map((c) => [c.key, atual[c.key] == null ? '' : String(atual[c.key])])));
      }
    })();
  }, [cfg, id, editando]);

  const salvar = async () => {
    const faltando = cfg.campos.find((c) => c.obrigatorio && !String(valores[c.key] || '').trim());
    if (faltando) {
      mostrarAlerta(`Preencha o campo ${faltando.label}.`, 'danger');
      return;
    }
    const dados = Object.fromEntries(
      cfg.campos.map((c) => [c.key, c.numerico ? paraNumero(valores[c.key]) : String(valores[c.key] || '').trim()])
    );
    setSalvando(true);
    try {
      if (editando) {
        await cfg.dao.update(id, dados);
        redirecionar(navigation, 'Cadastros', { entidade }, 'update');
      } else {
        await cfg.dao.insert({ ...dados, ...(cfg.valoresNovos || {}) });
        redirecionar(navigation, 'Cadastros', { entidade }, 'sucesso');
      }
    } catch (e) {
      mostrarAlerta(editando ? cfg.form.erroEditar : cfg.form.erroNovo, 'danger');
      setSalvando(false);
    }
  };

  return (
    <AppLayout
      title={editando ? cfg.form.tituloEditar : cfg.form.tituloNovo}
      subtitle={cfg.lista.titulo}
      onBack={() => voltar(navigation)}
    >
      <Card>
        <View style={s.cabecalho}>
          <View style={[s.icone, { backgroundColor: t.fundo }]}>
            <Ionicons name={editando ? 'create' : cfg.icone} size={26} color={t.cor} />
          </View>
          <Text style={s.texto}>{editando ? cfg.form.subtituloEditar : cfg.form.subtituloNovo}</Text>
        </View>

        <AlertBanner alerta={alerta} />

        {cfg.campos.map((c) => (
          <FormGroup key={c.key} label={`${c.label}${c.obrigatorio ? ' *' : ''}`}>
            <Input
              icon={c.icone || (c.numerico ? 'speedometer-outline' : c.key === 'local' ? 'location-outline' : 'text-outline')}
              value={valores[c.key]}
              onChangeText={(v) => setValores((atual) => ({ ...atual, [c.key]: c.numerico ? v.replace(/[^0-9.,]/g, '') : v }))}
              placeholder={c.placeholder}
              keyboardType={c.teclado || (c.numerico ? 'numeric' : 'default')}
              autoCapitalize={c.teclado === 'email-address' ? 'none' : 'sentences'}
              returnKeyType="done"
              onSubmitEditing={salvar}
            />
          </FormGroup>
        ))}

        <BotaoSubmit
          title={salvando ? 'Salvando...' : editando ? cfg.form.botaoEditar : cfg.form.botaoNovo}
          onPress={salvar}
          disabled={salvando}
        />
        <Botao title="Cancelar" variant="secondary" block onPress={() => voltar(navigation)} style={{ marginTop: 10 }} />
      </Card>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  cabecalho: { alignItems: 'center', marginBottom: 18 },
  icone: { width: 60, height: 60, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  texto: { fontSize: fs(14), color: c.textSecondary, textAlign: 'center', lineHeight: fs(20) },
});
