import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

export default function CategoryPill({ label, active, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.pill, active && styles.pillActive]}
      onPress={onPress}
      activeOpacity={0.75}>
      <Text style={[styles.text, active && styles.textActive]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  pill:       { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full,
                backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  pillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  text:       { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted },
  textActive: { color: '#fff', fontWeight: '700' },
});
