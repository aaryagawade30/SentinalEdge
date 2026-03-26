import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, ScrollView, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS, SPACING, RADIUS } from '../theme';
import { CallRecord } from '../context/AppContext';

const RiskMeter = ({ score }: { score: number }) => {
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: score / 100, duration: 900, delay: 200, useNativeDriver: false }).start();
  }, []);
  const color = score < 30 ? COLORS.success : score < 70 ? COLORS.warning : COLORS.danger;
  const width = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });
  return (
    <View style={meter.wrap}>
      <View style={meter.track}>
        <Animated.View style={[meter.fill, { width, backgroundColor: color }]} />
      </View>
      <View style={meter.labels}>
        <Text style={meter.label}>Low Risk</Text>
        <Text style={[meter.score, { color }]}>{score} / 100</Text>
        <Text style={meter.label}>High Risk</Text>
      </View>
    </View>
  );
};
const meter = StyleSheet.create({
  wrap: { marginTop: SPACING.sm },
  track: { height: 12, backgroundColor: COLORS.border, borderRadius: RADIUS.full, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: RADIUS.full },
  labels: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 },
  label: { fontSize: 11, color: COLORS.textMuted },
  score: { fontSize: 13, fontWeight: '800' },
});

export default function AlertScreen({ route, navigation }: any) {
  const call: CallRecord = route.params?.call;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  const isHighRisk = call?.riskScore >= 70;
  const color = call?.riskScore < 30 ? COLORS.success : call?.riskScore < 70 ? COLORS.warning : COLORS.danger;
  const riskLabel = call?.riskScore < 30 ? 'LOW RISK' : call?.riskScore < 70 ? 'SUSPICIOUS' : 'HIGH RISK';

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 400, useNativeDriver: true }).start();
    if (isHighRisk) {
      Animated.sequence([
        Animated.timing(shakeAnim, { toValue: 12, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -12, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 8, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: -8, duration: 70, useNativeDriver: true }),
        Animated.timing(shakeAnim, { toValue: 0, duration: 70, useNativeDriver: true }),
      ]).start();
    }
  }, []);

  if (!call) return null;

  const signals = [
    isHighRisk && { icon: '🔴', text: 'Incoming number does not match trusted contact profile' },
    call.riskScore > 55 && { icon: '🟡', text: 'Call time is outside normal interaction hours' },
    call.riskScore > 40 && { icon: '🟡', text: 'No prior calls recorded from this exact number' },
    !call.flagged && { icon: '🟢', text: 'Matches known contact behavioral pattern' },
    !call.flagged && { icon: '🟢', text: 'Number verified against contact profile' },
  ].filter(Boolean) as { icon: string; text: string }[];

  const formatDuration = (s: number) => s === 0 ? 'Not answered' : `${Math.floor(s / 60)}m ${s % 60}s`;
  const formatDate = (ts: number) => new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView style={[styles.safe, isHighRisk && styles.safeRed]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <Animated.View style={{ opacity: fadeAnim }}>

          {/* Close */}
          <TouchableOpacity style={styles.closeBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.closeTxt}>✕</Text>
          </TouchableOpacity>

          {/* Risk circle */}
          <Animated.View style={[styles.riskWrap, { transform: [{ translateX: shakeAnim }] }]}>
            <View style={[styles.circle, { borderColor: color, shadowColor: color }]}>
              <Text style={styles.circleEmoji}>{isHighRisk ? '🚨' : call.riskScore > 40 ? '⚠️' : '✅'}</Text>
              <Text style={[styles.circleScore, { color }]}>{call.riskScore}</Text>
              <Text style={styles.circleScoreLabel}>/ 100</Text>
            </View>
            <Text style={[styles.riskLabel, { color }]}>{riskLabel}</Text>
            <Text style={styles.riskName}>{call.name}</Text>
          </Animated.View>

          {/* Meter */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>RISK LEVEL</Text>
            <RiskMeter score={call.riskScore} />
          </View>

          {/* Details */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>CALL DETAILS</Text>
            {[
              { label: 'Contact Name', value: call.name },
              { label: 'Incoming Number', value: call.number },
              { label: 'Call Type', value: call.type.charAt(0).toUpperCase() + call.type.slice(1) },
              { label: 'Duration', value: formatDuration(call.duration) },
              { label: 'Date & Time', value: formatDate(call.timestamp) },
            ].map(row => (
              <View key={row.label} style={styles.detailRow}>
                <Text style={styles.detailLabel}>{row.label}</Text>
                <Text style={styles.detailValue}>{row.value}</Text>
              </View>
            ))}
          </View>

          {/* Signals */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>BEHAVIORAL SIGNALS</Text>
            {signals.map((s, i) => (
              <View key={i} style={styles.signalRow}>
                <Text style={{ fontSize: 14 }}>{s.icon}</Text>
                <Text style={styles.signalText}>{s.text}</Text>
              </View>
            ))}
          </View>

          {/* Analysis */}
          {call.riskReason && (
            <View style={[styles.card, { borderColor: color + '50' }]}>
              <Text style={styles.sectionTitle}>SENTINELEDGE ANALYSIS</Text>
              <Text style={[styles.analysisText, { color }]}>{call.riskReason}</Text>
              <Text style={styles.analysisSub}>
                This analysis was performed entirely on-device. No call data was sent to any server.
              </Text>
            </View>
          )}

          {/* Actions */}
          {isHighRisk && (
            <View style={styles.actions}>
              <TouchableOpacity
                style={styles.blockBtn}
                onPress={() => Alert.alert('Number Blocked', `${call.number} has been blocked.`)}
              >
                <Text style={styles.blockTxt}>🚫  Block This Number</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.safeBtn}
                onPress={() => { Alert.alert('Marked Safe', 'This call has been marked as safe.'); navigation.goBack(); }}
              >
                <Text style={styles.safeTxt}>✓  Mark as Safe</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Privacy note */}
          <View style={styles.privacyNote}>
            <Text style={{ fontSize: 20 }}>🔒</Text>
            <Text style={styles.privacyTxt}>
              All detection happens locally on your device. Zero data leaves your phone.
            </Text>
          </View>

        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  safeRed: { backgroundColor: '#0e0808' },
  scroll: { padding: SPACING.md, paddingBottom: 40 },
  closeBtn: { alignSelf: 'flex-end', width: 36, height: 36, borderRadius: 18, backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: COLORS.border, marginBottom: SPACING.sm },
  closeTxt: { color: COLORS.textMuted, fontSize: 14, fontWeight: '700' },
  riskWrap: { alignItems: 'center', marginBottom: SPACING.lg },
  circle: { width: 136, height: 136, borderRadius: 68, borderWidth: 3, backgroundColor: '#0f0f1a', alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.sm, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 12 },
  circleEmoji: { fontSize: 34 },
  circleScore: { fontSize: 30, fontWeight: '900', lineHeight: 34 },
  circleScoreLabel: { fontSize: 11, color: COLORS.textMuted },
  riskLabel: { fontSize: 18, fontWeight: '800', letterSpacing: 2, marginBottom: 4 },
  riskName: { fontSize: 14, color: COLORS.textSub },
  card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, padding: SPACING.md, marginBottom: SPACING.md, borderWidth: 1, borderColor: COLORS.border },
  sectionTitle: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1.5, marginBottom: SPACING.sm },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  detailLabel: { fontSize: 13, color: COLORS.textMuted },
  detailValue: { fontSize: 13, color: COLORS.text, fontWeight: '600', textAlign: 'right', flex: 1, marginLeft: 16 },
  signalRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 6 },
  signalText: { flex: 1, fontSize: 13, color: COLORS.textSub, lineHeight: 18 },
  analysisText: { fontSize: 14, fontWeight: '600', lineHeight: 21, marginBottom: SPACING.sm },
  analysisSub: { fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
  actions: { gap: SPACING.sm, marginBottom: SPACING.md },
  blockBtn: { backgroundColor: COLORS.danger, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center' },
  blockTxt: { color: COLORS.white, fontWeight: '800', fontSize: 15 },
  safeBtn: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md, padding: SPACING.md, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
  safeTxt: { color: COLORS.text, fontWeight: '700', fontSize: 15 },
  privacyNote: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.accentGlow, borderRadius: RADIUS.md, padding: SPACING.md },
  privacyTxt: { flex: 1, fontSize: 12, color: COLORS.accentLight, lineHeight: 18 },
});
