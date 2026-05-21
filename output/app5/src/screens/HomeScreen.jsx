import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import themeData from '../data/themeData';
import HabitRow from '../components/HabitRow';

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function HomeScreen() {
  const initialHabits = (themeData.habits || []).map(h => ({ ...h }));
  const [habits, setHabits] = useState(initialHabits);

  const todayDoneCount = habits.filter(h => h.checkedToday).length;
  const totalCount     = habits.length;
  const pct            = totalCount > 0 ? Math.round((todayDoneCount / totalCount) * 100) : 0;

  const toggle = (id) => setHabits(prev =>
    prev.map(h => h.id === id ? { ...h, checkedToday: !h.checkedToday,
      streak: !h.checkedToday ? h.streak + 1 : Math.max(0, h.streak - 1) } : h)
  );

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>⚡ StreakLab</Text>
          <Text style={styles.tagline}>Small steps, big wins</Text>
        </View>
        <View style={styles.dayBadge}>
          <Text style={styles.dayText}>{dayName.slice(0,3).toUpperCase()}</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Progress Hero */}
        <View style={styles.progressCard}>
          <View style={styles.progressTop}>
            <View>
              <Text style={styles.progressTitle}>Today's Progress</Text>
              <Text style={styles.progressSub}>{todayDoneCount} of {totalCount} complete</Text>
            </View>
            <Text style={styles.progressPct}>{pct}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>

          {/* Week calendar strip */}
          <View style={styles.weekRow}>
            {DAYS.map((d, i) => {
              const isToday = i === (today.getDay() + 6) % 7;
              return (
                <View key={i} style={[styles.dayDot, isToday && styles.dayDotToday]}>
                  <Text style={[styles.dayLabel, isToday && styles.dayLabelToday]}>{d}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Habits */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Today</Text>
          {habits.map(item => (
            <HabitRow key={item.id} habit={item} onToggle={() => toggle(item.id)} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.background },
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                    padding: SPACING.lg, backgroundColor: COLORS.card,
                    borderBottomWidth: 1, borderColor: COLORS.border },
  logo:           { fontFamily: FONTS.ui, fontSize: 20, color: COLORS.heading, fontWeight: '700' },
  tagline:        { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  dayBadge:       { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 5,
                    borderRadius: RADIUS.md },
  dayText:        { fontFamily: FONTS.ui, fontSize: 12, color: '#fff', fontWeight: '700',
                    letterSpacing: 1 },
  progressCard:   { margin: SPACING.lg, padding: SPACING.lg, backgroundColor: COLORS.card,
                    borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border },
  progressTop:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start',
                    marginBottom: SPACING.md },
  progressTitle:  { fontFamily: FONTS.ui, fontSize: 16, color: COLORS.heading, fontWeight: '700' },
  progressSub:    { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  progressPct:    { fontFamily: FONTS.ui, fontSize: 32, color: COLORS.accent, fontWeight: '700' },
  progressTrack:  { height: 8, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: RADIUS.full,
                    marginBottom: SPACING.md },
  progressFill:   { height: 8, backgroundColor: COLORS.accent, borderRadius: RADIUS.full },
  weekRow:        { flexDirection: 'row', justifyContent: 'space-between' },
  dayDot:         { width: 32, height: 32, borderRadius: 8, alignItems: 'center',
                    justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  dayDotToday:    { backgroundColor: COLORS.primary },
  dayLabel:       { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  dayLabelToday:  { color: '#fff' },
  section:        { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl },
  sectionTitle:   { fontFamily: FONTS.ui, fontSize: 15, color: COLORS.heading,
                    fontWeight: '700', marginBottom: SPACING.sm },
});
