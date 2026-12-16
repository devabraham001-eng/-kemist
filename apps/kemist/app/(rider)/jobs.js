import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, ScreenShell, type, FONT } from '../../components/ui';

const JOBS = [
  {
    id: 'job-1',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    pickupArea: 'Ikeja GRA',
    dropoffArea: 'Allen Avenue, Ikeja',
    distanceKm: '2.4',
    fare: 1450,
    items: 3,
    rxHandleCare: true,
    coldChain: false,
  },
  {
    id: 'job-2',
    pharmacy: "St. Mary's Pharmacy — Ikeja",
    pickupArea: 'Ikeja',
    dropoffArea: 'Oregun Road, Ikeja',
    distanceKm: '3.1',
    fare: 1250,
    items: 1,
    rxHandleCare: false,
    coldChain: false,
  },
  {
    id: 'job-3',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    pickupArea: 'Ikeja GRA',
    dropoffArea: 'Ogba, Berger',
    distanceKm: '4.6',
    fare: 1800,
    items: 2,
    rxHandleCare: false,
    coldChain: true,
  },
  {
    id: 'job-4',
    pharmacy: 'CarePoint Pharmacy — Maryland',
    pickupArea: 'Maryland',
    dropoffArea: 'Anthony Village, Maryland',
    distanceKm: '5.2',
    fare: 1650,
    items: 4,
    rxHandleCare: true,
    coldChain: false,
  },
];

const TODAY_EARNINGS = 6300;
const TODAY_TRIPS = 4;

function formatNaira(n) {
  return `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function JobCard({ job, role, isNext }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/(rider)/job-detail', params: { role, jobId: job.id } })}
      accessibilityRole="button"
      accessibilityLabel={`${isNext ? 'Next job. ' : ''}Pickup ${job.pharmacy}, ${job.pickupArea}. Dropoff area ${job.dropoffArea}, ${job.distanceKm} kilometres. Fare ${formatNaira(job.fare)} before you accept. ${job.items} items.${job.rxHandleCare ? ' Prescription medicine — handle with care.' : ''}${job.coldChain ? ' Cold chain items.' : ''} Tap to view job.`}
      style={({ pressed }) => [
        styles.jobCard,
        isNext && styles.jobCardNext,
        pressed && { opacity: 0.85 },
      ]}
    >
      {isNext ? (
        <Text style={[type.microLabel, { color: C.ink, marginBottom: 6 }]}>NEXT JOB</Text>
      ) : null}
      <Text style={type.title2}>{job.pharmacy}</Text>
      <Text style={[type.caption, { marginTop: 4 }]}>
        Pickup: {job.pickupArea} · Dropoff area: <Text style={{ fontWeight: '600', color: C.text1 }}>{job.dropoffArea}</Text>
      </Text>
      <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
        {job.distanceKm} km · {job.items} {job.items === 1 ? 'item' : 'items'}
      </Text>

      {(job.rxHandleCare || job.coldChain) ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          {job.rxHandleCare ? (
            <View style={styles.rxFlag} accessibilityLabel="Prescription medicine — handle with care">
              <Text style={styles.rxFlagText}>⚠ Rx · Handle with care</Text>
            </View>
          ) : null}
          {job.coldChain ? (
            <View style={styles.coldFlag} accessibilityLabel="Cold chain — keep bag sealed and cool">
              <Text style={styles.coldFlagText}>❄ Cold chain</Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.fareRow}>
        <View>
          <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>{formatNaira(job.fare)}</Text>
          <Text style={type.caption}>Fare — shown before you accept</Text>
        </View>
        <Text style={[type.bodyStrong, { color: C.blue }]}>View job ›</Text>
      </View>
    </Pressable>
  );
}

// Rider home — design.md §5 role-home summary + skill.md §9: online toggle, earnings today, next-job card, job list.
export default function Jobs() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const [online, setOnline] = useState(true);

  return (
    <ScreenShell
      footer={
        <View>
          <View style={styles.navRow}>
            <GhostLinkButton
              label="View earnings"
              onPress={() => router.push({ pathname: '/(rider)/earnings', params: { role } })}
            />
            <GhostLinkButton
              label="Trip history"
              onPress={() => router.push({ pathname: '/(rider)/trips', params: { role } })}
            />
          </View>
          <EmergencyFooter />
        </View>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={[type.title1, { marginTop: 12 }]} accessibilityRole="header">Hello, Tunde A.</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 4 }]}>Rider · Ikeja, Lagos</Text>

        {/* Online / offline toggle — local demo state */}
        <Pressable
          onPress={() => setOnline(!online)}
          accessibilityRole="switch"
          accessibilityState={{ checked: online }}
          accessibilityLabel={online ? 'You are online. Tap to go offline.' : 'You are offline. Tap to go online and get job offers.'}
          style={({ pressed }) => [styles.toggleCard, pressed && { opacity: 0.85 }]}
        >
          <View style={[styles.onlineDot, online ? styles.onlineDotOn : styles.onlineDotOff]}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '800' }}>{online ? '✓' : '○'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>{online ? '● You are online' : '○ You are offline'}</Text>
            <Text style={type.caption}>
              {online ? 'New jobs near Ikeja will appear here.' : 'Go online to get job offers.'}
            </Text>
          </View>
          <View style={[styles.togglePill, online && styles.togglePillOn]}>
            <Text style={[styles.togglePillText, online && styles.togglePillTextOn]}>
              {online ? 'ON' : 'OFF'}
            </Text>
          </View>
        </Pressable>

        {online ? (
          <View style={styles.onlineBanner} accessibilityRole="alert">
            <Text style={{ fontSize: 16 }}>✓ </Text>
            <Text style={[type.caption, { color: C.success, fontWeight: '600', flex: 1 }]}>
              You are online — tap a job to see the full fare before you accept.
            </Text>
          </View>
        ) : (
          <View style={styles.offlineBanner} accessibilityRole="alert">
            <Text style={{ fontSize: 16 }}>⚠ </Text>
            <Text style={[type.caption, { color: C.amber, fontWeight: '600', flex: 1 }]}>
              You are offline, so no new jobs will come in. Jobs below are cached from your last online session (demo).
            </Text>
          </View>
        )}

        {/* Earnings today */}
        <View style={styles.card}>
          <Text style={type.microLabel}>EARNINGS TODAY</Text>
          <Text style={[type.title1, { marginTop: 8, fontVariant: ['tabular-nums'] }]}>
            {formatNaira(TODAY_EARNINGS)}
          </Text>
          <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
            {TODAY_TRIPS} trips today · Paid every Monday
          </Text>
          <View style={{ alignItems: 'flex-start', marginTop: 4 }}>
            <GhostLinkButton
              label="See earnings breakdown"
              onPress={() => router.push({ pathname: '/(rider)/earnings', params: { role } })}
            />
          </View>
        </View>

        {/* Next job */}
        <View style={{ marginTop: 24 }}>
          <JobCard job={JOBS[0]} role={role} isNext />
        </View>

        {/* Open jobs */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Open jobs near you</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Dropoff shows the area only — the full address appears after you accept. Cached jobs refresh when connection returns (demo).
        </Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {JOBS.slice(1).map((job) => (
            <JobCard key={job.id} job={job} role={role} />
          ))}
        </View>

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          Showing your last saved jobs (demo cache). If you accept offline, your acceptance queues on this phone and sends when you are back online.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  toggleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  onlineDot: {
    width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center',
  },
  onlineDotOn: { backgroundColor: C.success },
  onlineDotOff: { backgroundColor: C.text3 },
  togglePill: {
    minWidth: 64, minHeight: 40, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  togglePillOn: { backgroundColor: C.ink, borderColor: C.ink },
  togglePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] },
  togglePillTextOn: { color: '#FFFFFF' },
  onlineBanner: {
    flexDirection: 'row', gap: 8, marginTop: 12, backgroundColor: C.successTint, borderRadius: 12, padding: 12,
  },
  offlineBanner: {
    flexDirection: 'row', gap: 8, marginTop: 12, backgroundColor: C.amberTint, borderRadius: 12, padding: 12,
  },
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  jobCard: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, minHeight: 48,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  jobCardNext: { borderWidth: 2, borderColor: C.ink },
  rxFlag: {
    backgroundColor: C.amberTint, borderRadius: 999, paddingHorizontal: 12, minHeight: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  rxFlagText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.amber },
  coldFlag: {
    backgroundColor: C.blueTint, borderRadius: 999, paddingHorizontal: 12, minHeight: 36,
    alignItems: 'center', justifyContent: 'center',
  },
  coldFlagText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.blueDark },
  fareRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
};
