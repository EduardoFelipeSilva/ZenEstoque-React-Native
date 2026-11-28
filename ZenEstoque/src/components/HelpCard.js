// .help-card de editar.php e ajuda.php: ícone redondo, título, texto e
// os "pontinhos" de paginação embaixo.
import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme, useThemedStyles } from '../theme/ThemeContext';

export default function HelpCard({ icone, emoji, titulo, subtitulo, texto, total, ativo, onPress, children }) {
  const s = useThemedStyles(estilos);
  const { colors } = useTheme();
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper style={s.card} onPress={onPress} activeOpacity={0.85}>
      <View style={s.iconPlaceholder}>
        {emoji ? (
          <Text style={s.emoji}>{emoji}</Text>
        ) : (
          <Ionicons name={icone} size={50} color={colors.darkBlue} />
        )}
      </View>
      <Text style={s.h3}>{titulo}</Text>
      {subtitulo ? <Text style={s.small}>{subtitulo}</Text> : null}
      <Text style={s.p}>{texto}</Text>
      {children}
      <View style={s.dots}>
        {Array.from({ length: total }, (_, i) => (
          <View key={i} style={[s.dot, i === ativo && s.dotActive]} />
        ))}
      </View>
    </Wrapper>
  );
}

const estilos = ({ colors: c, fs }) => ({
  card: {
    backgroundColor: c.card,
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 10 },
    elevation: 2,
  },
  iconPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: c.backgroundAlt,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  emoji: { fontSize: 46 },
  h3: { color: c.darkBlue, fontSize: fs(22), fontWeight: '700', marginTop: 10, marginBottom: 2, textAlign: 'center' },
  small: { color: c.textMuted, fontSize: fs(14), marginBottom: 6 },
  p: { color: c.muted2, fontSize: fs(15), lineHeight: fs(24), textAlign: 'center', paddingHorizontal: 10, marginTop: 6 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 20 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: c.dot },
  dotActive: { backgroundColor: c.dotActive },
});
