import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import themeData from '../data/themeData';
import RecipeCard from '../components/RecipeCard';

const ALL_TAGS = ['All', 'vegan', 'quick', 'comfort', 'fresh'];

export default function HomeScreen() {
  const recipes = themeData.recipes || [];
  const [tag, setTag]       = useState('All');
  const [saved, setSaved]   = useState([]);

  const filtered = tag === 'All'
    ? recipes
    : recipes.filter(r => r.tags && r.tags.includes(tag));

  const toggleSave = (id) =>
    setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>🍽️ WarmPlate</Text>
          <Text style={styles.tagline}>Cook simple. Eat well.</Text>
        </View>
        {saved.length > 0 && (
          <View style={styles.savedBadge}>
            <Text style={styles.savedText}>♥ {saved.length}</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.hero}>
          <Text style={styles.heroEmoji}>🍳</Text>
          <View style={styles.heroText}>
            <Text style={styles.heroTitle}>What's cooking today?</Text>
            <Text style={styles.heroSub}>{recipes.length} recipes ready to make</Text>
          </View>
        </View>

        {/* Tag filter */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagRow}>
          {ALL_TAGS.map(t => (
            <TouchableOpacity key={t}
              style={[styles.pill, tag === t && styles.pillActive]}
              onPress={() => setTag(t)} activeOpacity={0.75}>
              <Text style={[styles.pillText, tag === t && styles.pillTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Recipes */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Featured Recipes</Text>
          {filtered.map(item => (
            <RecipeCard key={item.id} recipe={item}
              saved={saved.includes(item.id)}
              onSave={() => toggleSave(item.id)} />
          ))}
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No "{tag}" recipes found</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: COLORS.background },
  header:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                   padding: SPACING.lg, backgroundColor: COLORS.card,
                   borderBottomWidth: 1, borderColor: COLORS.border },
  logo:          { fontFamily: FONTS.display, fontSize: 20, color: COLORS.heading, fontWeight: '700' },
  tagline:       { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  savedBadge:    { backgroundColor: 'rgba(194,113,79,0.2)', paddingHorizontal: 12, paddingVertical: 5,
                   borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.primary },
  savedText:     { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.primary, fontWeight: '700' },
  hero:          { flexDirection: 'row', alignItems: 'center', gap: SPACING.md,
                   margin: SPACING.lg, padding: SPACING.lg,
                   backgroundColor: COLORS.card, borderRadius: RADIUS.lg,
                   borderWidth: 1, borderColor: COLORS.border },
  heroEmoji:     { fontSize: 40 },
  heroText:      { flex: 1 },
  heroTitle:     { fontFamily: FONTS.display, fontSize: 16, color: COLORS.heading, fontWeight: '700' },
  heroSub:       { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted, marginTop: 4 },
  tagRow:        { gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.sm },
  pill:          { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full,
                   backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  pillActive:    { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText:      { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted },
  pillTextActive:{ color: '#fff', fontWeight: '700' },
  section:       { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl },
  sectionTitle:  { fontFamily: FONTS.display, fontSize: 16, color: COLORS.heading,
                   fontWeight: '700', marginBottom: SPACING.md },
  empty:         { padding: SPACING.xl, alignItems: 'center' },
  emptyText:     { fontFamily: FONTS.ui, fontSize: 13, color: COLORS.textMuted },
});
