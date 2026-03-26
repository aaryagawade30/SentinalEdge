import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp, TrustedContact } from '../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../theme';

const { width } = Dimensions.get('window');
const BAR_MAX = 56;

const HourBars = ({ peakHours }: { peakHours: number[] }) => {
  const activity: Record<number, number> = {
    0: 2, 1: 0, 2: 0, 3: 0, 4: 1, 5: 3, 6: 8, 7: 15,
    8: 32, 9: 55, 10: 62, 11: 58, 12: 40, 13: 30,
    14: 58, 15: 65, 16: 60, 17: 45, 18: 30, 19: 25,
    20: 55, 21: 60, 22: 35, 23: 18,
  };
  const max = Math.max(...Object.values(activity));
  return (
    <View>
      <View style={chart.bars}>
        {Array.from({ length: 24 }, (_, h) => {
          const h2 = (activity[h] / max) * BAR_MAX;
          const isPeak = peakHours.includes(h);
          return (
            <View key={h} style={chart.barWrap}>
              <View style={[chart.bar, { height: Math.max(h2, 2), backgroundColor: isPeak ? COLORS.accentLight : COLORS.border }]} />
              {h % 6 === 0 && <Text style={chart.barLabel}>{h}</Text>}
            </View>
          );
        })}
      </View>
      <Text style={chart.caption}>Purple = your peak hours</Text>
    </View>
  );
};

const chart = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: BAR_MAX + 16, marginTop: SPACING.sm },
  barWrap: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '80%', borderRadius: 2 },
  barLabel: { fontSize: 7, color: COLORS.textMuted, marginTop: 3 },
  caption: { fontSize: 11, color: COLORS.textMuted, textAlign: 'center', marginTop: SPACING.sm },
});

const ContactCard = ({ c }: { c: TrustedContact }) => {
  const days = Math.floor((Date.now() - c.lastCalled) / 86400000);
  return (
    <View style={cc.row}>
      <View style={cc.avatar}>
        <Text style={cc.initial}>{c.name[0]}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={cc.name}>{c.name}</Text>
        <Text style={cc.number}>{c.number}</Text>
        <View style={cc.stats}>
          <Text style={cc.stat}>📞 {c.callCount}</Text>
          <Text style={cc.stat}>⏱ ~{Math.floor(c.avgCallDuration / 60)}m</Text>
          <Text style={cc.stat}>📅 {days === 0 ? 'Today' : `${days}d ago`}</Text>
        </View>
      </View>
      <View style={cc.trust}>
        <Text style={cc.trustIcon}>✓</Text>
        <Text style={cc.trustLabel}>Trusted</Text>
      </View>
    </View>
  );
};
const cc = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: SPACING.md, borderTopWidth: 1, borderTopColor: COLORS.border, gap: SPACING.sm },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: COLORS.accentGlow, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.accent },
  initial: { fontSize: 18, fontWeight: '700', color: COLORS.accentLight },
  name: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  number: { fontSize: 12, color: COLORS.textMuted, marginBottom: 4 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { fontSize: 11, color: COLORS.textSub },
  trust: { alignItems: 'center' },
  trustIcon: { fontSize: 18, color: COLORS.success, fontWeight: '800' },
  trustLabel: { fontSize: 9, color: COLORS.success, fontWeight: '700' },
});

export default function ProfileScreen() {
  const { behaviorProfile, callLogs } = useApp();
  const total = callLogs.length;
  const flagged = callLogs.filter(c => c.flagged).length;
  const safeRate = total > 0 ? Math.round(((total - flagged) / total) * 100) : 100;
  const modelPct = Math.min(Math.round((behaviorProfile.totalCallsAnalyzed / 200) * 100), 100);
  const modelStatus = behaviorProfile.totalCallsAnalyzed > 100 ? '🟢 Well-Trained' : behaviorProfile.totalCallsAnalyzed > 50 ? '🟡 Training' : '🔴 Learning';

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        <View style={s.header}>
          <Text style={s.title}>Behavior Profile</Text>
          <Text style={s.sub}>Built entirely on your device</Text>
        </View>

        {/* Headline stats */}
        <View style={s.triCard}>
          {[
            { val: behaviorProfile.totalCallsAnalyzed.toString(), label: 'Analyzed' },
            { val: `${safeRate}%`, label: 'Safe Rate' },
            { val: behaviorProfile.trustedContacts.length.toString(), label: 'Trusted' },
          ].map((item, i) => (
            <React.Fragment key={item.label}>
              {i > 0 && <View style={s.divider} />}
              <View style={s.triItem}>
                <Text style={s.triVal}>{item.val}</Text>
                <Text style={s.triLabel}>{item.label}</Text>
              </View>
            </React.Fragment>
          ))}
        </View>

        {/* Model status */}
        <View style={s.card}>
          <View style={s.cardRow}>
            <Text style={s.cardTitle}>🧠 Model Status</Text>
            <View style={s.statusBadge}><Text style={s.statusBadgeTxt}>{modelStatus}</Text></View>
          </View>
          <View style={s.progressTrack}>
            <View style={[s.progressFill, { width: `${modelPct}%` }]} />
          </View>
          <Text style={s.progressLabel}>{behaviorProfile.totalCallsAnalyzed} / 200 calls for full accuracy</Text>
          <Text style={s.cardDesc}>
            Your behavioral model learns from call frequency, timing, duration, and contact identity — entirely on-device. No data is uploaded anywhere.
          </Text>
        </View>

        {/* Activity chart */}
        <View style={s.card}>
          <Text style={s.cardTitle}>🕐 Call Activity by Hour</Text>
          <HourBars peakHours={behaviorProfile.peakHours} />
        </View>

        {/* Trusted contacts */}
        <View style={s.card}>
          <Text style={s.cardTitle}>👥 Trusted Contacts</Text>
          <Text style={s.cardSub}>Contacts with verified behavioral profiles</Text>
          {behaviorProfile.trustedContacts.map(c => <ContactCard key={c.id} c={c} />)}
        </View>

        {/* Privacy */}
        <View style={s.privacyCard}>
          <Text style={s.privacyTitle}>🔒 Your Data, Your Device</Text>
          {[
            'No call data or audio is uploaded',
            'No cloud servers involved in any analysis',
            'Behavioral model stored only on-device',
            'You can delete your profile at any time',
          ].map((pt, i) => (
            <View key={i} style={s.privacyRow}>
              <Text style={s.privacyCheck}>✓</Text>
              <Text style={s.privacyTxt}>{pt}</Text>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={s.resetBtn}
          onPress={() => Alert.alert('Reset Profile?', 'This deletes all learned behavior data. SentinelEdge will start learning from scratch.', [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Reset', style: 'destructive', onPress: () => {} },
          ])}
        >
          <Text style={s.resetTxt}>🗑️  Reset Behavior Profile</Text>
        </TouchableOpacity>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingHorizontal: SPACING.md, paddingBottom: 30 },
  header: { paddingTop: SPACING.md, marginBottom: SPACING.md },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  triCard: { flexDirection: 'row', backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  divider: { width: 1, backgroundColor: COLORS.border },
  triItem: { flex: 1, alignItems: 'center', padding: SPACING.md },
  triVal: { fontSize: 26, fontWeight: '800', color: COLORS.accentLight },
  triLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: SPACING.sm },
  cardSub: { fontSize: 12, color: COLORS.textMuted, marginTop: -6, marginBottom: SPACING.sm },
  cardDesc: { fontSize: 13, color: COLORS.textSub, lineHeight: 20, marginTop: SPACING.sm },
  statusBadge: { backgroundColor: COLORS.successBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  statusBadgeTxt: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  progressTrack: { height: 8, backgroundColor: COLORS.border, borderRadius: RADIUS.full, overflow: 'hidden', marginBottom: 5 },
  progressFill: { height: '100%', backgroundColor: COLORS.accentLight, borderRadius: RADIUS.full },
  progressLabel: { fontSize: 11, color: COLORS.textMuted },
  privacyCard: { backgroundColor: '#0a130f', borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.success + '40' },
  privacyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.success, marginBottom: SPACING.sm },
  privacyRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  privacyCheck: { color: COLORS.success, fontWeight: '800', fontSize: 14 },
  privacyTxt: { fontSize: 13, color: COLORS.textSub },
  resetBtn: { borderWidth: 1, borderColor: COLORS.danger + '60', borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', marginBottom: 10 },
  resetTxt: { color: COLORS.danger, fontWeight: '700', fontSize: 14 },
});
