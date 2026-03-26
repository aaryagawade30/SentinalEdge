import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useApp } from '../context/AppContext';
import { COLORS, SPACING, RADIUS } from '../theme';

const Row = ({ icon, title, sub, value, onToggle, onPress }: {
  icon: string; title: string; sub?: string;
  value?: boolean; onToggle?: (v: boolean) => void; onPress?: () => void;
}) => (
  <TouchableOpacity style={s.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
    <View style={s.rowIcon}><Text style={{ fontSize: 18 }}>{icon}</Text></View>
    <View style={{ flex: 1 }}>
      <Text style={s.rowTitle}>{title}</Text>
      {sub && <Text style={s.rowSub}>{sub}</Text>}
    </View>
    {onToggle !== undefined && value !== undefined
      ? <Switch value={value} onValueChange={onToggle} trackColor={{ false: COLORS.border, true: COLORS.accent }} thumbColor={value ? COLORS.white : COLORS.textMuted} />
      : onPress ? <Text style={{ color: COLORS.textMuted, fontSize: 22 }}>›</Text> : null}
  </TouchableOpacity>
);

const SectionLabel = ({ label }: { label: string }) => (
  <Text style={s.sectionLabel}>{label}</Text>
);

export default function SettingsScreen() {
  const { isProtectionActive, toggleProtection, clearLogs } = useApp();
  const [sound, setSound] = useState(true);
  const [vibration, setVibration] = useState(true);
  const [autoBlock, setAutoBlock] = useState(false);
  const [learnMissed, setLearnMissed] = useState(true);
  const [showScore, setShowScore] = useState(true);
  const [sensitivity, setSensitivity] = useState<'Low' | 'Medium' | 'High'>('Medium');

  return (
    <SafeAreaView style={s.safe}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>

        <View style={s.header}>
          <Text style={s.title}>Settings</Text>
          <Text style={s.sub}>Customize SentinelEdge</Text>
        </View>

        <SectionLabel label="PROTECTION" />
        <View style={s.card}>
          <Row icon="🛡️" title="Active Protection" sub="Monitor and analyze incoming calls" value={isProtectionActive} onToggle={toggleProtection} />
          <View style={s.divider} />
          <Row icon="🤖" title="Auto-Block High Risk" sub="Auto block calls with risk score ≥ 90" value={autoBlock} onToggle={setAutoBlock} />
          <View style={s.divider} />
          <Row icon="📊" title="Show Risk Score" sub="Display risk score on incoming call screen" value={showScore} onToggle={setShowScore} />
        </View>

        <SectionLabel label="DETECTION SENSITIVITY" />
        <View style={s.card}>
          <Text style={s.sensitivityDesc}>
            Controls how aggressively SentinelEdge flags suspicious calls. Higher sensitivity may produce more alerts.
          </Text>
          <View style={s.sensRow}>
            {(['Low', 'Medium', 'High'] as const).map(lvl => (
              <TouchableOpacity
                key={lvl}
                style={[s.sensBtn, sensitivity === lvl && s.sensBtnOn]}
                onPress={() => setSensitivity(lvl)}
              >
                <Text style={[s.sensTxt, sensitivity === lvl && s.sensTxtOn]}>{lvl}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <SectionLabel label="ALERTS" />
        <View style={s.card}>
          <Row icon="🔔" title="Sound Alert" sub="Play sound for high-risk calls" value={sound} onToggle={setSound} />
          <View style={s.divider} />
          <Row icon="📳" title="Vibration" sub="Vibrate on suspicious calls" value={vibration} onToggle={setVibration} />
        </View>

        <SectionLabel label="LEARNING" />
        <View style={s.card}>
          <Row icon="🧠" title="Learn from Missed Calls" sub="Include missed calls in pattern analysis" value={learnMissed} onToggle={setLearnMissed} />
        </View>

        <SectionLabel label="DATA & PRIVACY" />
        <View style={s.card}>
          <Row icon="🗂️" title="Clear Call Logs" sub="Remove all recorded call history"
            onPress={() => Alert.alert('Clear Logs?', 'This will remove all call history from SentinelEdge.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Clear', style: 'destructive', onPress: clearLogs }])} />
          <View style={s.divider} />
          <Row icon="🗑️" title="Reset Behavior Profile" sub="Delete all learned behavior data"
            onPress={() => Alert.alert('Reset Profile?', 'SentinelEdge will start learning from scratch.', [{ text: 'Cancel', style: 'cancel' }, { text: 'Reset', style: 'destructive', onPress: () => {} }])} />
          <View style={s.divider} />
          <Row icon="📤" title="Export Profile Report" sub="Save anonymized behavior summary"
            onPress={() => Alert.alert('Coming Soon', 'Export feature coming in a future update.')} />
        </View>

        <SectionLabel label="ABOUT" />
        <View style={s.card}>
          <View style={{ padding: SPACING.md }}>
            <Text style={s.appName}>SentinelEdge</Text>
            <Text style={s.version}>Version 1.0.0 · Hackathon Prototype</Text>
            <Text style={s.about}>
              A device-native mobile security layer that detects impersonation and spoofed calls using personalized behavioral modeling — entirely on your device.
            </Text>
          </View>
          <View style={s.divider} />
          <View style={s.privacyBanner}>
            <Text style={{ fontSize: 20 }}>🔒</Text>
            <Text style={s.privacyBannerTxt}>Zero data leaves your device. No cloud. No servers. No tracking.</Text>
          </View>
        </View>

        <View style={{ height: 30 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingHorizontal: SPACING.md },
  header: { paddingTop: SPACING.md, marginBottom: SPACING.md },
  title: { fontSize: 28, fontWeight: '800', color: COLORS.text },
  sub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  sectionLabel: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted, letterSpacing: 1.5, marginTop: SPACING.md, marginBottom: SPACING.sm },
  card: { backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, marginBottom: 2, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', padding: SPACING.md, gap: SPACING.md },
  rowIcon: { width: 38, height: 38, borderRadius: RADIUS.sm, backgroundColor: COLORS.bgCardAlt, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  rowSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, lineHeight: 17 },
  divider: { height: 1, backgroundColor: COLORS.border, marginLeft: SPACING.md + 38 + SPACING.md },
  sensitivityDesc: { fontSize: 13, color: COLORS.textSub, lineHeight: 19, padding: SPACING.md, paddingBottom: SPACING.sm },
  sensRow: { flexDirection: 'row', gap: SPACING.sm, padding: SPACING.md, paddingTop: 0 },
  sensBtn: { flex: 1, paddingVertical: 10, borderRadius: RADIUS.md, alignItems: 'center', backgroundColor: COLORS.bgCardAlt, borderWidth: 1, borderColor: COLORS.border },
  sensBtnOn: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  sensTxt: { fontSize: 13, fontWeight: '700', color: COLORS.textMuted },
  sensTxtOn: { color: COLORS.white },
  appName: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  version: { fontSize: 12, color: COLORS.textMuted, marginTop: 2, marginBottom: SPACING.sm },
  about: { fontSize: 13, color: COLORS.textSub, lineHeight: 20 },
  privacyBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: SPACING.md, backgroundColor: '#0a130f' },
  privacyBannerTxt: { flex: 1, fontSize: 12, color: COLORS.success, lineHeight: 18 },
});
