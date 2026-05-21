import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import TagChip from './TagChip';

export default function RecipeCard({ recipe, saved, onSave }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <TouchableOpacity style={styles.card} onPress={() => setExpanded(e => !e)} activeOpacity={0.9}>
      {/* Header row */}
      <View style={styles.row}>
        <Text style={styles.name} numberOfLines={expanded ? undefined : 1}>{recipe.name}</Text>
        <TouchableOpacity onPress={onSave} style={styles.saveBtn} activeOpacity={0.7}>
          <Text style={[styles.heart, saved && styles.heartSaved]}>♥</Text>
        </TouchableOpacity>
      </View>

      {/* Tags + time */}
      <View style={styles.metaRow}>
        <View style={styles.tagRow}>
          {(recipe.tags || []).map(tag => <TagChip key={tag} label={tag} />)}
        </View>
        <View style={styles.timeBadge}>
          <Text style={styles.timeClock}>⏱</Text>
          <Text style={styles.timeText}>{recipe.time}</Text>
        </View>
      </View>

      {/* Ingredients — shown expanded */}
      {expanded && (
        <View style={styles.ingredientBox}>
          <Text style={styles.ingredientsLabel}>Ingredients</Text>
          <View style={styles.ingredientChips}>
            {(recipe.ingredients || []).map(ing => (
              <View key={ing} style={styles.chip}>
                <Text style={styles.chipText}>{ing}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      <Text style={styles.expandHint}>{expanded ? '▲ Less' : '▼ See ingredients'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:            { backgroundColor: COLORS.card, borderRadius: RADIUS.lg, padding: SPACING.md,
                     borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm },
  row:             { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  name:            { fontFamily: FONTS.display, fontSize: 16, color: COLORS.heading,
                     fontWeight: '700', flex: 1, marginRight: SPACING.sm },
  saveBtn:         { padding: 4 },
  heart:           { fontSize: 20, color: 'rgba(255,255,255,0.2)' },
  heartSaved:      { color: COLORS.primary },
  metaRow:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                     marginTop: SPACING.sm },
  tagRow:          { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.xs },
  timeBadge:       { flexDirection: 'row', alignItems: 'center', gap: 4,
                     borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.full,
                     paddingHorizontal: 8, paddingVertical: 3 },
  timeClock:       { fontSize: 10 },
  timeText:        { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted },
  ingredientBox:   { marginTop: SPACING.sm, padding: SPACING.sm,
                     backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: RADIUS.md },
  ingredientsLabel:{ fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, marginBottom: 6 },
  ingredientChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip:            { backgroundColor: 'rgba(194,113,79,0.15)', paddingHorizontal: 8, paddingVertical: 3,
                     borderRadius: RADIUS.full, borderWidth: 1, borderColor: 'rgba(194,113,79,0.3)' },
  chipText:        { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.primary },
  expandHint:      { fontFamily: FONTS.ui, fontSize: 9, color: COLORS.textMuted,
                     textAlign: 'center', marginTop: SPACING.sm },
});
