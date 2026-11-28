// Central de Ajuda (ajuda.php): os quatro passos do atendimento, perguntas
// frequentes que abrem e fecham, e o botão "Saiba mais".
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, LayoutAnimation } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppLayout from '../components/AppLayout';
import { Card, SectionTitle, Botao, ModalDialog, useTom } from '../components/ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { voltar, irPara } from '../navigation/rotas';

const PASSOS = [
  {
    icone: 'call',
    tom: 'purple',
    titulo: 'Contate-nos',
    texto: 'Aqui você pode descrever um problema e receber ajuda para resolvê-lo com facilidade.',
  },
  {
    icone: 'create',
    tom: 'info',
    titulo: 'Descreva o problema',
    texto: 'Descreva claramente o problema encontrado, incluindo etapas, erros e detalhes para agilizar a solução.',
  },
  {
    icone: 'construct',
    tom: 'warning',
    titulo: 'Obtenha ajuda',
    texto: 'Nossa equipe recebe sua solicitação e fornece orientações passo a passo para resolver o que for necessário.',
  },
  {
    icone: 'checkmark-done',
    tom: 'success',
    titulo: 'Feito!',
    sub: 'Problemas Resolvidos',
    texto: 'Seu problema foi registrado e encaminhado. Estamos trabalhando para garantir que tudo funcione corretamente.',
  },
];

const PERGUNTAS = [
  {
    p: 'Como cadastro um produto?',
    r: 'Vá em Produtos e toque no botão "Novo", depois em "Produto". Preencha nome, preço e custo — o lucro e a margem aparecem na hora.',
  },
  {
    p: 'Como coloco um produto no estoque?',
    r: 'Na tela de Produtos, toque em "Estoque" no cartão do produto, escolha o local de armazenamento e a quantidade.',
  },
  {
    p: 'Como registro uma venda?',
    r: 'Na tela de Estoque, toque em "Saída" no item vendido, informe a quantidade e o período. A venda aparece na tela de Vendas.',
  },
  {
    p: 'Por que não consigo excluir um cadastro?',
    r: 'Itens que estão em uso (por exemplo, uma categoria ligada a produtos) não podem ser excluídos, igual ao sistema web.',
  },
  {
    p: 'Como ativo o tema escuro?',
    r: 'Toque na sua foto no canto superior direito e ligue "Tema escuro" em Configurações. Ali também dá para aumentar a fonte.',
  },
];

export default function AjudaScreen({ navigation }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const tom = useTom();
  const [aberta, setAberta] = useState(null);
  const [saibaMais, setSaibaMais] = useState(false);

  const alternar = (i) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setAberta((atual) => (atual === i ? null : i));
  };

  return (
    <AppLayout title="Central de Ajuda" subtitle="Estamos aqui para ajudar" onBack={() => voltar(navigation)}>
      <View style={s.hero}>
        <Ionicons name="help-buoy" size={40} color="#fff" />
        <View style={{ flex: 1, marginLeft: 14 }}>
          <Text style={s.heroTitulo}>Como podemos ajudar?</Text>
          <Text style={s.heroTexto}>Veja como funciona o atendimento e as dúvidas mais comuns.</Text>
        </View>
      </View>

      <SectionTitle title="Como funciona" />
      <Card>
        {PASSOS.map((passo, i) => {
          const t = tom(passo.tom);
          const ultimo = i === PASSOS.length - 1;
          return (
            <View key={passo.titulo} style={s.passo}>
              <View style={s.trilho}>
                <View style={[s.passoIcone, { backgroundColor: t.fundo }]}>
                  <Ionicons name={passo.icone} size={22} color={t.cor} />
                </View>
                {!ultimo ? <View style={s.linha} /> : null}
              </View>
              <View style={[s.passoCorpo, !ultimo && { paddingBottom: 18 }]}>
                <Text style={s.passoNum}>Passo {i + 1}</Text>
                <Text style={s.passoTitulo}>
                  {passo.titulo}
                  {passo.sub ? <Text style={s.passoSub}>  {passo.sub}</Text> : null}
                </Text>
                <Text style={s.passoTexto}>{passo.texto}</Text>
              </View>
            </View>
          );
        })}
        <Botao title="Saiba mais" icon="information-circle-outline" variant="soft" block onPress={() => setSaibaMais(true)} style={{ marginTop: 16 }} />
      </Card>

      <SectionTitle title="Perguntas frequentes" />
      <Card style={{ paddingVertical: 4 }}>
        {PERGUNTAS.map((item, i) => (
          <View key={item.p} style={i > 0 && s.faqBorda}>
            <TouchableOpacity style={s.faqTopo} onPress={() => alternar(i)} activeOpacity={0.7}>
              <Text style={s.faqP}>{item.p}</Text>
              <Ionicons name={aberta === i ? 'chevron-up' : 'chevron-down'} size={18} color={colors.purple} />
            </TouchableOpacity>
            {aberta === i ? <Text style={s.faqR}>{item.r}</Text> : null}
          </View>
        ))}
      </Card>

      <ModalDialog
        visible={saibaMais}
        onClose={() => setSaibaMais(false)}
        icon="information-circle"
        title="Sobre o ZenEstoque"
        subtitle="Controle de estoque simples, no celular"
        footer={<Botao title="Entendi" block onPress={() => setSaibaMais(false)} />}
      >
        <Text style={s.modalTexto}>
          O app usa as mesmas regras do sistema web: produtos, estoque por local de armazenamento, vendas por
          período e cadastros auxiliares. Os dados ficam salvos no próprio aparelho.
        </Text>
        <Botao
          title="Ir para o início"
          icon="home-outline"
          variant="secondary"
          block
          onPress={() => {
            setSaibaMais(false);
            irPara(navigation, 'Home');
          }}
          style={{ marginTop: 14 }}
        />
      </ModalDialog>
    </AppLayout>
  );
}

const estilos = ({ colors: c, fs }) => ({
  hero: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.purpleDark, borderRadius: 22, padding: 20, marginBottom: 14 },
  heroTitulo: { color: '#fff', fontSize: fs(18), fontWeight: '800' },
  heroTexto: { color: 'rgba(255,255,255,0.82)', fontSize: fs(13), marginTop: 4, lineHeight: fs(18) },
  passo: { flexDirection: 'row' },
  trilho: { alignItems: 'center', marginRight: 14 },
  passoIcone: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  linha: { flex: 1, width: 2, backgroundColor: c.border, marginVertical: 4 },
  passoCorpo: { flex: 1 },
  passoNum: { fontSize: fs(11), fontWeight: '800', color: c.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  passoTitulo: { fontSize: fs(16), fontWeight: '800', color: c.text, marginTop: 2 },
  passoSub: { fontSize: fs(12.5), fontWeight: '600', color: c.success },
  passoTexto: { fontSize: fs(13.5), color: c.textSecondary, marginTop: 4, lineHeight: fs(19) },
  faqBorda: { borderTopWidth: 1, borderTopColor: c.borderLight },
  faqTopo: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  faqP: { flex: 1, fontSize: fs(14.5), fontWeight: '700', color: c.text, marginRight: 8 },
  faqR: { fontSize: fs(13.5), color: c.textSecondary, lineHeight: fs(19), paddingBottom: 14 },
  modalTexto: { fontSize: fs(14), color: c.textSecondary, lineHeight: fs(20) },
});
