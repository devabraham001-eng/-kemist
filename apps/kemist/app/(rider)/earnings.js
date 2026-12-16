import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const TODAY_TRIPS = [
  { id: 't-1', time: '09:12', route: 'Green Cross — Ikeja → Allen Avenue, Ikeja', fare: 1450 },
  { id: 't-2', time: '10:05', route: "St. Mary's — Ikeja → Oregun Road, Ikeja", fare: 1250 },
  { id: 't-3', time: '11:48', route: 'Green Cross — Ikeja → Ogba, Berger', fare: 1800 },
  { id: 't-4', time: '13:20', route: 'CarePoint — Maryland → Anthony Village', fare: 1800 },
];

const TODAY_TOTAL = TODAY_TRIPS.reduce((sum, t) => sum + t.fare, 0); // ₦6,300
const WEEK_TOTAL = 24850;

const PAYOUT_HISTORY = [
  {
    id: 'p-1',
    date: 'Mon 14 Dec',
    period: 'Week of 7–13 Dec',
    amount: 18550,
    status: 'paid',
  },
  {
    id: 'p-2',
    date: 'Mon 7 Dec',
    period: 'Week of 30 Nov–6 Dec',
    amount: 21300,
    status: 'paid',
  },
  {
    id: 'p-3',
    date: 'Mon 30 Nov',
    period: 'Week of 23–29 Nov',
    amount: 15900,
    status: 'paid',
  },
];

function formatNaira(n) {
  return `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function PayoutChip({ status }) {
  const paid = status === 'paid';
  return (
    <View
      accessibilityLabel={paid ? 'Status: Paid' : 'Status: Processing'}
      style={[styles.chip, paid ? styles.chipPaid : styles.chipPending]}
    >
      <Text style={[styles.chipText, paid ? styles.chipTextPaid : styles.chipTextPending]}>
        {paid ? '✓ Paid' : '◷ Processing'}
      </Text>
    </View>
  );
}

// Rider earnings — today/week ₦ totals (tabular), per-trip rows, payout schedule + masked bank, payout history.
export default function Earnings() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <SecondaryButton
            label="Back to jobs"
            onPress={() => router.replace({ pathname: '/(rider)/jobs', params: { role } })}
          />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/(rider)/jobs', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Earnings</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Tunde A. · Rider, Ikeja (demo figures)
        </Text>

        {/* Today / week totals */}
        <View style={styles.totalsRow}>
          <View style={styles.totalCard}>
            <Text style={type.microLabel}>TODAY</Text>
            <Text style={[type.title2, { marginTop: 8, fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] }]}>
              {formatNaira(TODAY_TOTAL)}
            </Text>
            <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
              {TODAY_TRIPS.length} trips today
            </Text>
          </View>
          <View style={styles.totalCard}>
            <Text style={type.microLabel}>THIS WEEK</Text>
            <Text style={[type.title2, { marginTop: 8, fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] }]}>
              {formatNaira(WEEK_TOTAL)}
            </Text>
            <Text style={type.caption}>Includes today</Text>
          </View>
        </View>

        {/* Payout schedule + bank */}
        <View style={styles.card}>
          <Text style={type.title2}>Payout schedule</Text>
          <Text style={[type.caption, { marginTop: 6 }]}>
            Paid every Monday by 12:00pm to your bank account.
          </Text>
          <View style={styles.payoutRow}>
            <Text style={type.caption}>Next payout</Text>
            <Text style={[type.bodyStrong, { textAlign: 'right', flexShrink: 1, fontVariant: ['tabular-nums'] }]}>
              Mon 21 Dec · {formatNaira(TODAY_TOTAL)} earned today so far
            </Text>
          </View>
          <View style={styles.payoutRowLast}>
            <Text style={type.caption}>Paid to</Text>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>GTBank •••• 4821</Text>
              <Text style={[type.caption, { color: C.success, fontWeight: '600' }]}>
                ✓ Tunde Adebayo — name matches ID
              </Text>
            </View>
          </View>
        </View>

        {/* Today per-trip breakdown */}
        <Text style={[type.title2, { marginTop: 24 }]}>Today’s trips</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Every fare you earned today, in order. Total must match {formatNaira(TODAY_TOTAL)} above.
        </Text>
        <View style={styles.card}>
          {TODAY_TRIPS.map((trip, i) => (
            <View
              key={trip.id}
              accessibilityLabel={`${trip.time}, ${trip.route}, fare ${formatNaira(trip.fare)}`}
              style={[styles.tripRow, i < TODAY_TRIPS.length - 1 && styles.tripRowDivider]}
            >
              <Text style={[type.caption, { fontVariant: ['tabular-nums'], minWidth: 44 }]}>
                {trip.time}
              </Text>
              <Text style={[type.body, { flex: 1 }]}>{trip.route}</Text>
              <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>
                {formatNaira(trip.fare)}
              </Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={type.bodyStrong}>Total today</Text>
            <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>
              {formatNaira(TODAY_TOTAL)}
            </Text>
          </View>
        </View>

        {/* Payout history */}
        <Text style={[type.title2, { marginTop: 24 }]}>Payout history</Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {PAYOUT_HISTORY.map((payout) => (
            <View
              key={payout.id}
              accessibilityLabel={`${payout.date}, ${payout.period}, ${formatNaira(payout.amount)}, paid`}
              style={styles.historyCard}
            >
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{formatNaira(payout.amount)}</Text>
                <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
                  {payout.date} · {payout.period}
                </Text>
              </View>
              <PayoutChip status={payout.status} />
            </View>
          ))}
          <View
            accessibilityLabel={`Next payout, Monday 21 December, ${formatNaira(WEEK_TOTAL)} this week so far, processing`}
            style={styles.historyCard}
          >
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>{formatNaira(WEEK_TOTAL)}</Text>
              <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
                Mon 21 Dec · This week so far
              </Text>
            </View>
            <PayoutChip status="processing" />
          </View>
        </View>

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Offline?</Text>{' '}
            This breakdown is saved on your phone (demo) — fares you earned offline appear here and sync when connection returns.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  totalsRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  totalCard: {
    flex: 1, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  payoutRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 12, marginTop: 8, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  payoutRowLast: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  tripRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  tripRowDivider: { borderBottomWidth: 1, borderBottomColor: C.borderDecor },
  totalRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingTop: 12, marginTop: 4, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  historyCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor, padding: 16,
  },
  chip: {
    borderRadius: 999, paddingHorizontal: 12, minHeight: 36, alignItems: 'center', justifyContent: 'center',
  },
  chipPaid: { backgroundColor: C.successTint },
  chipPending: { backgroundColor: C.amberTint },
  chipText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  chipTextPaid: { color: C.success },
  chipTextPending: { color: C.amber },
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
