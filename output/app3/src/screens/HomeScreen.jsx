import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';
import themeData from '../data/themeData';
import ShipmentCard from '../components/ShipmentCard';

const STATUS_TABS = ['All', 'In Transit', 'At Hub', 'Delayed', 'Delivered'];

export default function HomeScreen() {
  const shipments = themeData.shipments || [];
  const [tab, setTab]       = useState('All');
  const [expanded, setExpanded] = useState(null);

  const filtered = tab === 'All'
    ? shipments
    : shipments.filter(s => s.status === tab);

  const delivered = shipments.filter(s => s.status === 'Delivered').length;
  const delayed   = shipments.filter(s => s.status === 'Delayed').length;
  const inTransit = shipments.filter(s => s.status === 'In Transit').length;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.logo}>🚚 CargoPulse</Text>
          <Text style={styles.tagline}>Track every mile</Text>
        </View>
        <View style={styles.liveTag}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>LIVE</Text>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Summary Cards */}
        <View style={styles.summaryRow}>
          <View style={[styles.summaryCard, { borderTopColor: COLORS.accent }]}>
            <Text style={styles.summaryValue}>{inTransit}</Text>
            <Text style={styles.summaryLabel}>In Transit</Text>
          </View>
          <View style={[styles.summaryCard, { borderTopColor: '#22c55e' }]}>
            <Text style={styles.summaryValue}>{delivered}</Text>
            <Text style={styles.summaryLabel}>Delivered</Text>
          </View>
          <View style={[styles.summaryCard, { borderTopColor: '#ef4444' }]}>
            <Text style={styles.summaryValue}>{delayed}</Text>
            <Text style={styles.summaryLabel}>Delayed</Text>
          </View>
          <View style={[styles.summaryCard, { borderTopColor: COLORS.primary }]}>
            <Text style={styles.summaryValue}>{shipments.length}</Text>
            <Text style={styles.summaryLabel}>Total</Text>
          </View>
        </View>

        {/* Status Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabRow}>
          {STATUS_TABS.map(t => (
            <TouchableOpacity key={t}
              style={[styles.tab, tab === t && styles.tabActive]}
              onPress={() => setTab(t)} activeOpacity={0.75}>
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Shipments */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            {tab} Shipments <Text style={styles.countBadge}>({filtered.length})</Text>
          </Text>
          {filtered.map(item => (
            <ShipmentCard key={item.id} shipment={item}
              expanded={expanded === item.id}
              onPress={() => setExpanded(expanded === item.id ? null : item.id)} />
          ))}
          {filtered.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>No {tab} shipments</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:         { flex: 1, backgroundColor: COLORS.background },
  header:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                  padding: SPACING.lg, backgroundColor: COLORS.card,
                  borderBottomWidth: 1, borderColor: COLORS.border },
  logo:         { fontFamily: FONTS.ui, fontSize: 20, color: COLORS.heading, fontWeight: '700' },
  tagline:      { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  liveTag:      { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(34,197,94,0.12)',
                  paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full,
                  borderWidth: 1, borderColor: 'rgba(34,197,94,0.3)' },
  liveDot:      { width: 6, height: 6, borderRadius: 3, backgroundColor: '#22c55e' },
  liveText:     { fontFamily: FONTS.ui, fontSize: 10, color: '#22c55e', fontWeight: '700' },
  summaryRow:   { flexDirection: 'row', gap: SPACING.sm, padding: SPACING.lg },
  summaryCard:  { flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.md,
                  padding: SPACING.sm, borderWidth: 1, borderColor: COLORS.border,
                  borderTopWidth: 2, alignItems: 'center' },
  summaryValue: { fontFamily: FONTS.ui, fontSize: 20, color: COLORS.heading, fontWeight: '700' },
  summaryLabel: { fontFamily: FONTS.ui, fontSize: 9, color: COLORS.textMuted, marginTop: 2, textAlign: 'center' },
  tabRow:       { gap: SPACING.sm, paddingHorizontal: SPACING.lg, paddingBottom: SPACING.sm },
  tab:          { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.full,
                  backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  tabActive:    { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText:      { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted },
  tabTextActive:{ color: '#fff', fontWeight: '700' },
  section:      { paddingHorizontal: SPACING.lg, paddingBottom: SPACING.xxl },
  sectionTitle: { fontFamily: FONTS.ui, fontSize: 14, color: COLORS.heading, fontWeight: '700',
                  marginBottom: SPACING.sm, marginTop: SPACING.sm },
  countBadge:   { color: COLORS.textMuted, fontWeight: '400' },
  empty:        { padding: SPACING.xl, alignItems: 'center' },
  emptyText:    { fontFamily: FONTS.ui, fontSize: 13, color: COLORS.textMuted },
});
