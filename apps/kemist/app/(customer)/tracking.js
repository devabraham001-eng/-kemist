import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, ScreenShell, SecondaryButton, type } from '../../components/ui';

const STEPS = [
  { icon: '✓', label: 'Confirmed', time: 'Today, 11:05 am', state: 'done' },
  { icon: '✓', label: 'Packed', time: 'Today, 11:32 am · checked by Pharmacist Funmi Okafor', state: 'done' },
  { icon: '✓', label: 'Rider assigned', time: 'Today, 11:40 am', state: 'done' },
  { icon: '🚴', label: 'Out for delivery', time: 'Today, 11:52 am · on the way to your landmark', state: 'active' },
  { icon: '✓', label: 'Delivered', time: 'Not yet — your PIN will appear when the rider is arriving', state: 'upcoming' },
];

const RIDER = {
  initials: 'EN',
  name: 'Emeka Nwosu',
  plate: 'KJA 452 BD',
  phoneMasked: '0803 ••• 4567',
};

// Tracking — demo state: Out for delivery (step 4 of 5). Text status first; map is a static placeholder, no live GPS.
export default function Tracking() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [refreshedAt, setRefreshedAt] = useState('');

  function refresh() {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    setRefreshedAt(`Updated just now at ${hh}:${mm} (demo) — status has not changed.`);
  }

  return (
    <ScreenShell
      footer={
        <View>
          <SecondaryButton label="Refresh status" onPress={refresh} />
          {refreshedAt ? (
            <Text style={[type.caption, { marginTop: 8, textAlign: 'center' }]} accessibilityRole="status">✓ {refreshedAt}</Text>
          ) : null}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Orders" onRight={() => router.push({ pathname: '/orders', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Track your order</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Order KEM-2026-001 · Green Cross Pharmacy, Ikeja
        </Text>

        <View style={[styles.statusBanner, { backgroundColor: C.blueTint, borderColor: '#CFE0FF' }]}>
          <Text style={[type.bodyStrong, { color: C.blueDark }]}>🚴 Out for delivery</Text>
          <Text style={[type.caption, { marginTop: 4, color: C.text1 }]}>
            Your rider picked up your packed order at 11:52 am and is on the way to your landmark near Allen Avenue, Ikeja.
          </Text>
        </View>

        <View style={styles.card} accessibilityLabel="Delivery progress, step 4 of 5: Out for delivery">
          <Text style={type.title2}>Delivery progress</Text>
          <View style={{ marginTop: 16 }}>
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
                        step.state === 'upcoming' && { color: C.text3 },
                      ]}
                    >
                      {step.icon}
                    </Text>
                  </View>
                  {i < STEPS.length - 1 ? <View style={[styles.stepLine, step.state === 'done' && styles.stepLineDone]} /> : null}
                </View>
                <View style={{ flex: 1, paddingBottom: 20 }}>
                  <Text style={[type.bodyStrong, step.state === 'upcoming' && { color: C.text2, fontWeight: '400' }]}>
                    {step.label}
                    {step.state === 'done' ? ' · Done' : ''}
                    {step.state === 'active' ? ' · Now' : ''}
                  </Text>
                  <Text style={[type.caption, { marginTop: 2 }]}>{step.time}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Your rider</Text>
          <View style={styles.riderRow}>
            <View style={styles.photoPlaceholder} accessibilityLabel="Rider photo placeholder">
              <Text style={styles.initials}>{RIDER.initials}</Text>
              <Text style={type.caption}>Photo</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>{RIDER.name}</Text>
              <Text style={type.caption}>
                Plate: <Text style={{ fontWeight: '600', color: C.text1 }}>{RIDER.plate}</Text>
              </Text>
              <Text style={type.caption}>
                Phone: <Text style={{ fontVariant: ['tabular-nums'] }}>{RIDER.phoneMasked}</Text> (masked for your safety)
              </Text>
            </View>
          </View>
          <Text style={[type.caption, { marginTop: 10 }]}>
            Check the plate matches before you collect your medicine. In the live app you can message the rider here.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Map (demo placeholder)</Text>
          <View style={styles.mapBox} accessibilityLabel="Static map placeholder from Green Cross Pharmacy to your landmark near Allen Avenue, Ikeja. No live GPS in this demo.">
            <Text style={{ fontSize: 32 }}>🗺️</Text>
            <Text style={[type.bodyStrong, { marginTop: 10, textAlign: 'center' }]}>
              Green Cross Pharmacy → your landmark
            </Text>
            <Text style={[type.caption, { marginTop: 6, textAlign: 'center' }]}>
              Static picture only (demo) — we do not show live GPS. Text updates above still work when data is slow.
            </Text>
            <View style={styles.routePill}>
              <Text style={[type.caption, { fontWeight: '600', color: C.blueDark }]}>
                📍 0.8 km · ETA about 18 minutes (demo)
              </Text>
            </View>
          </View>
          <Pressable
            onPress={refresh}
            accessibilityRole="button"
            accessibilityLabel="Refresh delivery status"
            style={({ pressed }) => [styles.refreshBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={type.bodyStrong}>↻ Refresh status</Text>
          </Pressable>
          {refreshedAt ? (
            <Text style={[type.caption, { marginTop: 8 }]} accessibilityRole="status">✓ {refreshedAt}</Text>
          ) : null}
        </View>

        <View style={styles.pinCard} accessibilityRole="alert">
          <Text style={type.title2}>Handoff PIN</Text>
          <Text style={[type.body, { marginTop: 8 }]}>
            Your 4-digit PIN is hidden here for now. It will appear only when your rider is arriving.
          </Text>
          <View style={styles.pinHidden} accessibilityLabel="PIN hidden until rider arrives">
            <Text style={styles.pinDots}>• • • •</Text>
          </View>
          <Text style={[type.body, { color: C.danger, fontWeight: '600', marginTop: 12 }]}>
            ⚠ Never share this PIN before the rider arrives at your door. The rider must enter it when they hand over your medicine.
          </Text>
          <Text style={[type.caption, { marginTop: 6 }]}>
            Anyone with the PIN could collect a prescription order meant for you — keep it to yourself until handover.
          </Text>
        </View>

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          Something wrong with this delivery? Report it from your order in Orders.
        </Text>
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
  stepActiveText: { color: C.blueDark },
  stepUpcoming: { backgroundColor: C.canvas, borderColor: C.borderDecor },
  stepIcon: { fontSize: 18, lineHeight: 22, fontWeight: '700' },
  stepLine: { width: 2, flex: 1, minHeight: 20, backgroundColor: C.borderDecor, marginVertical: 2 },
  stepLineDone: { backgroundColor: C.success },
  riderRow: { flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: 14 },
  photoPlaceholder: {
    width: 72, height: 72, borderRadius: 36, backgroundColor: C.blueTint,
    borderWidth: 1, borderColor: '#CFE0FF', alignItems: 'center', justifyContent: 'center',
  },
  initials: { fontSize: 22, lineHeight: 26, fontWeight: '700', color: C.blueDark },
  mapBox: {
    marginTop: 14, backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 16, padding: 20, alignItems: 'center', minHeight: 180, justifyContent: 'center',
  },
  routePill: {
    marginTop: 14, backgroundColor: C.paper, borderRadius: 999, paddingHorizontal: 12,
    minHeight: 36, justifyContent: 'center', borderWidth: 1, borderColor: C.borderDecor,
  },
  refreshBtn: {
    marginTop: 12, minHeight: 52, borderRadius: 999, backgroundColor: C.paper,
    borderWidth: 1.5, borderColor: C.borderControl, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  pinCard: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  pinHidden: {
    marginTop: 14, borderRadius: 16, borderWidth: 1.5, borderColor: C.borderControl,
    borderStyle: 'dashed', backgroundColor: C.canvas, minHeight: 72,
    alignItems: 'center', justifyContent: 'center',
  },
  pinDots: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: C.text3, letterSpacing: 6 },
};
