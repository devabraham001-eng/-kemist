import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, ScreenShell, type, FONT } from '../../components/ui';

// Urgency-sorted queue: most overdue / Rx-review first. SLA is always icon + text + colour.
const ORDERS = [
  {
    id: 'KEM-2026-031',
    received: 'Today, 11:12 am',
    area: 'Ikeja GRA, Lagos',
    itemsSummary: 'Amoxicillin ×1',
    total: 4500,
    statusIcon: '⚠',
    statusLabel: 'Rx review needed',
    statusTone: 'amber',
    slaIcon: '⏳',
    slaLabel: 'Overdue · 6 min past SLA',
    slaTone: 'red',
    rxNeeded: true,
  },
  {
    id: 'KEM-2026-032',
    received: 'Today, 11:20 am',
    area: 'Allen Avenue, Ikeja',
    itemsSummary: 'Panadol ×2, Vitamin C ×1',
    total: 4900,
    statusIcon: '●',
    statusLabel: 'New order',
    statusTone: 'blue',
    slaIcon: '⏳',
    slaLabel: '18 min left on SLA',
    slaTone: 'amber',
    rxNeeded: false,
  },
  {
    id: 'KEM-2026-033',
    received: 'Today, 11:26 am',
    area: 'Oregun, Ikeja',
    itemsSummary: 'Artemether / Lumefantrine ×1',
    total: 4200,
    statusIcon: '●',
    statusLabel: 'New order',
    statusTone: 'blue',
    slaIcon: '⏳',
    slaLabel: '35 min left on SLA',
    slaTone: 'amber',
    rxNeeded: false,
  },
  {
    id: 'KEM-2026-034',
    received: 'Today, 11:31 am',
    area: 'Ogba, Berger',
    itemsSummary: 'Brufen ×2',
    total: 3600,
    statusIcon: '●',
    statusLabel: 'New order',
    statusTone: 'blue',
    slaIcon: '✓',
    slaLabel: '52 min left on SLA',
    slaTone: 'green',
    rxNeeded: false,
  },
  {
    id: 'KEM-2026-035',
    received: 'Today, 11:34 am',
    area: 'Agege, Lagos',
    itemsSummary: 'Panadol ×1, Allergex ×1',
    total: 2700,
    statusIcon: '●',
    statusLabel: 'New order',
    statusTone: 'blue',
    slaIcon: '✓',
    slaLabel: '58 min left on SLA',
    slaTone: 'green',
    rxNeeded: false,
  },
];

const GROSS_TODAY = ORDERS.reduce((sum, o) => sum + o.total, 0); // ₦19,900 queued today (demo)
const NEXT_PAYOUT = 29322;

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function toneStyles(tone) {
  if (tone === 'green') return { bg: C.successTint, fg: C.success };
  if (tone === 'amber') return { bg: C.amberTint, fg: C.amber };
  if (tone === 'red') return { bg: C.dangerTint, fg: C.danger };
  if (tone === 'blue') return { bg: C.blueTint, fg: C.blueDark };
  return { bg: C.canvas, fg: C.text2 };
}

// Seller home — open/pause toggle, new-order alerts, urgency-sorted queue, payout card (design.md §5).
export default function SellerDashboard() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';
  const [open, setOpen] = useState(true);

  return (
    <ScreenShell
      footer={
        <View>
          <View style={styles.navRow}>
            <GhostLinkButton label="Catalogue" onPress={() => router.push({ pathname: '/seller-catalogue', params: { role } })} />
            <GhostLinkButton label="Earnings" onPress={() => router.push({ pathname: '/seller-earnings', params: { role } })} />
            <GhostLinkButton label="Settings" onPress={() => router.push({ pathname: '/seller-settings', params: { role } })} />
          </View>
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow rightLabel="Settings" onRight={() => router.push({ pathname: '/seller-settings', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Green Cross Pharmacy</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 4 }]}>
          ✓ Licensed · PCN № PCN-LAG-001234 · Pharmacist Funmi Okafor · Ikeja, Lagos
        </Text>

        {/* Open / pause toggle — functional local state (demo) */}
        <Pressable
          onPress={() => setOpen(!open)}
          accessibilityRole="switch"
          accessibilityState={{ checked: open }}
          accessibilityLabel={open ? 'Your pharmacy is open for orders. Tap to pause new orders.' : 'Your pharmacy is paused. Tap to open for new orders.'}
          style={({ pressed }) => [styles.toggleCard, pressed && { opacity: 0.85 }]}
        >
          <View style={[styles.openDot, open ? styles.openDotOn : styles.openDotOff]}>
            <Text style={{ color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '800' }}>{open ? '✓' : '○'}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>{open ? '✓ Open for orders' : '○ Paused — not taking new orders'}</Text>
            <Text style={type.caption}>
              {open ? 'Customers near Ikeja can order now.' : 'Customers will see your pharmacy as closed.'}
            </Text>
          </View>
          <View style={[styles.togglePill, open && styles.togglePillOn]}>
            <Text style={[styles.togglePillText, open && styles.togglePillTextOn]}>{open ? 'OPEN' : 'PAUSED'}</Text>
          </View>
        </Pressable>

        {open ? (
          <View style={styles.alertBanner} accessibilityRole="alert">
            <Text style={{ fontSize: 18 }}>🔔</Text>
            <Text style={[type.caption, { color: C.amber, fontWeight: '600', flex: 1 }]}>
              1 new order needs your attention now: KEM-2026-031 needs prescription review. Tap it below to review first.
            </Text>
          </View>
        ) : (
          <View style={styles.pausedBanner} accessibilityRole="alert">
            <Text style={{ fontSize: 18 }}>⚠</Text>
            <Text style={[type.caption, { color: C.amber, fontWeight: '600', flex: 1 }]}>
              Paused (demo): no new orders will come in. Orders below are already accepted — finish or hand them over before you close.
            </Text>
          </View>
        )}

        {/* Money cards */}
        <View style={styles.moneyRow}>
          <View style={styles.moneyCard}>
            <Text style={type.microLabel}>GROSS TODAY</Text>
            <Text style={[type.title2, { marginTop: 8, fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] }]}>
              {money(GROSS_TODAY)}
            </Text>
            <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
              {ORDERS.length} orders in queue (demo)
            </Text>
          </View>
          <Pressable
            onPress={() => router.push({ pathname: '/seller-earnings', params: { role } })}
            accessibilityRole="button"
            accessibilityLabel={`Next payout ${money(NEXT_PAYOUT)} on Monday 21 December. View earnings`}
            style={({ pressed }) => [styles.moneyCard, pressed && { opacity: 0.85 }]}
          >
            <Text style={type.microLabel}>NEXT PAYOUT</Text>
            <Text style={[type.title2, { marginTop: 8, fontSize: 24, lineHeight: 30, fontVariant: ['tabular-nums'] }]}>
              {money(NEXT_PAYOUT)}
            </Text>
            <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
              Mon 21 Dec · View earnings ›
            </Text>
          </Pressable>
        </View>

        {/* Urgency-sorted queue */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Orders queue — most urgent first</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Sorted by SLA (time to accept). Customer area only — full address is shared with the rider after pickup.
        </Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {ORDERS.map((order) => {
            const status = toneStyles(order.statusTone);
            const sla = toneStyles(order.slaTone);
            return (
              <Pressable
                key={order.id}
                onPress={() => router.push({ pathname: '/seller-order', params: { role, orderId: order.id } })}
                accessibilityRole="button"
                accessibilityLabel={`Order ${order.id}, received ${order.received}, status ${order.statusLabel}, ${order.slaLabel}. ${order.itemsSummary}, total ${money(order.total)}, customer area ${order.area}.${order.rxNeeded ? ' Prescription review needed before packing.' : ''} Tap to view order.`}
                style={({ pressed }) => [styles.orderCard, order.rxNeeded && styles.orderCardUrgent, pressed && { opacity: 0.85 }]}
              >
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>{order.id}</Text>
                    <Text style={type.caption}>{order.received} · {order.area}</Text>
                  </View>
                  <View style={[styles.statusChip, { backgroundColor: status.bg }]}>
                    <Text style={[type.caption, { fontWeight: '700', color: status.fg }]}>
                      {order.statusIcon} {order.statusLabel}
                    </Text>
                  </View>
                </View>

                <View style={[styles.statusChip, { backgroundColor: sla.bg, alignSelf: 'flex-start', marginTop: 8 }]}>
                  <Text style={[type.caption, { fontWeight: '700', color: sla.fg, fontVariant: ['tabular-nums'] }]}>
                    {order.slaIcon} SLA: {order.slaLabel}
                  </Text>
                </View>

                {order.rxNeeded ? (
                  <View style={[styles.statusChip, styles.rxFlag, { alignSelf: 'flex-start', marginTop: 8 }]}>
                    <Text style={[type.caption, { fontWeight: '700', color: C.amber }]}>
                      ⚠ Rx · Review prescription before packing
                    </Text>
                  </View>
                ) : null}

                <Text style={[type.body, { marginTop: 10 }]}>{order.itemsSummary}</Text>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginTop: 6 }}>
                  <Text style={styles.price}>{money(order.total)}</Text>
                  <Text style={[type.bodyStrong, { color: C.blue }]}>View order ›</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={{ marginTop: 16 }}>
          <GhostLinkButton label="Manage catalogue and stock" onPress={() => router.push({ pathname: '/seller-catalogue', params: { role } })} />
        </View>

        <Text style={[type.caption, { marginTop: 12, textAlign: 'center' }]}>
          Queue refreshes when connection returns (demo list — nothing is sent from this preview).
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
  openDot: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  openDotOn: { backgroundColor: C.success },
  openDotOff: { backgroundColor: C.text3 },
  togglePill: {
    minWidth: 72, minHeight: 48, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  togglePillOn: { backgroundColor: C.ink, borderColor: C.ink },
  togglePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] },
  togglePillTextOn: { color: '#FFFFFF' },
  alertBanner: {
    flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12,
    backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A', borderRadius: 12, padding: 12,
  },
  pausedBanner: {
    flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12,
    backgroundColor: C.amberTint, borderRadius: 12, padding: 12,
  },
  moneyRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  moneyCard: {
    flex: 1, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, minHeight: 112,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  orderCard: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, minHeight: 48,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  orderCardUrgent: { borderWidth: 2, borderColor: C.amber },
  statusChip: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  rxFlag: { backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A' },
  price: {
    fontFamily: FONT, fontSize: 18, lineHeight: 24, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  navRow: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' },
};
