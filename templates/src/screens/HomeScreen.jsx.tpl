import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  StatusBar, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import SearchBar   from '../components/SearchBar';
import quranData  from '../data/quranData';

// Build surah index from flat data
function buildSurahIndex(data) {
  const map = new Map();
  data.forEach(ayah => {
    if (!map.has(ayah.surahNumber)) {
      map.set(ayah.surahNumber, {
        surahNumber: ayah.surahNumber,
        surahName:   ayah.surahName,
        category:    ayah.category,
        parahNumber: ayah.parahNumber,
        ayahCount:   0,
      });
    }
    map.get(ayah.surahNumber).ayahCount++;
  });
  return Array.from(map.values()).sort((a,b) => a.surahNumber - b.surahNumber);
}

const ALL_SURAHS = buildSurahIndex(quranData);

export default function HomeScreen({ navigation }) {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query.trim()) return ALL_SURAHS;
    const q = query.toLowerCase();
    return ALL_SURAHS.filter(s =>
      s.category.toLowerCase().includes(q) ||
      s.surahName.includes(query) ||
      String(s.surahNumber).includes(q)
    );
  }, [query]);

  const renderSurah = ({ item, index }) => (
    <TouchableOpacity
      style={[styles.card, index % 2 === 0 && styles.cardAlt]}
      onPress={() => navigation.navigate('AyahList', { surah: item })}
      activeOpacity={0.75}
    >
      <View style={styles.numBadge}>
        <Text style={styles.numText}>{item.surahNumber}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.catText}>{item.category}</Text>
        <Text style={styles.ayahCount}>{item.ayahCount} Ayahs · Parah {item.parahNumber}</Text>
      </View>
      <View style={styles.arabicWrap}>
        <Text style={styles.arabicName}>{item.surahName}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.logoText}>{{LOGO_TEXT}}</Text>
          <Text style={styles.tagline}>{{TAGLINE}}</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Edition {{APP_NUM}}</Text>
        </View>
      </View>

      {/* Search */}
      <SearchBar value={query} onChangeText={setQuery} placeholder="Search Surah or number..." />

      {/* Stats bar */}
      <View style={styles.statsBar}>
        <Text style={styles.statsText}>📖 {filtered.length} Surahs · {quranData.length} Ayahs</Text>
      </View>

      {/* Surah list */}
      <FlatList
        data={filtered}
        keyExtractor={s => String(s.surahNumber)}
        renderItem={renderSurah}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No surahs found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: COLORS.background },
  header:       { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  headerContent:{ flex: 1 },
  logoText:     { fontFamily: FONTS.arabic, fontSize: 22, color: COLORS.white, fontWeight: '700' },
  tagline:      { fontFamily: FONTS.ui, fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  badge:        { backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText:    { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.white, fontWeight: '600' },
  statsBar:     { paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm, backgroundColor: COLORS.surface },
  statsText:    { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted },
  list:         { paddingBottom: SPACING.xl },
  card:         { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm + 4, backgroundColor: COLORS.surface },
  cardAlt:      { backgroundColor: COLORS.card },
  numBadge:     { width: 40, height: 40, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginRight: SPACING.md },
  numText:      { fontFamily: FONTS.ui, fontSize: 13, color: COLORS.white, fontWeight: '700' },
  cardBody:     { flex: 1 },
  catText:      { fontFamily: FONTS.ui, fontSize: 15, color: COLORS.textPrimary, fontWeight: '600' },
  ayahCount:    { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  arabicWrap:   { marginLeft: SPACING.sm },
  arabicName:   { fontFamily: FONTS.arabic, fontSize: 22, color: COLORS.secondary, textAlign: 'right' },
  sep:          { height: 1, backgroundColor: COLORS.divider },
  empty:        { padding: SPACING.xl, alignItems: 'center' },
  emptyText:    { fontFamily: FONTS.ui, color: COLORS.textMuted, fontSize: 14 },
});
