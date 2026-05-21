import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  StatusBar, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import TafseerModal from '../components/TafseerModal';

export default function AyahDetailScreen({ route, navigation }) {
  const { ayah, surah } = route.params;
  const [tafseerOpen, setTafseerOpen] = useState(false);
  const [wordExpanded, setWordExpanded] = useState(false);

  const words = ayah.words
    ? ayah.words.split('|').map(w => w.trim()).filter(Boolean)
    : [];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{surah.category}</Text>
          <Text style={styles.headerSub}>Ayah {ayah.ayahNumber} · Parah {ayah.parahNumber}</Text>
        </View>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Arabic verse */}
        <View style={styles.verseCard}>
          <Text style={styles.arabicText}>{ayah.description}</Text>
          <View style={styles.ayahNumBadge}>
            <Text style={styles.ayahNumText}>﴿{ayah.ayahNumber}﴾</Text>
          </View>
        </View>

        {/* Translation */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>ترجمہ</Text>
          <Text style={styles.translationText}>{ayah.translation}</Text>
        </View>

        {/* Word by word */}
        {words.length > 0 && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.sectionHeader}
              onPress={() => setWordExpanded(!wordExpanded)}
            >
              <Text style={styles.sectionLabel}>لفظ بلفظ ترجمہ</Text>
              <Text style={styles.expandIcon}>{wordExpanded ? '▲' : '▼'}</Text>
            </TouchableOpacity>
            {wordExpanded && (
              <View style={styles.wordsGrid}>
                {words.map((w, i) => {
                  const parts = w.split(':').map(p => p.trim());
                  return (
                    <View key={i} style={styles.wordItem}>
                      <Text style={styles.wordArabic}>{parts[0]}</Text>
                      {parts[1] ? <Text style={styles.wordUrdu}>{parts[1]}</Text> : null}
                    </View>
                  );
                })}
              </View>
            )}
          </View>
        )}

        {/* Tafseer button */}
        {!!ayah.tafseer && (
          <TouchableOpacity
            style={styles.tafseerBtn}
            onPress={() => setTafseerOpen(true)}
            activeOpacity={0.85}
          >
            <Text style={styles.tafseerBtnText}>📚 Read Tafseer (Tafheem-ul-Quran)</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: SPACING.xxl }} />
      </ScrollView>

      {/* Tafseer Modal */}
      <TafseerModal
        visible={tafseerOpen}
        tafseer={ayah.tafseer}
        ayahTitle={ayah.title}
        onClose={() => setTafseerOpen(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: COLORS.background },
  header:        { backgroundColor: COLORS.primary, paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, flexDirection: 'row', alignItems: 'center' },
  backBtn:       { marginRight: SPACING.md },
  backText:      { fontFamily: FONTS.ui, fontSize: 14, color: COLORS.white },
  headerCenter:  { flex: 1 },
  headerTitle:   { fontFamily: FONTS.ui, fontSize: 16, color: COLORS.white, fontWeight: '700', textAlign: 'center' },
  headerSub:     { fontFamily: FONTS.ui, fontSize: 11, color: 'rgba(255,255,255,0.75)', textAlign: 'center' },
  scroll:        { flex: 1 },
  verseCard:     { margin: SPACING.md, backgroundColor: COLORS.surfaceElevated, borderRadius: RADIUS.lg, padding: SPACING.lg, borderWidth: 1, borderColor: COLORS.primary + '40', alignItems: 'flex-end' },
  arabicText:    { fontFamily: FONTS.arabic, fontSize: 30, color: COLORS.textArabic, textAlign: 'right', lineHeight: 58, width: '100%' },
  ayahNumBadge:  { marginTop: SPACING.sm, backgroundColor: COLORS.primary + '30', paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full },
  ayahNumText:   { fontFamily: FONTS.arabic, fontSize: 14, color: COLORS.secondary },
  section:       { marginHorizontal: SPACING.md, marginBottom: SPACING.md, backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.xs },
  sectionLabel:  { fontFamily: FONTS.urdu, fontSize: 13, color: COLORS.primary, fontWeight: '700' },
  expandIcon:    { color: COLORS.textMuted, fontSize: 12 },
  translationText:{ fontFamily: FONTS.urdu, fontSize: 15, color: COLORS.textUrdu, textAlign: 'right', lineHeight: 30 },
  wordsGrid:     { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: SPACING.xs, marginTop: SPACING.sm },
  wordItem:      { alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: RADIUS.sm, padding: SPACING.xs, minWidth: 70 },
  wordArabic:    { fontFamily: FONTS.arabic, fontSize: 16, color: COLORS.textArabic },
  wordUrdu:      { fontFamily: FONTS.urdu, fontSize: 10, color: COLORS.textMuted, textAlign: 'center' },
  tafseerBtn:    { margin: SPACING.md, backgroundColor: COLORS.primary, borderRadius: RADIUS.md, padding: SPACING.md + 4, alignItems: 'center' },
  tafseerBtnText:{ fontFamily: FONTS.ui, fontSize: 14, color: COLORS.white, fontWeight: '600' },
});
