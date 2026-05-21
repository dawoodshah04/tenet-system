import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SPACING, RADIUS } from '../theme/colors';

export default function WeeklyGrid({ weekly }) {
  return (
    <View style={styles.row}>
      {weekly.map((day, index) => (
        <View
          key={index}
          style={[styles.dot, day ? styles.dotActive : styles.dotIdle]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.sm },
  dot: { width: 10, height: 10, borderRadius: RADIUS.full },
  dotActive: { backgroundColor: COLORS.accent },
  dotIdle: { backgroundColor: 'rgba(255,255,255,0.12)' },
});
