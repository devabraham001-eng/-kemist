import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const SUBMITTED = [
  { label: 'Government ID', note: 'National ID — Tunde Adebayo' },
  { label: 'Selfie', note: 'Face photo' },
  { label: 'Vehicle', note: 'Motorbike · Plate KJA 482 AB' },
  { label: 'Bank account', note: 'GTBank •••• 4821 · Name matches ID ✓' },
];

const NEXT_STEPS = [
  {
    title: 'We check your documents',
    body: 'Our team checks your ID, selfie, bike and bank name match. This protects customers and earns you trust.',
  },
  {
    title: 'We message you the result',
    body: 'You will get an SMS and an in-app message as soon as verification is done — even if this app is closed.',
  },
  {
    title: 'You can go online',
    body: 'Once verified, go online on Jobs to pick up and deliver orders near Ikeja.',
  },
];

// Verification-pending state — must never be an empty/dead screen (skill rule 10).
export default function Pending() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const [checkedMsg, setCheckedMsg] = useState('');

  function onCheck() {
    setCheckedMsg('Checked just now (demo): still being reviewed. We will message you — no need to keep checking.');
  }

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <PrimaryButton label="Check status again" onPress={onCheck} />
          <SecondaryButton
            label="Preview rider home (demo)"
            onPress={() => router.push({ pathname: '/(rider)/jobs', params: { role } })}
          />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/(rider)/documents', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={styles.statusCard} accessibilityRole="alert">
          <View style={styles.statusIcon}>
            <Text style={{ color: C.amber, fontSize: 32, lineHeight: 38, fontWeight: '800' }}>◷</Text>
          </View>
          <Text style={[type.title1, { marginTop: 16, textAlign: 'center' }]} accessibilityRole="header">
            Verification in progress
          </Text>
          <Text style={[type.body, { color: C.text2, marginTop: 8, textAlign: 'center' }]}>
            Thanks, Tunde — we have your documents. We are checking them now.
          </Text>
          <View style={styles.timePill}>
            <Text style={[type.bodyStrong, { color: C.amber, fontVariant: ['tabular-nums'] }]}>
              ◷ Usually within 1–2 working days
            </Text>
          </View>
          {checkedMsg ? (
            <Text style={[type.caption, { marginTop: 12, textAlign: 'center', color: C.success, fontWeight: '600' }]} accessibilityRole="status">
              ✓ {checkedMsg}
            </Text>
          ) : null}
        </View>

        <Text style={[type.title2, { marginTop: 24 }]}>Documents you sent</Text>
        <View style={styles.card}>
          {SUBMITTED.map((item, i) => (
            <View
              key={item.label}
              style={[
                styles.row,
                i < SUBMITTED.length - 1 && styles.rowDivider,
              ]}
            >
              <View style={styles.checkTile}>
                <Text style={{ color: C.success, fontSize: 18, lineHeight: 22, fontWeight: '800' }}>✓</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{item.label}</Text>
                <Text style={type.caption}>{item.note}</Text>
              </View>
              <Text style={[type.caption, { color: C.success, fontWeight: '600' }]}>Submitted</Text>
            </View>
          ))}
        </View>

        <Text style={[type.title2, { marginTop: 24 }]}>What happens next</Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {NEXT_STEPS.map((step, i) => (
            <View key={step.title} style={styles.stepCard}>
              <View style={styles.stepNumber}>
                <Text style={[type.bodyStrong, { color: '#FFFFFF', fontVariant: ['tabular-nums'] }]}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{step.title}</Text>
                <Text style={[type.caption, { marginTop: 2 }]}>{step.body}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.supportCard}>
          <Text style={type.bodyStrong}>Need help with verification?</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>
            Talk to Rider Support, Monday–Saturday, 8am–8pm. Demo number — no real call is made from this preview.
          </Text>
          <Pressable
            onPress={() => Linking.openURL('tel:07001234567').catch(() => {})}
            accessibilityRole="link"
            accessibilityLabel="Call Rider Support on 0700 123 4567 (demo)"
            style={({ pressed }) => [styles.callBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.callBtnText}>Call Rider Support · 0700 123 4567</Text>
          </Pressable>
          <View style={{ alignItems: 'flex-start', marginTop: 4 }}>
            <GhostLinkButton
              label="Edit my documents"
              onPress={() => router.replace({ pathname: '/(rider)/documents', params: { role } })}
            />
          </View>
        </View>

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          You do not need a connection to wait — we will SMS you when you are verified.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  statusCard: {
    backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A', borderRadius: 24,
    padding: 20, alignItems: 'center', marginTop: 8,
  },
  statusIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.paper,
    borderWidth: 1, borderColor: '#E8C86A', alignItems: 'center', justifyContent: 'center',
  },
  timePill: {
    marginTop: 14, backgroundColor: C.paper, borderRadius: 999, paddingHorizontal: 14,
    minHeight: 40, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#E8C86A',
  },
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 12,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10 },
  rowDivider: { borderBottomWidth: 1, borderBottomColor: C.borderDecor },
  checkTile: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: C.successTint,
    alignItems: 'center', justifyContent: 'center',
  },
  stepCard: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start',
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor, padding: 16,
  },
  stepNumber: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  supportCard: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  callBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12,
  },
  callBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, fontVariant: ['tabular-nums'] },
};
