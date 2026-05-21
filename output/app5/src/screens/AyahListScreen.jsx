import React, { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import SearchBar  from '../components/SearchBar';
import quranData from '../data/quranData';

export default function AyahListScreen({ route, navigation }) {
  const { surah } = route.params;
  const [query, setQuery]   = useState('');
  const [expanded, setExpanded] = useState(null);

  const ayahs = useMemo(() =>
    quranData.filter(a => a.surahNumber === surah.surahNumber),
    [surah]
  );

  const filtered = useMemo(() => {
    if (!query.trim()) return ayahs;
    const q = query.toLowerCase();
    return ayahs.filter(a =>
      a.description.includes(query) ||
      a.translation.toLowerCase().includes(q) ||
      String(a.ayahNumber).includes(q)
    );
  }, [ayahs, query]);

  const renderAyah = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('AyahDetail', { ayah: item, surah })}
      activeOpacity={0.8}
    >
      <View style={styles.cardHeader}>
        <View style={styles.numBadge}>
          <Text style={styles.numText}>{item.ayahNumber}</Text>
        </View>
        <Text style={styles.parahTag}>Parah {item.parahNumber}</Text>
      </View>
      <Text style={styles.arabic}>{item.description}</Text>
      <Text style={styles.translation} numberOfLines={3}>{item.translation}</Text>
      {item.words ? (
        <Text style={styles.wordsHint}>📝 Words available</Text>
      ) : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.surahArabic}>{surah.surahName}</Text>
          <Text style={styles.surahLatin}>{surah.category} · {ayahs.length} Ayahs</Text>
        </View>
      </View>

      <SearchBar value={query} onChangeText={setQuery} placeholder="Search ayah text or number..." />

      <FlatList
        data={filtered}
        keyExtractor={a => `${a.surahNumber}-${a.ayahNumber}`}
        renderItem={renderAyah}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: COLORS.background },
  header:       { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center' },
  backBtn:      { marginRight: SPACING.md },
  backText:     { fontFamily: FONTS.ui, fontSize: 14, color: COLORS.white },
  headerCenter: { flex: 1 },
  surahArabic:  { fontFamily: FONTS.arabic, fontSize: 24, color: COLORS.white, textAlign: 'center' },
  surahLatin:   { fontFamily: FONTS.ui, fontSize: 11, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
  list:         { padding: SPACING.md, paddingBottom: SPACING.xl },
  card:         { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  cardHeader:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: SPACING.sm },
  numBadge:     { width: 32, height: 32, borderRadius: RADIUS.full, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  numText:      { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.white, fontWeight: '700' },
  parahTag:     { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, backgroundColor: COLORS.surface, paddingHorizontal: 8, paddingVertical: 2, borderRadius: RADIUS.full },
  arabic:       { fontFamily: FONTS.arabic, fontSize: 26, color: COLORS.textArabic, textAlign: 'right', lineHeight: 48, marginBottom: SPACING.sm },
  translation:  { fontFamily: FONTS.urdu, fontSize: 14, color: COLORS.textUrdu, textAlign: 'right', lineHeight: 26, marginBottom: SPACING.xs },
  wordsHint:    { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, marginTop: SPACING.xs },
  sep:          { height: SPACING.sm },
});
