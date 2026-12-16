import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const ORDERS = [
  {
    id: 'KEM-2026-001',
    date: 'Today, 11:05 am',
    pharmacy: 'Green Cross Pharmacy, Ikeja',
    itemsSummary: 'Panadol ×2, Vitamin C ×1',
    total: 5800,
    status: { icon: '🚴', label: 'Out for delivery', tone: 'blue' },
    canReorder: false,
    canTrack: true,
  },
  {
    id: 'KEM-2026-014',
    date: '28 Nov 2026',
    pharmacy: 'Green Cross Pharmacy, Ikeja',
    itemsSummary: 'Panadol ×1, Vitamin C ×1',
    total: 4500,
    status: { icon: '✓', label: 'Delivered', tone: 'green' },
    canReorder: true,
    canTrack: false,
  },
  {
    id: 'KEM-2026-021',
    date: '2 Dec 2026',
    pharmacy: 'HealthPlus Pharmacy, Oregun',
    itemsSummary: 'Amoxicillin ×1 (prescription)',
    total: 4400,
    status: { icon: '🛡️', label: 'Pharmacist checking', tone: 'blue' },
    canReorder: false,
    canTrack: false,
  },
  {
    id: 'KEM-2026-009',
    date: '15 Nov 2026',
    pharmacy: 'MedPlus Pharmacy, Allen Avenue',
    itemsSummary: 'Allergex ×1',
    total: 2300,
    status: { icon: '✕', label: 'Cancelled', tone: 'grey' },
    canReorder: true,
    canTrack: false,
  },
];

function statusStyle(tone) {
  if (tone === 'green') return { backgroundColor: C.successTint, color: C.success };
  if (tone === 'amber') return { backgroundColor: C.amberTint, color: C.amber };
  if (tone === 'red') return { backgroundColor: C.dangerTint, color: C.danger };
  if (tone === 'blue') return { backgroundColor: C.blueTint, color: C.blueDark };
  return { backgroundColor: C.canvas, color: C.text2 };
}

// Order history — status is always icon + label + colour, never colour alone.
export default function Orders() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Browse medicines" onPress={() => router.push({ pathname: '/home', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Home" onRight={() => router.push({ pathname: '/home', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Your orders</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Tap an order to see its items, total and status.
        </Text>

        <View style={{ gap: 12, marginTop: 20 }}>
          {ORDERS.map((order) => {
            const tone = statusStyle(order.status.tone);
            return (
              <View key={order.id} style={styles.orderCard}>
                <Pressable
                  onPress={() => router.push({ pathname: '/order-detail', params: { role, orderId: order.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`Order ${order.id}, ${order.date}, status ${order.status.label}. ${order.itemsSummary}, total ${order.total.toLocaleString('en-NG')} naira from ${order.pharmacy}`}
                  style={({ pressed }) => [styles.orderMain, pressed && { opacity: 0.8 }]}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                    <View style={{ flex: 1 }}>
                      <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>{order.id}</Text>
                      <Text style={type.caption}>{order.date} · {order.pharmacy}</Text>
                    </View>
                    <View style={[styles.statusChip, { backgroundColor: tone.backgroundColor }]}>
                      <Text style={[type.caption, { fontWeight: '700', color: tone.color }]}>
                        {order.status.icon} {order.status.label}
                      </Text>
                    </View>
                  </View>
                  <Text style={[type.body, { marginTop: 10 }]}>{order.itemsSummary}</Text>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 6 }}>
                    <Text style={styles.price}>₦{order.total.toLocaleString('en-NG')}</Text>
                    <Text style={[type.bodyStrong, { color: C.blue }]}>
                      {order.canTrack ? 'Track ›' : 'View details ›'}
                    </Text>
                  </View>
                </Pressable>

                {order.canReorder || order.canTrack ? (
                  <View style={styles.orderActions}>
                    {order.canTrack ? (
                      <Pressable
                        onPress={() => router.push({ pathname: '/tracking', params: { role } })}
                        accessibilityRole="button"
                        accessibilityLabel={`Track order ${order.id}`}
                        style={({ pressed }) => [styles.actionBtn, styles.actionPrimary, pressed && { opacity: 0.8 }]}
                      >
                        <Text style={[type.bodyStrong, { color: '#FFFFFF' }]}>Track order</Text>
                      </Pressable>
                    ) : (
                      <Pressable
                        onPress={() => router.push({ pathname: '/cart', params: { role } })}
                        accessibilityRole="button"
                        accessibilityLabel={`Reorder items from order ${order.id}`}
                        style={({ pressed }) => [styles.actionBtn, styles.actionPrimary, pressed && { opacity: 0.8 }]}
                      >
                        <Text style={[type.bodyStrong, { color: '#FFFFFF' }]}>↻ Reorder</Text>
                      </Pressable>
                    )}
                  </View>
                ) : null}
              </View>
            );
          })}
        </View>

        <Text style={[type.caption, { marginTop: 20, textAlign: 'center' }]}>
          Need an older order? Older orders appear here as you buy more (demo list).
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  orderCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16,
  },
  orderMain: { minHeight: 48 },
  statusChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  price: {
    fontFamily: FONT, fontSize: 18, lineHeight: 24, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  orderActions: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderDecor },
  actionBtn: {
    minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  actionPrimary: { backgroundColor: C.ink },
};
