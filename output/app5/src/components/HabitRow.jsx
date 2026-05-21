import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import WeeklyGrid from './WeeklyGrid';

export default function HabitRow({ habit, onToggle }) {
  const streakPct = habit.goal > 0 ? Math.min(100, (habit.streak / habit.goal) * 100) : 0;

  return (
    <TouchableOpacity style={[styles.card, habit.checkedToday && styles.cardDone]}
      onPress={onToggle} activeOpacity={0.85}>
      <View style={styles.row}>
        {/* Checkbox */}
        <View style={[styles.checkbox, habit.checkedToday && styles.checkboxChecked]}>
          {habit.checkedToday && <Text style={styles.checkmark}>✓</Text>}
        </View>

        {/* Name + streak */}
        <View style={styles.details}>
          <Text style={[styles.name, habit.checkedToday && styles.nameDone]}>{habit.name}</Text>
          <View style={styles.streakRow}>
            <Text style={styles.streakFire}>🔥</Text>
            <Text style={styles.streakText}>{habit.streak} day streak</Text>
            <Text style={styles.goalText}>/ {habit.goal} goal</Text>
          </View>
        </View>

        {/* Streak % ring (simplified as text) */}
        <View style={[styles.ring, { borderColor: habit.checkedToday ? COLORS.accent : COLORS.border }]}>
          <Text style={styles.ringPct}>{Math.round(streakPct)}%</Text>
        </View>
      </View>

      {/* Weekly dots */}
      <WeeklyGrid weekly={habit.weekly || []} />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:            { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md,
                     borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm },
  cardDone:        { borderColor: COLORS.accent, backgroundColor: 'rgba(99,102,241,0.08)' },
  row:             { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  checkbox:        { width: 22, height: 22, borderRadius: 6, borderWidth: 2,
                     borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  checkmark:       { fontSize: 12, color: '#fff', fontWeight: '700' },
  details:         { flex: 1 },
  name:            { fontFamily: FONTS.ui, fontSize: 14, color: COLORS.heading, fontWeight: '600' },
  nameDone:        { textDecorationLine: 'line-through', opacity: 0.6 },
  streakRow:       { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  streakFire:      { fontSize: 11 },
  streakText:      { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.accent },
  goalText:        { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted },
  ring:            { width: 38, height: 38, borderRadius: 19, borderWidth: 2,
                     alignItems: 'center', justifyContent: 'center' },
  ringPct:         { fontFamily: FONTS.ui, fontSize: 9, color: COLORS.textMuted, fontWeight: '700' },
});
