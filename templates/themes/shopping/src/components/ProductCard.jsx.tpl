import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

function StarRating({ rating }) {
  return (
    <View style={styles.stars}>
      {[1,2,3,4,5].map(i => (
        <Text key={i} style={{ fontSize: 11, color: i <= Math.round(rating) ? COLORS.accent : 'rgba(255,255,255,0.15)' }}>★</Text>
      ))}
      <Text style={styles.ratingNum}>{rating}</Text>
    </View>
  );
}

export default function ProductCard({ product, inCart, onAdd }) {
  return (
    <View style={[styles.card, inCart && styles.cardInCart]}>
      <View style={styles.topRow}>
        <View style={styles.tag}>
          <Text style={styles.tagText}>{product.tag}</Text>
        </View>
        {inCart && <Text style={styles.inCartBadge}>✓ Added</Text>}
      </View>
      <Text style={styles.name}>{product.name}</Text>
      <StarRating rating={product.rating} />
      <View style={styles.bottomRow}>
        <Text style={styles.price}>${product.price.toFixed(2)}</Text>
        <TouchableOpacity
          style={[styles.addBtn, inCart && styles.addBtnDone]}
          onPress={onAdd}
          activeOpacity={0.75}>
          <Text style={styles.addBtnText}>{inCart ? '✓' : '+'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card:        { width: '48%', backgroundColor: COLORS.card, borderRadius: RADIUS.md,
                 padding: SPACING.md, borderWidth: 1, borderColor: COLORS.border,
                 minHeight: 150 },
  cardInCart:  { borderColor: COLORS.primary },
  topRow:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                 marginBottom: SPACING.sm },
  tag:         { backgroundColor: COLORS.accent, paddingHorizontal: 7, paddingVertical: 2,
                 borderRadius: RADIUS.full },
  tagText:     { fontFamily: FONTS.ui, fontSize: 9, color: COLORS.black, fontWeight: '700' },
  inCartBadge: { fontFamily: FONTS.ui, fontSize: 9, color: COLORS.primary, fontWeight: '700' },
  name:        { fontFamily: FONTS.ui, fontSize: 13, color: COLORS.heading, fontWeight: '600',
                 marginBottom: 6, lineHeight: 18 },
  stars:       { flexDirection: 'row', alignItems: 'center', gap: 1, marginBottom: 8 },
  ratingNum:   { fontFamily: FONTS.ui, fontSize: 10, color: COLORS.textMuted, marginLeft: 3 },
  bottomRow:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
                 marginTop: 'auto' },
  price:       { fontFamily: FONTS.ui, fontSize: 16, color: COLORS.heading, fontWeight: '700' },
  addBtn:      { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primary,
                 alignItems: 'center', justifyContent: 'center' },
  addBtnDone:  { backgroundColor: COLORS.accent },
  addBtnText:  { fontSize: 18, color: '#fff', fontWeight: '700', lineHeight: 22 },
});
