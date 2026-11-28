// Kit visual do app: cartões, botões, busca, filtros, modais, formulários.
import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
  FlatList,
  Animated,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';

// Cores de cada "tom" (fundo suave + cor forte)
export const useTom = () => {
  const { colors: c } = useTheme();
  return (tom) =>
    ({
      purple: { cor: c.purple, fundo: c.purpleLight },
      success: { cor: c.success, fundo: c.successLight },
      danger: { cor: c.danger, fundo: c.dangerLight },
      warning: { cor: c.warning, fundo: c.warningLight },
      info: { cor: c.info, fundo: c.infoLight },
      neutral: { cor: c.textSecondary, fundo: c.backgroundAlt },
    }[tom] || { cor: c.purple, fundo: c.purpleLight });
};

// ---------------------------------------------------------------------------
// Layout responsivo: celular (1 coluna), tablet (2) e telas largas (3)
// ---------------------------------------------------------------------------
export const LARGURA_MAXIMA = 1100;

export const useLayout = () => {
  const { width } = useWindowDimensions();
  const util = Math.min(width, LARGURA_MAXIMA) - 32;
  return {
    largura: width,
    tablet: width >= 700,
    colunas: width >= 1050 ? 3 : width >= 700 ? 2 : 1,
    util,
  };
};

// Distribui os filhos em colunas conforme a largura da tela.
// "max" limita o número de colunas (ex.: listas de no máximo 2).
export function Grade({ children, max = 3, espaco = 12 }) {
  const { colunas } = useLayout();
  const n = Math.max(1, Math.min(colunas, max));
  const itens = React.Children.toArray(children).filter(Boolean);
  if (n === 1) return <>{itens}</>;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -espaco / 2 }}>
      {itens.map((filho, i) => (
        <View key={filho.key ?? i} style={{ width: `${100 / n}%`, paddingHorizontal: espaco / 2 }}>
          {filho}
        </View>
      ))}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Cartão
// ---------------------------------------------------------------------------
export function Card({ children, style, onPress }) {
  const s = useThemedStyles(estilos);
  if (onPress) {
    return (
      <TouchableOpacity style={[s.card, style]} onPress={onPress} activeOpacity={0.85}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[s.card, style]}>{children}</View>;
}

export function SectionTitle({ title, action, onAction, style }) {
  const s = useThemedStyles(estilos);
  return (
    <View style={[s.sectionTitleRow, style]}>
      <Text style={s.sectionTitle}>{title}</Text>
      {action ? (
        <TouchableOpacity onPress={onAction} hitSlop={8}>
          <Text style={s.sectionAction}>{action}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Botões
// ---------------------------------------------------------------------------
export function Botao({ title, onPress, variant = 'purple', icon, style, textStyle, disabled, small, block }) {
  const s = useThemedStyles(estilos);
  const { colors: c } = useTheme();
  const v = {
    purple: { bg: c.purple, fg: '#fff', borda: c.purple },
    success: { bg: c.success, fg: '#fff', borda: c.success },
    danger: { bg: c.danger, fg: '#fff', borda: c.danger },
    secondary: { bg: c.secondaryBtn, fg: c.secondaryText, borda: c.secondaryBtn },
    outline: { bg: 'transparent', fg: c.purple, borda: c.purple },
    'outline-danger': { bg: 'transparent', fg: c.danger, borda: c.danger },
    soft: { bg: c.purpleLight, fg: c.purple, borda: c.purpleLight },
    submit: { bg: c.purple, fg: '#fff', borda: c.purple },
  }[variant] || { bg: c.purple, fg: '#fff', borda: c.purple };
  return (
    <TouchableOpacity
      style={[
        s.btn,
        small && s.btnSmall,
        block && { alignSelf: 'stretch' },
        { backgroundColor: v.bg, borderColor: v.borda },
        disabled && { opacity: 0.55 },
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
    >
      {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={(textStyle && textStyle.color) || v.fg} style={title ? { marginRight: 6 } : null} /> : null}
      {title ? <Text style={[s.btnText, small && s.btnTextSmall, { color: v.fg }, textStyle]}>{title}</Text> : null}
    </TouchableOpacity>
  );
}

export function BotaoSubmit({ title, onPress, disabled, icon = 'checkmark-circle-outline' }) {
  const s = useThemedStyles(estilos);
  return (
    <View style={s.formActions}>
      <Botao title={title} icon={icon} onPress={onPress} disabled={disabled} block style={s.btnSubmit} textStyle={s.btnSubmitText} />
    </View>
  );
}

// Botão redondo só com ícone (ações dentro dos cartões)
export function IconButton({ name, tom = 'neutral', onPress, label, size = 38 }) {
  const t = useTom()(tom);
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel={label}
      hitSlop={6}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2.6,
        backgroundColor: t.fundo,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Ionicons name={name} size={size * 0.5} color={t.cor} />
    </TouchableOpacity>
  );
}

// Botão flutuante "+"
export function Fab({ icon = 'add', onPress, label }) {
  const s = useThemedStyles(estilos);
  return (
    <TouchableOpacity style={s.fab} onPress={onPress} accessibilityLabel={label} activeOpacity={0.85}>
      <Ionicons name={icon} size={24} color="#fff" />
      {label ? <Text style={s.fabText}>{label}</Text> : null}
    </TouchableOpacity>
  );
}

// Grupo de opções em "pílulas" (escolha única)
export function Chips({ options, value, onChange, style }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, style]}>
      {options.map((o) => {
        const ativo = String(o.value) === String(value);
        return (
          <TouchableOpacity
            key={String(o.value)}
            style={[s.chipOpcao, ativo && s.chipOpcaoAtiva]}
            onPress={() => onChange(o.value)}
            accessibilityState={{ selected: ativo }}
          >
            {o.icon ? <Ionicons name={o.icon} size={16} color={ativo ? '#fff' : colors.textSecondary} /> : null}
            <Text style={[s.chipOpcaoTxt, ativo && { color: '#fff' }]}>{o.label}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// Linha de valor (subtotal, desconto, total...)
export function LinhaValor({ label, valor, forte, cor }) {
  const s = useThemedStyles(estilos);
  return (
    <View style={s.linhaValor}>
      <Text style={[s.linhaValorLabel, forte && s.linhaValorForte]}>{label}</Text>
      <Text style={[s.linhaValorNum, forte && s.linhaValorForte, cor && { color: cor }]}>{valor}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Etiquetas, indicadores e barras
// ---------------------------------------------------------------------------
export function Badge({ text, tom = 'purple', icon }) {
  const s = useThemedStyles(estilos);
  const t = useTom()(tom);
  return (
    <View style={[s.badge, { backgroundColor: t.fundo }]}>
      {icon ? <Ionicons name={icon} size={12} color={t.cor} style={{ marginRight: 4 }} /> : null}
      <Text style={[s.badgeText, { color: t.cor }]} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

export function StatCard({ icon, label, value, tom = 'purple', style, onPress }) {
  const s = useThemedStyles(estilos);
  const t = useTom()(tom);
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={[s.stat, style]} onPress={onPress} activeOpacity={0.85}>
      <View style={[s.statIcon, { backgroundColor: t.fundo }]}>
        <Ionicons name={icon} size={22} color={t.cor} />
      </View>
      <Text style={s.statValue} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={s.statLabel} numberOfLines={2}>
        {label}
      </Text>
    </Wrapper>
  );
}

export function ProgressBar({ valor, maximo, tom }) {
  const s = useThemedStyles(estilos);
  const pct = maximo > 0 ? Math.max(0, Math.min(1, valor / maximo)) : 0;
  const tomFinal = tom || (pct < 0.25 ? 'danger' : pct < 0.5 ? 'warning' : 'success');
  const t = useTom()(tomFinal);
  return (
    <View style={[s.progress, { backgroundColor: t.fundo }]}>
      <View style={[s.progressFill, { width: `${Math.round(pct * 100)}%`, backgroundColor: t.cor }]} />
    </View>
  );
}

export function Avatar({ nome, size = 44, tom = 'purple' }) {
  const t = useTom()(tom);
  const iniciais = String(nome || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: t.fundo,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: t.cor, fontWeight: '700', fontSize: size * 0.38 }}>{iniciais}</Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Busca e filtros
// ---------------------------------------------------------------------------
export function SearchBox({ value, onChangeText, placeholder = 'Pesquisar', onSubmit }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <View style={s.searchBox}>
      <Ionicons name="search" size={19} color={colors.textMuted} />
      <TextInput
        style={s.searchInput}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        autoCorrect={false}
        returnKeyType="search"
        onSubmitEditing={onSubmit}
      />
      {value ? (
        <TouchableOpacity onPress={() => onChangeText('')} accessibilityLabel="Limpar busca" hitSlop={8}>
          <Ionicons name="close-circle" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

// Chips de ordenação + botão que alterna crescente/decrescente
export function SortBar({ options, value, onChange, ordem, onToggleOrdem, rotulosOrdem = { DESC: 'Desc', ASC: 'Asc' } }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <View style={s.sortBar}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.chips}>
        {options.map((o) => {
          const ativo = o.value === value;
          return (
            <TouchableOpacity
              key={o.value}
              style={[s.chip, ativo && s.chipActive]}
              onPress={() => onChange(o.value)}
            >
              <Text style={[s.chipText, ativo && s.chipTextActive]}>{o.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
      <TouchableOpacity style={s.orderBtn} onPress={onToggleOrdem} accessibilityLabel="Inverter ordem">
        <Ionicons name={ordem === 'ASC' ? 'arrow-up' : 'arrow-down'} size={16} color={colors.purple} />
        <Text style={s.orderText}>{rotulosOrdem[ordem]}</Text>
      </TouchableOpacity>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Select (lista que sobe de baixo)
// ---------------------------------------------------------------------------
export function Select({ value, options, onChange, placeholder = 'Selecione', style, icon }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const [aberto, setAberto] = useState(false);
  const atual = options.find((o) => String(o.value) === String(value));

  return (
    <>
      <TouchableOpacity style={[s.select, style]} onPress={() => setAberto(true)} activeOpacity={0.8}>
        {icon ? <Ionicons name={icon} size={18} color={colors.textMuted} style={{ marginRight: 10 }} /> : null}
        <Text style={[s.selectText, !atual && { color: colors.textMuted }]} numberOfLines={1}>
          {atual ? atual.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </TouchableOpacity>

      <Modal visible={aberto} transparent animationType="slide" onRequestClose={() => setAberto(false)}>
        <Pressable style={s.sheetOverlay} onPress={() => setAberto(false)}>
          <Pressable style={s.sheet} onPress={() => {}}>
            <View style={s.sheetHandle} />
            <Text style={s.sheetTitle}>{placeholder}</Text>
            <FlatList
              data={options}
              keyExtractor={(o) => String(o.value)}
              renderItem={({ item }) => {
                const ativo = String(item.value) === String(value);
                return (
                  <TouchableOpacity
                    style={[s.option, ativo && s.optionActive]}
                    onPress={() => {
                      setAberto(false);
                      onChange(item.value);
                    }}
                  >
                    <Text style={[s.optionText, ativo && { color: colors.purple, fontWeight: '700' }]}>{item.label}</Text>
                    {ativo ? <Ionicons name="checkmark-circle" size={20} color={colors.purple} /> : null}
                  </TouchableOpacity>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

// ---------------------------------------------------------------------------
// Estados vazios, paginação e alertas
// ---------------------------------------------------------------------------
export function EmptyState({ titulo, texto, icon = 'search' }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <View style={s.empty}>
      <View style={s.emptyIcon}>
        <Ionicons name={icon} size={34} color={colors.purple} />
      </View>
      <Text style={s.emptyTitle}>{titulo}</Text>
      {texto ? <Text style={s.emptyText}>{texto}</Text> : null}
    </View>
  );
}

export function Pagination({ pagina, totalPaginas, onChange, total }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  if (totalPaginas <= 1) {
    return total !== undefined ? <Text style={s.paginationInfoCenter}>{total} registro(s)</Text> : null;
  }
  return (
    <View style={s.pagination}>
      <TouchableOpacity
        style={[s.pageNav, pagina <= 1 && { opacity: 0.35 }]}
        disabled={pagina <= 1}
        onPress={() => onChange(pagina - 1)}
        accessibilityLabel="Página anterior"
      >
        <Ionicons name="chevron-back" size={18} color={colors.purple} />
      </TouchableOpacity>
      <View style={{ alignItems: 'center' }}>
        <Text style={s.paginationInfo}>
          Página <Text style={s.paginationStrong}>{pagina}</Text> de {totalPaginas}
        </Text>
        {total !== undefined ? <Text style={s.paginationSub}>{total} registro(s)</Text> : null}
      </View>
      <TouchableOpacity
        style={[s.pageNav, pagina >= totalPaginas && { opacity: 0.35 }]}
        disabled={pagina >= totalPaginas}
        onPress={() => onChange(pagina + 1)}
        accessibilityLabel="Próxima página"
      >
        <Ionicons name="chevron-forward" size={18} color={colors.purple} />
      </TouchableOpacity>
    </View>
  );
}

export function AlertBanner({ alerta }) {
  const s = useThemedStyles(estilos);
  const tom = useTom()(alerta && alerta.tipo === 'danger' ? 'danger' : 'success');
  if (!alerta) return null;
  const sucesso = alerta.tipo !== 'danger';
  return (
    <View style={[s.alert, { backgroundColor: tom.fundo }]}>
      <Ionicons name={sucesso ? 'checkmark-circle' : 'alert-circle'} size={20} color={tom.cor} />
      <Text style={[s.alertText, { color: tom.cor }]}>{alerta.texto}</Text>
    </View>
  );
}

// Guarda um alerta e o remove depois de 3 segundos
export function useAlerta() {
  const [alerta, setAlerta] = useState(null);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);
  const mostrar = (texto, tipo = 'success') => {
    clearTimeout(timer.current);
    setAlerta({ texto, tipo });
    timer.current = setTimeout(() => setAlerta(null), 3500);
  };
  return [alerta, mostrar];
}

// ---------------------------------------------------------------------------
// Modais
// ---------------------------------------------------------------------------
export function ModalDialog({ visible, onClose, tom = 'purple', icon, title, subtitle, children, footer }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const t = useTom()(tom);
  const { height } = useWindowDimensions();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={s.overlay} onPress={onClose}>
        <Pressable style={s.modalContent} onPress={() => {}}>
          <View style={s.modalHeader}>
            {icon ? (
              <View style={[s.modalIcon, { backgroundColor: t.fundo }]}>
                <Ionicons name={icon} size={24} color={t.cor} />
              </View>
            ) : null}
            <View style={{ flex: 1 }}>
              <Text style={s.modalTitle}>{title}</Text>
              {subtitle ? <Text style={s.modalSubtitle}>{subtitle}</Text> : null}
            </View>
            <TouchableOpacity onPress={onClose} hitSlop={10} accessibilityLabel="Fechar" style={s.modalClose}>
              <Ionicons name="close" size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView style={{ maxHeight: Math.max(300, Math.min(640, height - 250)) }} keyboardShouldPersistTaps="handled">
            <View style={s.modalBody}>{children}</View>
          </ScrollView>
          {footer ? <View style={s.modalFooter}>{footer}</View> : null}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

export function DeleteModal({ visible, onClose, onConfirm, titulo, pergunta, rotulo, nome, botao = 'Sim, excluir' }) {
  const s = useThemedStyles(estilos);
  return (
    <ModalDialog
      visible={visible}
      onClose={onClose}
      tom="danger"
      icon="trash-outline"
      title={titulo}
      footer={
        <>
          <Botao title="Cancelar" variant="secondary" onPress={onClose} style={{ flex: 1 }} />
          <Botao title={botao} variant="danger" icon="trash-outline" onPress={onConfirm} style={{ flex: 1, marginLeft: 10 }} />
        </>
      }
    >
      <Text style={s.deleteQuestion}>{pergunta}</Text>
      <View style={s.deleteBox}>
        <Text style={s.deleteLabel}>{rotulo}</Text>
        <Text style={s.deleteName}>{nome}</Text>
      </View>
      <Text style={s.deleteHint}>Essa ação não pode ser desfeita.</Text>
    </ModalDialog>
  );
}

export function SuccessToast({ texto, onHide }) {
  const s = useThemedStyles(estilos);
  const escala = useRef(new Animated.Value(0.8)).current;
  useEffect(() => {
    if (!texto) return undefined;
    escala.setValue(0.8);
    Animated.spring(escala, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
    const t = setTimeout(onHide, 2000);
    return () => clearTimeout(t);
  }, [texto, onHide, escala]);
  return (
    <Modal visible={!!texto} transparent animationType="fade" onRequestClose={onHide}>
      <Pressable style={s.overlay} onPress={onHide}>
        <Animated.View style={[s.swal, { transform: [{ scale: escala }] }]}>
          <View style={s.swalIcon}>
            <Ionicons name="checkmark" size={40} color="#fff" />
          </View>
          <Text style={s.swalTitle}>Sucesso!</Text>
          <Text style={s.swalText}>{texto}</Text>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Formulários
// ---------------------------------------------------------------------------
export function FormGroup({ label, children, hint }) {
  const s = useThemedStyles(estilos);
  return (
    <View style={s.formGroup}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      {children}
      {hint ? <Text style={s.hint}>{hint}</Text> : null}
    </View>
  );
}

export function Input({ style, multiline, editable = true, icon, prefixo, ...props }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const [foco, setFoco] = useState(false);
  return (
    <View style={[s.inputWrap, multiline && s.textareaWrap, foco && s.inputFocus, !editable && s.inputReadonly, style]}>
      {icon ? <Ionicons name={icon} size={18} color={foco ? colors.purple : colors.textMuted} style={s.inputIcon} /> : null}
      {prefixo ? <Text style={s.prefixo}>{prefixo}</Text> : null}
      <TextInput
        style={[s.input, multiline && s.textarea]}
        placeholderTextColor={colors.textMuted}
        multiline={multiline}
        editable={editable}
        textAlignVertical={multiline ? 'top' : 'center'}
        {...props}
        onFocus={(e) => {
          setFoco(true);
          props.onFocus && props.onFocus(e);
        }}
        onBlur={(e) => {
          setFoco(false);
          props.onBlur && props.onBlur(e);
        }}
      />
    </View>
  );
}

// Campo numérico com botões − e + (quantidades)
export function Stepper({ value, onChange, min = 0 }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const n = parseInt(value, 10) || 0;
  return (
    <View style={s.stepper}>
      <TouchableOpacity style={s.stepBtn} onPress={() => onChange(String(Math.max(min, n - 1)))} accessibilityLabel="Diminuir">
        <Ionicons name="remove" size={20} color={colors.purple} />
      </TouchableOpacity>
      <TextInput
        style={s.stepInput}
        value={String(value ?? '')}
        onChangeText={(v) => onChange(v.replace(/[^0-9]/g, ''))}
        keyboardType="number-pad"
        placeholder="0"
        placeholderTextColor={colors.textMuted}
      />
      <TouchableOpacity style={s.stepBtn} onPress={() => onChange(String(n + 1))} accessibilityLabel="Aumentar">
        <Ionicons name="add" size={20} color={colors.purple} />
      </TouchableOpacity>
    </View>
  );
}

export function InfoRow({ icon, label, value, forte }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  return (
    <View style={s.infoRow}>
      {icon ? <Ionicons name={icon} size={16} color={colors.textMuted} style={{ marginRight: 8 }} /> : null}
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={[s.infoValue, forte && { color: colors.purple, fontWeight: '800' }]} numberOfLines={2}>
        {value === null || value === undefined || value === '' ? '—' : String(value)}
      </Text>
    </View>
  );
}

// ---------------------------------------------------------------------------
const sombra = (c, nivel = 1) => ({
  shadowColor: c.shadow,
  shadowOpacity: 0.06 * nivel,
  shadowRadius: 10 * nivel,
  shadowOffset: { width: 0, height: 4 * nivel },
  elevation: 2 * nivel,
});

const estilos = ({ colors: c, fs }) => ({
  chipOpcao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: c.field,
    borderWidth: 1,
    borderColor: c.border,
  },
  chipOpcaoAtiva: { backgroundColor: c.purple, borderColor: c.purple },
  chipOpcaoTxt: { fontSize: fs(13.5), fontWeight: '700', color: c.textSecondary },
  linhaValor: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 4 },
  linhaValorLabel: { fontSize: fs(14), color: c.textSecondary },
  linhaValorNum: { fontSize: fs(14.5), color: c.text, fontWeight: '700' },
  linhaValorForte: { fontSize: fs(18), fontWeight: '800', color: c.text },
  card: {
    backgroundColor: c.card,
    padding: 16,
    borderRadius: 18,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: c.borderLight,
    ...sombra(c),
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, marginTop: 6 },
  sectionTitle: { fontSize: fs(17), fontWeight: '800', color: c.text },
  sectionAction: { fontSize: fs(14), fontWeight: '700', color: c.purple },

  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1.5,
  },
  btnSmall: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 12 },
  btnText: { fontSize: fs(15), fontWeight: '700' },
  btnTextSmall: { fontSize: fs(13) },
  formActions: { paddingTop: 8 },
  btnSubmit: { paddingVertical: 15, borderRadius: 16, ...sombra(c, 1.5) },
  btnSubmitText: { fontSize: fs(16), fontWeight: '800' },

  fab: {
    position: 'absolute',
    right: 18,
    bottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.purple,
    borderRadius: 30,
    paddingVertical: 14,
    paddingHorizontal: 18,
    shadowColor: c.purple,
    shadowOpacity: 0.4,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  fabText: { color: '#fff', fontWeight: '800', fontSize: fs(15), marginLeft: 6 },

  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    maxWidth: 170,
  },
  badgeText: { fontSize: fs(12), fontWeight: '700' },

  stat: {
    backgroundColor: c.card,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: c.borderLight,
    ...sombra(c),
  },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  statValue: { fontSize: fs(21), fontWeight: '800', color: c.text },
  statLabel: { fontSize: fs(12.5), color: c.textMuted, marginTop: 2, fontWeight: '600' },

  progress: { height: 8, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: 4 },

  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.card,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: c.border,
    ...sombra(c),
  },
  searchInput: { flex: 1, minWidth: 0, marginLeft: 10, color: c.text, fontSize: fs(15), paddingVertical: 11 },

  sortBar: { flexDirection: 'row', alignItems: 'center', marginTop: 12, marginBottom: 4 },
  chips: { gap: 8, paddingRight: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: c.card,
    borderWidth: 1,
    borderColor: c.border,
  },
  chipActive: { backgroundColor: c.purple, borderColor: c.purple },
  chipText: { fontSize: fs(13), fontWeight: '600', color: c.textSecondary },
  chipTextActive: { color: '#fff' },
  orderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 4,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: c.purpleLight,
  },
  orderText: { color: c.purple, fontWeight: '700', fontSize: fs(12), marginLeft: 4 },

  select: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.field,
    borderWidth: 1.5,
    borderColor: c.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  selectText: { color: c.text, fontSize: fs(15), flex: 1, marginRight: 6 },
  sheetOverlay: { flex: 1, backgroundColor: c.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: c.card,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    maxHeight: '70%',
    paddingBottom: 24,
    paddingHorizontal: 12,
  },
  sheetHandle: { width: 44, height: 5, borderRadius: 3, backgroundColor: c.border, alignSelf: 'center', marginTop: 10 },
  sheetTitle: { fontSize: fs(17), fontWeight: '800', color: c.text, paddingHorizontal: 8, paddingVertical: 14 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
  },
  optionActive: { backgroundColor: c.purpleSoft },
  optionText: { color: c.text, fontSize: fs(15) },

  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: 20 },
  emptyIcon: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: c.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: { fontSize: fs(17), fontWeight: '800', color: c.text, marginTop: 14, marginBottom: 4, textAlign: 'center' },
  emptyText: { color: c.textMuted, fontSize: fs(14), textAlign: 'center', lineHeight: fs(20) },

  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 8,
    backgroundColor: c.card,
    borderRadius: 16,
    padding: 8,
    borderWidth: 1,
    borderColor: c.borderLight,
  },
  pageNav: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: c.purpleLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paginationInfo: { fontSize: fs(14), color: c.textSecondary },
  paginationStrong: { fontWeight: '800', color: c.purple },
  paginationSub: { fontSize: fs(12), color: c.textMuted, marginTop: 1 },
  paginationInfoCenter: { fontSize: fs(12), color: c.textMuted, textAlign: 'center', marginVertical: 8 },

  alert: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 12, marginBottom: 12, gap: 8 },
  alertText: { fontSize: fs(14), fontWeight: '600', flex: 1 },

  overlay: { flex: 1, backgroundColor: c.overlay, justifyContent: 'center', padding: 18 },
  modalContent: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
    backgroundColor: c.card,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', padding: 18, paddingBottom: 6 },
  modalIcon: { width: 46, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  modalTitle: { color: c.text, fontSize: fs(18), fontWeight: '800' },
  modalSubtitle: { color: c.textMuted, fontSize: fs(13), marginTop: 2 },
  modalClose: { width: 34, height: 34, borderRadius: 17, backgroundColor: c.backgroundAlt, alignItems: 'center', justifyContent: 'center' },
  modalBody: { padding: 18, paddingTop: 12 },
  modalFooter: { flexDirection: 'row', padding: 16, paddingTop: 4 },

  deleteQuestion: { fontSize: fs(15), color: c.textSecondary, marginBottom: 12 },
  deleteBox: { backgroundColor: c.dangerLight, borderRadius: 14, padding: 14 },
  deleteLabel: { fontSize: fs(12), color: c.danger, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  deleteName: { fontSize: fs(16), color: c.text, fontWeight: '800', marginTop: 2 },
  deleteHint: { fontSize: fs(12), color: c.textMuted, marginTop: 10 },

  swal: {
    backgroundColor: c.card,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    alignSelf: 'center',
    width: '82%',
    maxWidth: 340,
  },
  swalIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: c.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 6,
    borderColor: c.successLight,
  },
  swalTitle: { fontSize: fs(22), fontWeight: '800', color: c.text, marginBottom: 6 },
  swalText: { fontSize: fs(15), color: c.textSecondary, textAlign: 'center' },

  formGroup: { marginBottom: 16 },
  label: { fontWeight: '700', marginBottom: 8, color: c.text, fontSize: fs(14) },
  hint: { color: c.textMuted, fontSize: fs(12), marginTop: 6 },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.field,
    borderWidth: 1.5,
    borderColor: c.border,
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  textareaWrap: { alignItems: 'flex-start', paddingTop: 4 },
  inputFocus: { borderColor: c.purple, backgroundColor: c.card },
  inputIcon: { marginRight: 10 },
  prefixo: { color: c.textMuted, fontWeight: '700', marginRight: 6, fontSize: fs(15) },
  input: { flex: 1, minWidth: 0, paddingVertical: 12, fontSize: fs(15), color: c.text },
  textarea: { minHeight: 96 },
  inputReadonly: { opacity: 0.7 },

  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.field,
    borderWidth: 1.5,
    borderColor: c.border,
    borderRadius: 14,
    padding: 4,
  },
  stepBtn: { width: 44, height: 44, borderRadius: 11, backgroundColor: c.purpleLight, alignItems: 'center', justifyContent: 'center' },
  stepInput: { flex: 1, minWidth: 0, textAlign: 'center', fontSize: fs(20), fontWeight: '800', color: c.text, paddingVertical: 8 },

  infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: c.borderLight },
  infoLabel: { color: c.textMuted, fontSize: fs(14), flex: 1 },
  infoValue: { color: c.text, fontSize: fs(14), fontWeight: '700', maxWidth: '60%', textAlign: 'right' },
});
