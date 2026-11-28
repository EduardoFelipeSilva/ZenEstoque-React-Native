// Recibo de um pedido do caixa: itens, totais, pagamento e troco.
// O administrador pode cancelar a venda daqui (o estoque volta).
import React, { useState } from 'react';
import { View, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ModalDialog, Botao, Badge, LinhaValor, Input, FormGroup } from './ui';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';
import { formatarMoeda, formatarDataHora, formatarData } from '../utils/formatar';

export default function Recibo({ pedido, visible, onClose, podeCancelar, onCancelar, rodape }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const [cancelando, setCancelando] = useState(false);
  const [motivo, setMotivo] = useState('');
  if (!pedido) return null;
  const cancelado = pedido.status === 'cancelado';

  const fechar = () => {
    setCancelando(false);
    setMotivo('');
    onClose();
  };

  return (
    <ModalDialog
      visible={visible}
      onClose={fechar}
      tom={cancelado ? 'danger' : 'success'}
      icon={cancelado ? 'close-circle' : 'receipt'}
      title={`Pedido #${pedido.id_pedido}`}
      subtitle={pedido.created_at ? formatarDataHora(pedido.created_at) : formatarData(pedido.data_pedido)}
      footer={
        cancelando ? (
          <>
            <Botao title="Voltar" variant="secondary" style={{ flex: 1 }} onPress={() => setCancelando(false)} />
            <Botao
              title="Confirmar cancelamento"
              variant="danger"
              icon="close-circle-outline"
              style={{ flex: 1.6, marginLeft: 10 }}
              onPress={async () => {
                await onCancelar(motivo);
                setCancelando(false);
                setMotivo('');
              }}
            />
          </>
        ) : (
          rodape || (
            <>
              {podeCancelar && !cancelado ? (
                <Botao title="Cancelar venda" variant="secondary" icon="arrow-undo-outline" textStyle={{ color: colors.danger }} style={{ flex: 1 }} onPress={() => setCancelando(true)} />
              ) : null}
              <Botao title="Fechar" style={{ flex: 1, marginLeft: podeCancelar && !cancelado ? 10 : 0 }} onPress={fechar} />
            </>
          )
        )
      }
    >
      {cancelado ? (
        <View style={s.aviso}>
          <Ionicons name="alert-circle" size={18} color={colors.danger} />
          <Text style={s.avisoTxt}>
            Venda cancelada{pedido.motivo_cancelamento ? `: ${pedido.motivo_cancelamento}` : ''}. O estoque foi devolvido.
          </Text>
        </View>
      ) : null}

      <View style={s.badges}>
        {pedido.forma_pagamento ? <Badge text={pedido.forma_pagamento} tom="success" icon="card-outline" /> : null}
        {pedido.periodo ? <Badge text={pedido.periodo} tom="info" icon="time-outline" /> : null}
        {pedido.usuario ? <Badge text={pedido.usuario} tom="neutral" icon="person-outline" /> : null}
      </View>

      <View style={s.itens}>
        {pedido.itens.map((i) => (
          <View key={i.id_produto} style={s.item}>
            <View style={{ flex: 1 }}>
              <Text style={s.itemNome} numberOfLines={2}>
                {i.produto}
              </Text>
              <Text style={s.itemSub}>
                {i.quantidade} × {formatarMoeda(i.valor_unitario)}
              </Text>
              {i.promocao_pct ? (
                <Text style={[s.itemSub, { color: colors.success, fontWeight: '700' }]}>Promoção de validade −{i.promocao_pct}%</Text>
              ) : null}
            </View>
            <Text style={[s.itemTotal, cancelado && s.riscado]}>{formatarMoeda(i.valor_total)}</Text>
          </View>
        ))}
      </View>

      <View style={s.totais}>
        <LinhaValor label="Subtotal" valor={formatarMoeda(pedido.subtotal + (pedido.economia_promocao || 0))} />
        {pedido.economia_promocao > 0 ? (
          <LinhaValor label="Promoção de validade" valor={`− ${formatarMoeda(pedido.economia_promocao)}`} cor={colors.success} />
        ) : null}
        {pedido.desconto > 0 ? <LinhaValor label="Desconto" valor={`− ${formatarMoeda(pedido.desconto)}`} cor={colors.danger} /> : null}
        <LinhaValor label="Total" valor={formatarMoeda(pedido.total)} forte />
        {pedido.valor_recebido != null ? (
          <>
            <LinhaValor label="Recebido" valor={formatarMoeda(pedido.valor_recebido)} />
            <LinhaValor label="Troco" valor={formatarMoeda(pedido.troco)} cor={colors.success} />
          </>
        ) : null}
      </View>

      {cancelando ? (
        <FormGroup label="Motivo do cancelamento">
          <Input icon="chatbox-outline" value={motivo} onChangeText={setMotivo} placeholder="Ex.: cliente desistiu" />
        </FormGroup>
      ) : null}
    </ModalDialog>
  );
}

const estilos = ({ colors: c, fs }) => ({
  aviso: { flexDirection: 'row', gap: 8, backgroundColor: c.dangerLight, borderRadius: 12, padding: 12, marginBottom: 12, alignItems: 'center' },
  avisoTxt: { flex: 1, fontSize: fs(13), color: c.dangerText },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  itens: { borderTopWidth: 1, borderBottomWidth: 1, borderColor: c.borderLight, borderStyle: 'dashed', paddingVertical: 6 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7 },
  itemNome: { fontSize: fs(14.5), fontWeight: '700', color: c.text },
  itemSub: { fontSize: fs(12.5), color: c.textMuted, marginTop: 1 },
  itemTotal: { fontSize: fs(14.5), fontWeight: '800', color: c.text, marginLeft: 10 },
  riscado: { textDecorationLine: 'line-through', color: c.textMuted },
  totais: { paddingTop: 10, marginBottom: 6 },
});
