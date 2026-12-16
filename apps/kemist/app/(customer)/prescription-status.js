import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type } from '../../components/ui';

const STEPS = [
  { icon: '✓', label: 'Received', time: 'Today, 10:41 am', state: 'done' },
  { icon: '◐', label: 'Pharmacist reviewing', time: 'Started today, 10:44 am · usually within 60 minutes', state: 'active' },
  { icon: '💬', label: 'Substitution or clarification, if needed', time: 'We will message you here if anything is unclear', state: 'upcoming' },
  { icon: '✓', label: 'Ready to pay', time: 'You will see the full total before paying', state: 'upcoming' },
];

const PHARMACIST = {
  initials: 'FO',
  name: 'Pharmacist Funmi Okafor',
  pcn: 'PCN № PCN-LAG-04521',
  pharmacy: 'Green Cross Pharmacy, Ikeja',
};

// Prescription status — demo state: step 2 (Pharmacist reviewing) is active.
export default function PrescriptionStatus() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [notice, setNotice] = useState('');

  return (
    <ScreenShell
      footer={
        <View>
          {notice ? (
            <Text style={[type.caption, { color: C.success, fontWeight: '600', marginBottom: 8 }]} accessibilityRole="status">✓ {notice}</Text>
          ) : null}
          <PrimaryButton label="Message pharmacist" onPress={() => setNotice('Messaging is a demo in this preview — in the live app your message opens here.')} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Home" onRight={() => router.push({ pathname: '/home', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Prescription status</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Your prescription for Green Cross Pharmacy, Ikeja. We’ll update this screen as the pharmacist reviews it.
        </Text>

        <View style={[styles.statusBanner, { backgroundColor: C.blueTint, borderColor: '#CFE0FF' }]}>
          <Text style={[type.bodyStrong, { color: C.blueDark }]}>◐ Pharmacist reviewing</Text>
          <Text style={[type.caption, { marginTop: 4, color: C.text1 }]}>
            Received today at 10:41 am. Most prescriptions are reviewed within 60 minutes (demo).
          </Text>
        </View>

        <View style={styles.card} accessibilityLabel="Prescription progress, step 2 of 4: Pharmacist reviewing">
          <Text style={type.title2}>Progress</Text>
          <View style={{ marginTop: 16, gap: 0 }}>
            {STEPS.map((step, i) => (
              <View key={step.label} style={styles.stepRow}>
                <View style={styles.stepRail}>
                  <View
                    style={[
                      styles.stepDot,
                      step.state === 'done' && styles.stepDone,
                      step.state === 'active' && styles.stepActive,
                      step.state === 'upcoming' && styles.stepUpcoming,
                    ]}
                  >
                    <Text
                      style={[
                        styles.stepIcon,
                        step.state === 'done' && { color: '#FFFFFF' },
                        step.state === 'active' && { color: C.blueDark },
                        step.state === 'upcoming' && { color: C.text3 },
                      ]}
                    >
                      {step.icon}
                    </Text>
                  </View>
                  {i < STEPS.length - 1 ? (
                    <View style={[styles.stepLine, step.state === 'done' && styles.stepLineDone]} />
                  ) : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 20 }}>
                  <Text
                    style={[
                      type.bodyStrong,
                      step.state === 'upcoming' && { color: C.text2, fontWeight: '400' },
                    ]}
                  >
                    {step.label}
                    {step.state === 'done' ? ' · Done' : ''}
                    {step.state === 'active' ? ' · Now' : ''}
                  </Text>
                  <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>{step.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Your pharmacist</Text>
          <View style={styles.pharmacistRow}>
            <View style={styles.photoPlaceholder} accessibilityLabel="Pharmacist photo placeholder">
              <Text style={styles.initials}>{PHARMACIST.initials}</Text>
              <Text style={type.caption}>Photo</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>{PHARMACIST.name}</Text>
              <Text style={type.caption}>✓ Licensed pharmacist · {PHARMACIST.pcn}</Text>
              <Text style={type.caption}>{PHARMACIST.pharmacy}</Text>
            </View>
          </View>
          <Text style={[type.caption, { marginTop: 10 }]}>
            “Checked by Pharmacist Funmi Okafor” will appear on your order before it is packed.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Your prescription photo</Text>
          <View style={styles.thumbnail} accessibilityLabel="Prescription photo thumbnail placeholder">
            <Text style={{ fontSize: 32 }}>📄</Text>
            <Text style={[type.caption, { marginTop: 8, textAlign: 'center' }]}>
              Prescription photo (demo thumbnail){'\n'}Uploaded today, 10:41 am · 1 photo
            </Text>
          </View>
          <Text style={[type.caption, { marginTop: 10 }]}>
            Only {PHARMACIST.pharmacy} can see this photo. The rider cannot.
          </Text>
        </View>

        <View style={styles.slaBox} accessibilityRole="alert">
          <Text style={[type.bodyStrong, { color: C.amber }]}>⏳ Taking longer than usual?</Text>
          <Text style={[type.body, { color: C.amber, marginTop: 6 }]}>
            If we have not updated you within 60 minutes, don’t wait — message the pharmacist above, or call
            the pharmacy directly. If you feel very unwell, call 112 at once.
          </Text>
          <Text style={[type.caption, { color: C.amber, marginTop: 8 }]}>
            Demo note: this is the fallback copy shown if review passes the expected wait.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  statusBanner: { marginTop: 20, borderWidth: 1, borderRadius: 16, padding: 16 },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  stepRow: { flexDirection: 'row', gap: 12 },
  stepRail: { alignItems: 'center', width: 40 },
  stepDot: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.borderDecor, backgroundColor: C.canvas,
  },
  stepDone: { backgroundColor: C.success, borderColor: C.success },
  stepActive: { backgroundColor: C.blueTint, borderColor: C.blue },
  stepUpcoming: { backgroundColor: C.canvas, borderColor: C.borderDecor },
  stepIcon: { fontSize: 18, lineHeight: 22, fontWeight: '700' },
  stepLine: { width: 2, flex: 1, minHeight: 20, backgroundColor: C.borderDecor, marginVertical: 2 },
  stepLineDone: { backgroundColor: C.success },
  pharmacistRow: { flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: 14 },
  photoPlaceholder: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: C.blueTint,
    borderWidth: 1, borderColor: '#CFE0FF', alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 22, lineHeight: 26, fontWeight: '700', color: C.blueDark },
  thumbnail: {
    marginTop: 14, backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 16, padding: 20, alignItems: 'center', justifyContent: 'center', minHeight: 120,
  },
  slaBox: {
    marginTop: 16, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 16, padding: 16,
  },
};
