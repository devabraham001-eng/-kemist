import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const JOBS_BY_ID = {
  'job-1': {
    id: 'job-1',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    pickupArea: 'Ikeja GRA',
    dropoffArea: 'Allen Avenue, Ikeja',
    fullAddress: '14B Allen Avenue, Ikeja (near Chicken Republic)',
    landmark: 'Near Chicken Republic, Allen Avenue junction',
    distanceKm: '2.4',
    fare: 1450,
    baseFare: 800,
    distanceFare: 650,
    items: 3,
    rxHandleCare: true,
    coldChain: false,
  },
  'job-2': {
    id: 'job-2',
    pharmacy: "St. Mary's Pharmacy — Ikeja",
    pickupArea: 'Ikeja',
    dropoffArea: 'Oregun Road, Ikeja',
    fullAddress: '8 Oregun Road, Ikeja (opposite the car wash)',
    landmark: 'Opposite the car wash, Oregun Road',
    distanceKm: '3.1',
    fare: 1250,
    baseFare: 750,
    distanceFare: 500,
    items: 1,
    rxHandleCare: false,
    coldChain: false,
  },
  'job-3': {
    id: 'job-3',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    pickupArea: 'Ikeja GRA',
    dropoffArea: 'Ogba, Berger',
    fullAddress: '22 College Road, Ogba (beside the POS kiosk)',
    landmark: 'Beside the POS kiosk, College Road',
    distanceKm: '4.6',
    fare: 1800,
    baseFare: 900,
    distanceFare: 900,
    items: 2,
    rxHandleCare: false,
    coldChain: true,
  },
  'job-4': {
    id: 'job-4',
    pharmacy: 'CarePoint Pharmacy — Maryland',
    pickupArea: 'Maryland',
    dropoffArea: 'Anthony Village, Maryland',
    fullAddress: '5B Adeyemi Lawson Street, Anthony Village',
    landmark: 'Adeyemi Lawson Street, near the church',
    distanceKm: '5.2',
    fare: 1650,
    baseFare: 850,
    distanceFare: 800,
    items: 4,
    rxHandleCare: true,
    coldChain: false,
  },
};

function formatNaira(n) {
  return `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function FareRow({ label, value, strong, last }) {
  return (
    <View style={[styles.fareRowItem, !last && styles.fareRowDivider]}>
      <Text style={strong ? type.bodyStrong : type.caption}>{label}</Text>
      <Text
        style={[
          strong ? type.bodyStrong : type.body,
          { textAlign: 'right', fontVariant: ['tabular-nums'] },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

// Single job detail — fare BEFORE accepting; full address revealed only after accept (skill §9).
export default function JobDetail() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const jobId = params.jobId || 'job-1';
  const job = JOBS_BY_ID[jobId] || JOBS_BY_ID['job-1'];
  const [accepted, setAccepted] = useState(false);

  function onAccept() {
    setAccepted(true);
    setTimeout(() => {
      router.push({ pathname: '/(rider)/pickup', params: { role, jobId: job.id } });
    }, 600);
  }

  function onDecline() {
    router.replace({ pathname: '/(rider)/jobs', params: { role } });
  }

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <Pressable
            onPress={onAccept}
            disabled={accepted}
            accessibilityRole="button"
            accessibilityState={{ disabled: accepted }}
            accessibilityLabel={accepted ? 'Job accepted — opening pickup' : `Accept job for ${formatNaira(job.fare)}. One tap to accept.`}
            style={({ pressed }) => [
              styles.acceptBtn,
              accepted && styles.acceptBtnDone,
              pressed && !accepted && { opacity: 0.85 },
            ]}
          >
            <Text style={styles.acceptBtnText}>
              {accepted ? '✓ Accepted — opening pickup…' : `Accept job · ${formatNaira(job.fare)}`}
            </Text>
          </Pressable>
          <SecondaryButton label="Decline job" onPress={onDecline} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/(rider)/jobs', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Job details</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Check the fare and distance first — you earn exactly what is shown here.
        </Text>

        {/* Pickup */}
        <View style={styles.card}>
          <Text style={type.microLabel}>PICKUP</Text>
          <Text style={[type.title2, { marginTop: 6 }]}>{job.pharmacy}</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>Area: {job.pickupArea}</Text>
          <Text style={[type.caption, { marginTop: 6, fontVariant: ['tabular-nums'] }]}>
            {job.items} {job.items === 1 ? 'item' : 'items'} to collect
          </Text>
        </View>

        {/* Dropoff — area only before accept */}
        <View style={styles.card}>
          <Text style={type.microLabel}>DROPOFF AREA</Text>
          <Text style={[type.title2, { marginTop: 6 }]}>{job.dropoffArea}</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>Landmark: {job.landmark}</Text>
          <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
            Distance: {job.distanceKm} km from pickup
          </Text>
          {accepted ? (
            <View style={styles.revealedBox} accessibilityRole="alert">
              <Text style={[type.bodyStrong, { color: C.success }]}>✓ Accepted — full address now visible</Text>
              <Text style={[type.caption, { marginTop: 4, color: C.success }]}>{job.fullAddress}</Text>
            </View>
          ) : (
            <View style={styles.hiddenBox}>
              <Text style={type.bodyStrong}>Full address hidden for now</Text>
              <Text style={[type.caption, { marginTop: 4 }]}>
                For the customer’s privacy, the exact address is shown only after you accept this job.
              </Text>
            </View>
          )}
        </View>

        {/* Care flags */}
        {job.rxHandleCare ? (
          <View style={styles.rxBox} accessibilityRole="alert">
            <Text style={{ fontSize: 18 }}>⚠ </Text>
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: C.amber }]}>Rx — handle with care</Text>
              <Text style={[type.caption, { color: C.amber, marginTop: 2 }]}>
                This bag holds prescription medicine. Keep it sealed, upright and dry. Always hand it to the customer yourself.
              </Text>
            </View>
          </View>
        ) : null}
        {job.coldChain ? (
          <View style={styles.coldBox} accessibilityRole="alert">
            <Text style={{ fontSize: 18 }}>❄ </Text>
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: C.blueDark }]}>Cold chain — keep cool</Text>
              <Text style={[type.caption, { marginTop: 2 }]}>
                Keep the sealed bag out of the sun and deliver it first.
              </Text>
            </View>
          </View>
        ) : null}

        {/* Fare breakdown */}
        <View style={styles.card}>
          <Text style={type.title2}>Your fare</Text>
          <View style={{ marginTop: 8 }}>
            <FareRow label="Base fare" value={formatNaira(job.baseFare)} />
            <FareRow label={`Distance fare (${job.distanceKm} km)`} value={formatNaira(job.distanceFare)} />
            <FareRow label="You will earn" value={formatNaira(job.fare)} strong last />
          </View>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Fare is final — shown in full before you accept. Nothing is deducted at handover.
          </Text>
        </View>

        <Text style={[type.caption, { marginTop: 16 }]}>
          No connection when you tap Accept? Your acceptance is queued on this phone and sent when you are back online (demo).
        </Text>
        {accepted ? (
          <Text style={[type.caption, { marginTop: 8, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
            ✓ Job accepted (demo). Taking you to pickup…
          </Text>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  hiddenBox: { marginTop: 12, backgroundColor: C.canvas, borderRadius: 12, padding: 12 },
  revealedBox: {
    marginTop: 12, backgroundColor: C.successTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#BFE3CC',
  },
  rxBox: {
    flexDirection: 'row', gap: 8, marginTop: 16, backgroundColor: C.amberTint, borderRadius: 16, padding: 14,
  },
  coldBox: {
    flexDirection: 'row', gap: 8, marginTop: 12, backgroundColor: C.blueTint, borderRadius: 16, padding: 14,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
  fareRowItem: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 10,
  },
  fareRowDivider: { borderBottomWidth: 1, borderBottomColor: C.borderDecor },
  acceptBtn: {
    height: 60, borderRadius: 999, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 24, width: '100%',
  },
  acceptBtnDone: { backgroundColor: C.success },
  acceptBtnText: { fontFamily: FONT, fontSize: 18, lineHeight: 26, fontWeight: '700', color: '#FFFFFF', fontVariant: ['tabular-nums'] },
};
