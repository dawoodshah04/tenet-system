import React from 'react';
import { FlatList, View, StyleSheet } from 'react-native';
import { SPACING } from '../theme/colors';
import AyahCard from './AyahCard';

export default function SurahList({ ayahs, onAyahPress }) {
  return (
    <FlatList
      data={ayahs}
      keyExtractor={a => `${a.surahNumber}-${a.ayahNumber}`}
      renderItem={({ item }) => <AyahCard ayah={item} onPress={onAyahPress} />}
      contentContainerStyle={styles.list}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: SPACING.md, paddingBottom: SPACING.xl },
});
