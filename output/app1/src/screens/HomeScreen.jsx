import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import themeData from '../data/themeData';
import ProductCard from '../components/ProductCard';
import CategoryPill from '../components/CategoryPill';

export default function HomeScreen() {
  const categories = themeData.categories || [];
  const products   = themeData.products   || [];
  const [selected, setSelected] = useState(null);
  const [cart, setCart] = useState([]);

  const filtered = selected
    ? products.filter(p => p.tag === selected || p.name.toLowerCase().includes(selected.toLowerCase()))
    : products;

  const addToCart = (id) => setCart(prev =>
    prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>🛒 GreenCart</Text>
          <Text style={styles.tagline}>Smart picks, fast checkout</Text>
        </View>
        {cart.length > 0 && (
          <View style={styles.cartBadge}>
            <Text style={styles.cartCount}>{cart.length}</Text>
          </View>
        )}
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Banner */}
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Fresh Picks 🌿</Text>
          <Text style={styles.heroSub}>Free delivery on orders over $30</Text>
          <TouchableOpacity style={styles.heroBtn} activeOpacity={0.8}>
            <Text style={styles.heroBtnText}>Shop Now</Text>
          </TouchableOpacity>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse Categories</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.pillRow}>
            <TouchableOpacity
              style={[styles.pill, !selected && styles.pillActive]}
              onPress={() => setSelected(null)} activeOpacity={0.75}>
              <Text style={[styles.pillText, !selected && styles.pillTextActive]}>All</Text>
            </TouchableOpacity>
            {categories.map(cat => (
              <CategoryPill key={cat} label={cat}
                active={selected === cat}
                onPress={() => setSelected(selected === cat ? null : cat)} />
            ))}
          </ScrollView>
        </View>

        {/* Products Grid */}
        <View style={styles.section}>
          <View style={styles.sectionRow}>
            <Text style={styles.sectionTitle}>Best Sellers</Text>
            <Text style={styles.count}>{filtered.length} items</Text>
          </View>
          <View style={styles.grid}>
            {filtered.map(item => (
              <ProductCard key={item.id} product={item}
                inCart={cart.includes(item.id)}
                onAdd={() => addToCart(item.id)} />
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:           { flex: 1, backgroundColor: COLORS.background },
  header:         { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                    padding: SPACING.lg, backgroundColor: COLORS.card,
                    borderBottomWidth: 1, borderColor: COLORS.border },
  logo:           { fontFamily: FONTS.ui, fontSize: 20, color: COLORS.heading, fontWeight: '700' },
  tagline:        { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  cartBadge:      { backgroundColor: COLORS.accent, width: 28, height: 28, borderRadius: 14,
                    alignItems: 'center', justifyContent: 'center' },
  cartCount:      { fontFamily: FONTS.ui, fontSize: 13, fontWeight: '700', color: COLORS.black },
  hero:           { margin: SPACING.lg, padding: SPACING.lg, backgroundColor: COLORS.primary,
                    borderRadius: RADIUS.lg },
  heroTitle:      { fontFamily: FONTS.ui, fontSize: 20, color: '#fff', fontWeight: '700' },
  heroSub:        { fontFamily: FONTS.ui, fontSize: 12, color: 'rgba(255,255,255,0.75)', marginTop: 4 },
  heroBtn:        { marginTop: SPACING.md, alignSelf: 'flex-start', backgroundColor: COLORS.accent,
                    paddingHorizontal: SPACING.md, paddingVertical: SPACING.sm,
                    borderRadius: RADIUS.full },
  heroBtnText:    { fontFamily: FONTS.ui, fontSize: 12, fontWeight: '700', color: COLORS.black },
  section:        { paddingHorizontal: SPACING.lg, marginBottom: SPACING.lg },
  sectionRow:     { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                    marginBottom: SPACING.sm },
  sectionTitle:   { fontFamily: FONTS.ui, fontSize: 15, color: COLORS.heading, fontWeight: '700' },
  count:          { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted },
  pillRow:        { gap: SPACING.sm, paddingVertical: SPACING.sm },
  pill:           { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full,
                    backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  pillActive:     { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  pillText:       { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.textMuted },
  pillTextActive: { color: '#fff', fontWeight: '700' },
  grid:           { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
});
