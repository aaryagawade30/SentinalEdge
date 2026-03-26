import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Animated, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../theme';

const PulseRing = ({ active }: { active: boolean }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: 1800, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ])
      ).start();
    } else {
      anim.stopAnimation();
      anim.setValue(0);
    }
  }, [active]);
  const scale = anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.35] });
  const opacity = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 0.1, 0] });
  return (
    <View style={pulseStyles.container} pointerEvents="none">
      <Animated.View style={[pulseStyles.ring, { transform: [{ scale }], opacity, borderColor: active ? COLORS.success : COLORS.border }]} />
    </View>
  );
};
const pulseStyles = StyleSheet.create({
  container: { position: 'absolute', width: 200, height: 200, alignItems: 'center', justifyContent: 'center' },
  ring: { width: 190, height: 190, borderRadius: 95, borderWidth: 2, position: 'absolute' },
});

export default function HomeScreen({ navigation }: any) {
  const { isProtectionActive, toggleProtection, riskStats, callLogs, behaviorProfile } = useApp();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: true }).start();
  }, []);

  const recentFlagged = callLogs.filter(c => c.flagged).slice(0, 3);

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

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.brand}>SentinelEdge</Text>
              <Text style={styles.tagline}>On-device call intelligence</Text>
            </View>
            <View style={[styles.activeBadge, { backgroundColor: isProtectionActive ? COLORS.successBg : COLORS.bgCardAlt, borderColor: isProtectionActive ? COLORS.success : COLORS.border }]}>
              <View style={[styles.activeDot, { backgroundColor: isProtectionActive ? COLORS.success : COLORS.textMuted }]} />
              <Text style={[styles.activeText, { color: isProtectionActive ? COLORS.success : COLORS.textMuted }]}>
                {isProtectionActive ? 'ACTIVE' : 'OFF'}
              </Text>
            </View>
          </View>

          {/* Shield */}
          <View style={styles.shieldSection}>
            <PulseRing active={isProtectionActive} />
            <TouchableOpacity
              style={[styles.shieldBtn, { borderColor: isProtectionActive ? COLORS.success : COLORS.textMuted }]}
              onPress={toggleProtection}
              activeOpacity={0.85}
            >
              <Text style={styles.shieldEmoji}>🛡️</Text>
              <Text style={[styles.shieldStatus, { color: isProtectionActive ? COLORS.success : COLORS.textMuted }]}>
                {isProtectionActive ? 'PROTECTED' : 'DISABLED'}
              </Text>
              <Text style={styles.shieldTap}>Tap to {isProtectionActive ? 'disable' : 'enable'}</Text>
            </TouchableOpacity>
          </View>

          {/* Stats */}
          <View style={styles.statsRow}>
            {[
              { label: 'Safe', value: riskStats.safe, color: COLORS.success, bg: COLORS.successBg },
              { label: 'Suspicious', value: riskStats.suspicious, color: COLORS.warning, bg: COLORS.warningBg },
              { label: 'High Risk', value: riskStats.blocked, color: COLORS.danger, bg: COLORS.dangerBg },
            ].map(s => (
              <View key={s.label} style={[styles.statCard, { borderColor: s.color + '40' }]}>
                <Text style={[styles.statVal, { color: s.color }]}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* Behavior summary */}
          <View style={styles.card}>
            <View style={styles.cardRow}>
              <Text style={styles.cardTitle}>📈 Behavior Profile</Text>
              <View style={styles.pill}>
                <Text style={styles.pillText}>{behaviorProfile.totalCallsAnalyzed} calls analyzed</Text>
              </View>
            </View>
            <View style={styles.profileGrid}>
              {[
                { val: `${Math.floor(behaviorProfile.avgCallDuration / 60)}m ${behaviorProfile.avgCallDuration % 60}s`, label: 'Avg Duration' },
                { val: `${behaviorProfile.trustedContacts.length}`, label: 'Trusted' },
                { val: `${behaviorProfile.flaggedCallsCount}`, label: 'Flagged Total' },
              ].map(item => (
                <View key={item.label} style={styles.profileItem}>
                  <Text style={styles.profileVal}>{item.val}</Text>
                  <Text style={styles.profileLabel}>{item.label}</Text>
                </View>
              ))}
            </View>
            <View style={styles.peakRow}>
              <Text style={styles.profileLabel}>Peak hours: </Text>
              {behaviorProfile.peakHours.slice(0, 5).map(h => (
                <View key={h} style={styles.hourChip}>
                  <Text style={styles.hourText}>{h}:00</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Recent Alerts */}
          {recentFlagged.length > 0 && (
            <View style={styles.card}>
              <View style={styles.cardRow}>
                <Text style={styles.cardTitle}>⚠️ Recent Alerts</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Calls')}>
                  <Text style={styles.link}>See all</Text>
                </TouchableOpacity>
              </View>
              {recentFlagged.map((call, i) => (
                <TouchableOpacity
                  key={call.id}
                  style={[styles.alertRow, i === 0 && { borderTopWidth: 0 }]}
                  onPress={() => navigation.navigate('Alert', { call })}
                >
                  <View style={[styles.riskBadge, { backgroundColor: getRiskColor(call.riskScore) + '22' }]}>
                    <Text style={[styles.riskNum, { color: getRiskColor(call.riskScore) }]}>{call.riskScore}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.alertName}>{call.name}</Text>
                    <Text style={styles.alertReason} numberOfLines={1}>{call.riskReason}</Text>
                  </View>
                  <View style={styles.timeCol}>
                    <Text style={styles.alertTime}>{formatTime(call.timestamp)}</Text>
                    <Text style={styles.alertArrow}>›</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {/* How it works */}
          <View style={[styles.card, { borderColor: COLORS.accentGlow }]}>
            <Text style={styles.cardTitle}>🔒 Privacy Guarantee</Text>
            <Text style={styles.privacyDesc}>SentinelEdge runs entirely on your device. Zero call data, audio, or metadata leaves your phone.</Text>
            {[
              { icon: '🧠', text: 'Learns your personal call patterns' },
              { icon: '📡', text: 'Detects spoofed & impersonated numbers' },
              { icon: '🔔', text: 'Alerts you instantly on anomalies' },
              { icon: '☁️', text: 'No cloud. No servers. No tracking.' },
            ].map((item, i) => (
              <View key={i} style={styles.featureRow}>
                <Text style={styles.featureIcon}>{item.icon}</Text>
                <Text style={styles.featureText}>{item.text}</Text>
              </View>
            ))}
          </View>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingHorizontal: SPACING.md, paddingBottom: 30 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: SPACING.md, marginBottom: SPACING.lg },
  brand: { fontSize: 26, fontWeight: '800', color: COLORS.text, letterSpacing: -0.5 },
  tagline: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  activeBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.full, borderWidth: 1 },
  activeDot: { width: 7, height: 7, borderRadius: 4 },
  activeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1 },

  shieldSection: { alignItems: 'center', justifyContent: 'center', marginVertical: SPACING.xl, height: 200 },
  shieldBtn: {
    width: 156, height: 156, borderRadius: 78, borderWidth: 2,
    backgroundColor: '#0f0f1a', alignItems: 'center', justifyContent: 'center',
    shadowColor: COLORS.success, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 10,
  },
  shieldEmoji: { fontSize: 46, marginBottom: 4 },
  shieldStatus: { fontSize: 13, fontWeight: '800', letterSpacing: 2 },
  shieldTap: { fontSize: 10, color: COLORS.textMuted, marginTop: 3 },

  statsRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  statCard: { flex: 1, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', borderWidth: 1 },
  statVal: { fontSize: 28, fontWeight: '800' },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2, textAlign: 'center' },

  card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  cardTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  pill: { backgroundColor: COLORS.accentGlow, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  pillText: { fontSize: 11, color: COLORS.accentLight, fontWeight: '600' },
  link: { fontSize: 13, color: COLORS.accentLight },

  profileGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: SPACING.sm },
  profileItem: { alignItems: 'center' },
  profileVal: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  profileLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  peakRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 4, marginTop: 4 },
  hourChip: { backgroundColor: COLORS.accentGlow, paddingHorizontal: 7, paddingVertical: 3, borderRadius: RADIUS.full },
  hourText: { fontSize: 10, color: COLORS.accentLight, fontWeight: '600' },

  alertRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderTopWidth: 1, borderTopColor: COLORS.border, gap: SPACING.sm },
  riskBadge: { width: 46, height: 46, borderRadius: RADIUS.sm, alignItems: 'center', justifyContent: 'center' },
  riskNum: { fontSize: 17, fontWeight: '900' },
  alertName: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  alertReason: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  timeCol: { alignItems: 'flex-end', gap: 2 },
  alertTime: { fontSize: 11, color: COLORS.textMuted },
  alertArrow: { fontSize: 22, color: COLORS.textMuted },

  privacyDesc: { fontSize: 13, color: COLORS.textSub, lineHeight: 20, marginBottom: SPACING.md },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  featureIcon: { fontSize: 17 },
  featureText: { fontSize: 13, color: COLORS.textSub, flex: 1 },
});
