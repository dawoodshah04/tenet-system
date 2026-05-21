import React from 'react';
import { View, TextInput, StyleSheet, Text } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

export default function SearchBar({ value, onChangeText, placeholder = 'Search...' }) {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>🔍</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.textMuted}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        autoCapitalize="none"
      />
      {value.length > 0 && (
        <Text style={styles.clearBtn} onPress={() => onChangeText('')}>✕</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, marginHorizontal: SPACING.md, marginVertical: SPACING.sm, borderRadius: RADIUS.lg, paddingHorizontal: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  icon:      { fontSize: 14, marginRight: SPACING.xs, color: COLORS.textMuted },
  input:     { flex: 1, fontFamily: FONTS.ui, fontSize: 14, color: COLORS.textPrimary, paddingVertical: SPACING.sm, height: 42 },
  clearBtn:  { fontSize: 14, color: COLORS.textMuted, padding: SPACING.xs },
});
