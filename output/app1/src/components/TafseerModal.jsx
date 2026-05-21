import React from 'react';
import {
  Modal, View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TouchableWithoutFeedback,
} from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

export default function TafseerModal({ visible, tafseer, ayahTitle, onClose }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={styles.sheet}>
        {/* Handle */}
        <View style={styles.handle} />

        {/* Title bar */}
        <View style={styles.titleBar}>
          <Text style={styles.title} numberOfLines={1}>{ayahTitle}</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>تفسیر تفہیم القرآن</Text>

        {/* Tafseer scroll */}
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <Text style={styles.tafseerText}>{tafseer}</Text>
          <View style={{ height: SPACING.xxl }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay:    { flex: 1, backgroundColor: COLORS.overlay },
  sheet:      { position: 'absolute', bottom: 0, left: 0, right: 0, height: '75%', backgroundColor: COLORS.surface, borderTopLeftRadius: RADIUS.xl, borderTopRightRadius: RADIUS.xl, paddingTop: SPACING.sm, elevation: 20, shadowColor: '#000', shadowOffset:{width:0,height:-4}, shadowOpacity:0.5, shadowRadius:12 },
  handle:     { width: 40, height: 4, backgroundColor: COLORS.border, borderRadius: 2, alignSelf: 'center', marginBottom: SPACING.sm },
  titleBar:   { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, marginBottom: SPACING.xs },
  title:      { flex: 1, fontFamily: FONTS.ui, fontSize: 14, color: COLORS.textPrimary, fontWeight: '600' },
  closeBtn:   { padding: SPACING.xs, backgroundColor: COLORS.card, borderRadius: RADIUS.full, width: 28, height: 28, alignItems: 'center', justifyContent: 'center' },
  closeIcon:  { fontSize: 12, color: COLORS.textMuted },
  label:      { fontFamily: FONTS.urdu, fontSize: 13, color: COLORS.primary, textAlign: 'right', paddingHorizontal: SPACING.md, marginBottom: SPACING.sm, fontWeight: '700' },
  scroll:     { flex: 1, paddingHorizontal: SPACING.md },
  tafseerText:{ fontFamily: FONTS.urdu, fontSize: 15, color: COLORS.textUrdu, textAlign: 'right', lineHeight: 32, direction: 'rtl' },
});
