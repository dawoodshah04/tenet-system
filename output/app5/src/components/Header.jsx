import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

export default function Header({ title, subtitle, onBack, rightElement }) {
  return (
    <View style={styles.header}>
      {onBack && (
        <TouchableOpacity onPress={onBack} style={styles.backBtn} hitSlop={{ top:8,bottom:8,left:8,right:8 }}>
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
      )}
      <View style={styles.center}>
        {title    ? <Text style={styles.title}>{title}</Text>       : null}
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {rightElement ? <View style={styles.right}>{rightElement}</View>
        : <View style={styles.rightPlaceholder} />}
    </View>
  );
}

const styles = StyleSheet.create({
  header:           { backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, paddingVertical: SPACING.md, elevation: 4, shadowColor: COLORS.primary, shadowOffset: {width:0,height:2}, shadowOpacity: 0.4, shadowRadius: 6 },
  backBtn:          { marginRight: SPACING.sm, padding: SPACING.xs },
  backIcon:         { fontSize: 20, color: COLORS.white },
  center:           { flex: 1, alignItems: 'center' },
  title:            { fontFamily: FONTS.ui, fontSize: 17, color: COLORS.white, fontWeight: '700' },
  subtitle:         { fontFamily: FONTS.ui, fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  right:            { marginLeft: SPACING.sm },
  rightPlaceholder: { width: 36 },
});
