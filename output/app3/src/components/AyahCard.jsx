import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

export default function AyahCard({ ayah, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(ayah)} activeOpacity={0.8}>
      <View style={styles.top}>
        <View style={styles.badge}>
          <Text style={styles.badgeNum}>{ayah.ayahNumber}</Text>
        </View>
        <View style={styles.topRight}>
          <Text style={styles.category}>{ayah.category}</Text>
          <Text style={styles.parah}>Parah {ayah.parahNumber}</Text>
        </View>
      </View>
      <Text style={styles.arabic}>{ayah.description}</Text>
      <Text style={styles.translation} numberOfLines={2}>{ayah.translation}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:        { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm },
  top:         { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  badge:       { width: 36, height: 36, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.sm },
  badgeNum:    { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.white, fontWeight: '700' },
  topRight:    { flex: 1 },
  category:    { fontFamily: FONTS.ui, fontSize: 13, color: COLORS.textPrimary, fontWeight: '600' },
  parah:       { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted },
  arabic:      { fontFamily: FONTS.arabic, fontSize: 24, color: COLORS.textArabic, textAlign: 'right', lineHeight: 44, marginBottom: SPACING.xs },
  translation: { fontFamily: FONTS.urdu, fontSize: 13, color: COLORS.textUrdu, textAlign: 'right', lineHeight: 24 },
});
