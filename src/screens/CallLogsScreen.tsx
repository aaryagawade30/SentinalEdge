import React, { useState } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp, CallRecord } from '../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../theme';

const getRiskColor = (score: number) => {
  if (score < 30) return COLORS.success;
  if (score < 70) return COLORS.warning;
  return COLORS.danger;
};

const formatTime = (ts: number) => {
  const diffHrs = Math.floor((Date.now() - ts) / 3600000);
  if (diffHrs < 1) return 'Just now';
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return `${Math.floor(diffHrs / 24)}d ago`;
};

const formatDuration = (s: number) => {
  if (s === 0) return 'No answer';
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
};

const TYPE_ICON: Record<string, string> = { incoming: '📲', outgoing: '📤', missed: '📵' };

const CallItem = ({ call, onPress }: { call: CallRecord; onPress: () => void }) => {
  const rc = getRiskColor(call.riskScore);
  return (
    <TouchableOpacity
      style={[styles.item, call.flagged && { borderColor: '#ef444430' }]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.avatar, { borderColor: rc }]}>
        <Text style={styles.avatarIcon}>{TYPE_ICON[call.type]}</Text>
        {call.flagged && <View style={[styles.riskDot, { backgroundColor: rc }]} />}
      </View>

      <View style={{ flex: 1 }}>
        <View style={styles.nameRow}>
          <Text style={styles.name}>{call.name}</Text>
          {call.flagged && (
            <View style={[styles.badge, { backgroundColor: rc + '22' }]}>
              <Text style={[styles.badgeText, { color: rc }]}>⚠ {call.riskScore}</Text>
            </View>
          )}
        </View>
        <Text style={styles.number}>{call.number}</Text>
        {call.riskReason && (
          <Text style={[styles.reason, { color: rc }]} numberOfLines={1}>{call.riskReason}</Text>
        )}
      </View>

      <View style={{ alignItems: 'flex-end' }}>
        <Text style={styles.time}>{formatTime(call.timestamp)}</Text>
        <Text style={styles.dur}>{formatDuration(call.duration)}</Text>
      </View>
    </TouchableOpacity>
  );
};

export default function CallLogsScreen({ navigation }: any) {
  const { callLogs } = useApp();
  const [filter, setFilter] = useState<'all' | 'flagged' | 'safe'>('all');
  const [search, setSearch] = useState('');

  const filtered = callLogs
    .filter(c => filter === 'all' ? true : filter === 'flagged' ? c.flagged : !c.flagged)
    .filter(c =>
      c.name.toLowerCase().includes(search.toLowerCase()) || c.number.includes(search)
    );

  const flaggedCount = callLogs.filter(c => c.flagged).length;

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Text style={styles.title}>Call Logs</Text>
        <Text style={styles.sub}>{callLogs.length} total calls</Text>
      </View>

      <View style={styles.searchBar}>
        <Text style={{ fontSize: 15, marginRight: 8 }}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search name or number..."
          placeholderTextColor={COLORS.textMuted}
          value={search}
          onChangeText={setSearch}
          selectionColor={COLORS.accent}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Text style={{ color: COLORS.textMuted, fontSize: 18 }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.filterRow}>
        {([
          { key: 'all', label: 'All' },
          { key: 'flagged', label: `Flagged  ${flaggedCount}` },
          { key: 'safe', label: 'Safe' },
        ] as const).map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterBtn, filter === f.key && styles.filterBtnOn]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterTxt, filter === f.key && styles.filterTxtOn]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id}
        renderItem={({ item }) => (
          <CallItem call={item} onPress={() => navigation.navigate('Alert', { call: item })} />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={{ fontSize: 44 }}>📭</Text>
            <Text style={styles.emptyTxt}>No calls found</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  header: { paddingHorizontal: SPACING.md, paddingTop: SPACING.md, marginBottom: SPACING.sm },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    marginHorizontal: SPACING.md, marginBottom: SPACING.sm,
    paddingHorizontal: SPACING.md, height: 46,
    borderWidth: 1, borderColor: COLORS.border,
  },
  searchInput: { flex: 1, color: COLORS.text, fontSize: 14 },
  filterRow: { flexDirection: 'row', paddingHorizontal: SPACING.md, gap: SPACING.sm, marginBottom: SPACING.sm },
  filterBtn: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: COLORS.border,
  },
  filterBtnOn: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  filterTxt: { fontSize: 12, color: COLORS.textMuted, fontWeight: '600' },
  filterTxtOn: { color: COLORS.white },
  list: { paddingHorizontal: SPACING.md, paddingBottom: 24 },
  item: {
    flexDirection: 'row', alignItems: 'center', gap: SPACING.sm,
    backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md,
    padding: SPACING.md, marginBottom: SPACING.sm,
    borderWidth: 1, borderColor: COLORS.border,
  },
  avatar: { width: 46, height: 46, borderRadius: 23, borderWidth: 2, backgroundColor: '#1a1a2e', alignItems: 'center', justifyContent: 'center', position: 'relative' },
  avatarIcon: { fontSize: 20 },
  riskDot: { position: 'absolute', top: 0, right: 0, width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: COLORS.bg },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 3 },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  badge: { paddingHorizontal: 7, paddingVertical: 2, borderRadius: RADIUS.full },
  badgeText: { fontSize: 11, fontWeight: '700' },
  number: { fontSize: 12, color: COLORS.textMuted },
  reason: { fontSize: 11, marginTop: 3, fontWeight: '500' },
  time: { fontSize: 11, color: COLORS.textMuted },
  dur: { fontSize: 11, color: COLORS.textSub, marginTop: 3 },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyTxt: { fontSize: 16, color: COLORS.textMuted },
});
