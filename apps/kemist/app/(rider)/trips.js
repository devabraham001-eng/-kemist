import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const TRIPS = [
  {
    id: 'trip-1',
    when: 'Today · 09:12',
    route: 'Green Cross — Ikeja → Allen Avenue, Ikeja',
    fare: 1450,
    status: 'delivered',
    rating: 5,
  },
  {
    id: 'trip-2',
    when: 'Today · 10:05',
    route: "St. Mary's — Ikeja → Oregun Road, Ikeja",
    fare: 1250,
    status: 'delivered',
    rating: 4,
  },
  {
    id: 'trip-3',
    when: 'Today · 11:48',
    route: 'Green Cross — Ikeja → Ogba, Berger',
    fare: 1800,
    status: 'delivered',
    rating: null,
  },
  {
    id: 'trip-4',
    when: 'Today · 13:20',
    route: 'CarePoint — Maryland → Anthony Village',
    fare: 1800,
    status: 'delivered',
    rating: 5,
  },
  {
    id: 'trip-5',
    when: 'Tue 15 Dec · 16:40',
    route: 'CarePoint — Maryland → Anthony Village',
    fare: 1650,
    status: 'delivered',
    rating: 5,
  },
  {
    id: 'trip-6',
    when: 'Mon 14 Dec · 13:30',
    route: 'Green Cross — Ikeja → Allen Avenue, Ikeja',
    fare: 1450,
    status: 'returned',
    rating: null,
  },
  {
    id: 'trip-7',
    when: 'Mon 14 Dec · 09:05',
    route: 'Green Cross — Ikeja → Ogba, Berger',
    fare: 1800,
    status: 'delivered',
    rating: 5,
  },
];

const FILTERS = [
  { id: 'all', label: 'All trips' },
  { id: 'delivered', label: '✓ Delivered' },
  { id: 'returned', label: '↩ Returned' },
];

function formatNaira(n) {
  return `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function StatusChip({ status }) {
  const delivered = status === 'delivered';
  return (
    <View
      accessibilityLabel={delivered ? 'Status delivered' : 'Status returned to pharmacy'}
      style={[styles.chip, delivered ? styles.chipDelivered : styles.chipReturned]}
    >
      <Text style={[styles.chipText, delivered ? styles.chipTextDelivered : styles.chipTextReturned]}>
        {delivered ? '✓ Delivered' : '↩ Returned'}
      </Text>
    </View>
  );
}

function RatingLine({ trip }) {
  if (trip.status === 'returned') {
    return (
      <Text style={[type.caption, { marginTop: 6 }]}>
        Customer not reachable — sealed bag returned to pharmacy. No rating.
      </Text>
    );
  }
  if (trip.rating == null) {
    return <Text style={[type.caption, { marginTop: 6 }]}>No rating left by customer</Text>;
  }
  return (
    <Text style={[type.caption, { marginTop: 6 }]}>
      <Text style={{ color: C.amber, fontWeight: '700' }}>★ {trip.rating}.0</Text>
      {' '}— customer rated you {trip.rating} of 5
    </Text>
  );
}

// Trip history — route, fare, status chips (icon+label+colour), ratings received.
export default function Trips() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const [filter, setFilter] = useState('all');

  const visible = TRIPS.filter((t) => filter === 'all' || t.status === filter);
  const deliveredToday = TRIPS.filter((t) => t.when.startsWith('Today') && t.status === 'delivered');
  const todayTotal = deliveredToday.reduce((sum, t) => sum + t.fare, 0);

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
        <Text style={type.title1} accessibilityRole="header">Trip history</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Your past deliveries (demo). Fares match your earnings breakdown.
        </Text>

        {/* Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryItem}>
            <Text style={[type.title2, { fontVariant: ['tabular-nums'] }]}>342</Text>
            <Text style={type.caption}>Trips all time (demo)</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[type.title2, { fontVariant: ['tabular-nums'] }]}>
              <Text style={{ color: C.amber }}>★</Text> 4.9
            </Text>
            <Text style={type.caption}>Average rating</Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryItem}>
            <Text style={[type.title2, { fontVariant: ['tabular-nums'] }]}>
              {formatNaira(todayTotal)}
            </Text>
            <Text style={type.caption}>Earned today</Text>
          </View>
        </View>

        {/* Filter */}
        <View
          accessibilityLabel="Filter trips by status"
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 20 }}
        >
          {FILTERS.map((f) => (
            <Chip
              key={f.id}
              label={f.label}
              selected={filter === f.id}
              onPress={() => setFilter(f.id)}
            />
          ))}
        </View>
        <Text style={[type.caption, { marginTop: 8, fontVariant: ['tabular-nums'] }]} accessibilityRole="status">
          ◷ Showing {visible.length} of {TRIPS.length} trips
        </Text>

        {/* Trip list */}
        {visible.length === 0 ? (
          <View style={styles.emptyCard} accessibilityRole="alert">
            <Text style={type.bodyStrong}>No trips here yet</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              Nothing with this status in your demo history. Try “All trips” above.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12, marginTop: 12 }}>
            {visible.map((trip) => (
              <View
                key={trip.id}
                accessibilityLabel={`${trip.when}. ${trip.route}. Fare ${formatNaira(trip.fare)}. ${trip.status === 'delivered' ? 'Delivered' : 'Returned to pharmacy'}.${trip.rating != null ? ` Rated ${trip.rating} of 5.` : ''}`}
                style={styles.tripCard}
              >
                <View style={styles.tripTopRow}>
                  <Text style={[type.caption, { fontWeight: '600', color: C.text1, fontVariant: ['tabular-nums'] }]}>
                    {trip.when}
                  </Text>
                  <StatusChip status={trip.status} />
                </View>
                <Text style={[type.bodyStrong, { marginTop: 8 }]}>{trip.route}</Text>
                <View style={styles.tripBottomRow}>
                  <RatingLine trip={trip} />
                  <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>
                    {formatNaira(trip.fare)}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Offline trips?</Text>{' '}
            Deliveries finished offline are saved on this phone and sync to Kemist when connection returns (demo) — nothing is lost.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  summaryCard: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  summaryItem: { flex: 1, alignItems: 'center' },
  summaryDivider: { width: 1, alignSelf: 'stretch', backgroundColor: C.borderDecor, marginVertical: 4 },
  tripCard: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor, padding: 16,
  },
  tripTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  tripBottomRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginTop: 2,
  },
  chip: {
    borderRadius: 999, paddingHorizontal: 12, minHeight: 36, alignItems: 'center', justifyContent: 'center',
  },
  chipDelivered: { backgroundColor: C.successTint },
  chipReturned: { backgroundColor: C.amberTint },
  chipText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  chipTextDelivered: { color: C.success },
  chipTextReturned: { color: C.amber },
  emptyCard: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 12,
  },
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
