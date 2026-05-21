import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, FONTS, SPACING, RADIUS } from '../theme/colors';

const STATUS_COLOR = {
  'Delivered':  '#22c55e',
  'Delayed':    '#ef4444',
  'At Hub':     '#38bdf8',
  'In Transit': COLORS.accent,
};

const STATUS_BG = {
  'Delivered':  'rgba(34,197,94,0.1)',
  'Delayed':    'rgba(239,68,68,0.1)',
  'At Hub':     'rgba(56,189,248,0.1)',
  'In Transit': 'rgba(245,158,11,0.1)',
};

export default function ShipmentCard({ shipment, expanded, onPress }) {
  const progress = Math.max(0, Math.min(100, shipment.progress || 0));
  const statusColor = STATUS_COLOR[shipment.status] || COLORS.accent;
  const statusBg    = STATUS_BG[shipment.status]    || 'rgba(245,158,11,0.1)';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Top Row */}
      <View style={styles.topRow}>
        <Text style={styles.id}>{shipment.id}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusBg, borderColor: statusColor }]}>
          <Text style={[styles.statusText, { color: statusColor }]}>{shipment.status}</Text>
        </View>
      </View>

      {/* Route */}
      <View style={styles.routeRow}>
        <Text style={styles.city}>{shipment.origin}</Text>
        <View style={styles.routeLine}>
          <View style={styles.dot} />
          <View style={[styles.line, { backgroundColor: statusColor }]} />
          <Text style={styles.routeArrow}>✈</Text>
          <View style={[styles.line, { backgroundColor: statusColor }]} />
          <View style={styles.dot} />
        </View>
        <Text style={styles.city}>{shipment.destination}</Text>
      </View>

      {/* Progress */}
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: statusColor }]} />
      </View>
      <View style={styles.progressMeta}>
        <Text style={styles.metaText}>{progress}% complete</Text>
        <Text style={styles.metaText}>ETA {shipment.eta}</Text>
      </View>

      {/* Expanded Detail */}
      {expanded && (
        <View style={[styles.detail, { borderTopColor: statusColor }]}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Origin</Text>
            <Text style={styles.detailValue}>{shipment.origin}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Destination</Text>
            <Text style={styles.detailValue}>{shipment.destination}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={[styles.detailValue, { color: statusColor }]}>{shipment.status}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>ETA</Text>
            <Text style={styles.detailValue}>{shipment.eta}</Text>
          </View>
        </View>
      )}
      <Text style={styles.expandHint}>{expanded ? '▲ Tap to collapse' : '▼ Tap for details'}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card:          { backgroundColor: COLORS.card, borderRadius: RADIUS.md, padding: SPACING.md,
                   borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm },
  topRow:        { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
                   marginBottom: SPACING.sm },
  id:            { fontFamily: FONTS.ui, fontSize: 14, color: COLORS.heading, fontWeight: '700' },
  statusBadge:   { paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full,
                   borderWidth: 1 },
  statusText:    { fontFamily: FONTS.ui, fontSize: 10, fontWeight: '700' },
  routeRow:      { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.sm },
  city:          { fontFamily: FONTS.ui, fontSize: 12, color: COLORS.text, fontWeight: '600',
                   width: 70 },
  routeLine:     { flex: 1, flexDirection: 'row', alignItems: 'center' },
  dot:           { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.textMuted },
  line:          { flex: 1, height: 1, opacity: 0.5 },
  routeArrow:    { fontSize: 14, marginHorizontal: 2 },
  progressTrack: { height: 6, backgroundColor: 'rgba(255,255,255,0.06)',
                   borderRadius: RADIUS.full, marginBottom: 4 },
  progressFill:  { height: 6, borderRadius: RADIUS.full },
  progressMeta:  { flexDirection: 'row', justifyContent: 'space-between' },
  metaText:      { fontFamily: FONTS.ui, fontSize: 10, color: COLORS.textMuted },
  detail:        { marginTop: SPACING.sm, paddingTop: SPACING.sm,
                   borderTopWidth: 1, gap: 6 },
  detailRow:     { flexDirection: 'row', justifyContent: 'space-between' },
  detailLabel:   { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.textMuted },
  detailValue:   { fontFamily: FONTS.ui, fontSize: 11, color: COLORS.text, fontWeight: '600' },
  expandHint:    { fontFamily: FONTS.ui, fontSize: 9, color: COLORS.textMuted,
                   textAlign: 'center', marginTop: SPACING.sm },
});
