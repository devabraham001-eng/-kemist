import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const ORDERS = {
  'KEM-2026-001': {
    id: 'KEM-2026-001',
    date: 'Today, 11:05 am',
    pharmacy: 'Green Cross Pharmacy, Ikeja',
    checkedBy: 'Checked by Pharmacist Funmi Okafor (PCN № PCN-LAG-04521)',
    statusIcon: '🚴',
    statusLabel: 'Out for delivery',
    statusTone: 'blue',
    address: '14 Allen Avenue, Ikeja — near Ikeja City Mall (landmark)',
    items: [
      { name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', qtyLabel: '2 packs', unitPrice: 1200, lineTotal: 2400 },
      { name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', qtyLabel: '1 pack', unitPrice: 2500, lineTotal: 2500 },
    ],
    deliveryFee: 800,
    serviceFee: 100,
    cancellable: true,
  },
  'KEM-2026-014': {
    id: 'KEM-2026-014',
    date: '28 Nov 2026',
    pharmacy: 'Green Cross Pharmacy, Ikeja',
    checkedBy: 'Checked by Pharmacist Funmi Okafor (PCN № PCN-LAG-04521)',
    statusIcon: '✓',
    statusLabel: 'Delivered',
    statusTone: 'green',
    address: '14 Allen Avenue, Ikeja — near Ikeja City Mall (landmark)',
    items: [
      { name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', qtyLabel: '1 pack', unitPrice: 1200, lineTotal: 1200 },
      { name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', qtyLabel: '1 pack', unitPrice: 2500, lineTotal: 2500 },
    ],
    deliveryFee: 700,
    serviceFee: 100,
    cancellable: false,
  },
  'KEM-2026-021': {
    id: 'KEM-2026-021',
    date: '2 Dec 2026',
    pharmacy: 'HealthPlus Pharmacy, Oregun',
    checkedBy: 'Prescription received — pharmacist review in progress',
    statusIcon: '🛡️',
    statusLabel: 'Pharmacist checking',
    statusTone: 'blue',
    address: '5 Oregun Road, Ikeja — opposite the petrol station (landmark)',
    items: [
      { name: 'Amoxicillin', detail: '250 mg · 21 capsules', qtyLabel: '1 pack', unitPrice: 3600, lineTotal: 3600 },
    ],
    deliveryFee: 700,
    serviceFee: 100,
    cancellable: true,
  },
  'KEM-2026-009': {
    id: 'KEM-2026-009',
    date: '15 Nov 2026',
    pharmacy: 'MedPlus Pharmacy, Allen Avenue',
    checkedBy: 'Cancelled before packing',
    statusIcon: '✕',
    statusLabel: 'Cancelled',
    statusTone: 'grey',
    address: '22 Allen Avenue, Ikeja (landmark on file)',
    items: [
      { name: 'Allergex', detail: 'Cetirizine 10 mg · 10 tablets', qtyLabel: '1 pack', unitPrice: 1500, lineTotal: 1500 },
    ],
    deliveryFee: 700,
    serviceFee: 100,
    cancellable: false,
  },
};

const CANCEL_REASONS = ['Ordered by mistake', 'Found it cheaper elsewhere', 'I no longer need it', 'Wrong item or quantity', 'Other reason'];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function toneColors(tone) {
  if (tone === 'green') return { bg: C.successTint, fg: C.success };
  if (tone === 'blue') return { bg: C.blueTint, fg: C.blueDark };
  return { bg: C.canvas, fg: C.text2 };
}

// Single order detail — items, totals, status, reorder, cancel with reason, report-an-issue entry.
export default function OrderDetail() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const order = ORDERS[params.orderId] || ORDERS['KEM-2026-001'];

  const [showCancel, setShowCancel] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelError, setCancelError] = useState('');
  const [cancelled, setCancelled] = useState(order.statusLabel === 'Cancelled');
  const [showReport, setShowReport] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportSent, setReportSent] = useState(false);

  const subtotal = order.items.reduce((s, i) => s + i.lineTotal, 0);
  const total = subtotal + order.deliveryFee + order.serviceFee;
  const tone = toneColors(cancelled ? 'grey' : order.statusTone);
  const statusLabel = cancelled ? 'Cancelled' : order.statusLabel;
  const statusIcon = cancelled ? '✕' : order.statusIcon;

  function confirmCancel() {
    if (!cancelReason) {
      setCancelError('⚠ Please choose a reason — it helps the pharmacy fix the problem.');
      return;
    }
    setCancelError('');
    setCancelled(true);
    setShowCancel(false);
  }

  function sendReport() {
    if (!reportText.trim()) return;
    setReportSent(true);
  }

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <PrimaryButton label="↻ Reorder these items" onPress={() => router.push({ pathname: '/cart', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Orders" onRight={() => router.push({ pathname: '/orders', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Order {order.id}</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          {order.date} · {order.pharmacy}
        </Text>

        <View style={[styles.statusChip, { backgroundColor: tone.bg, alignSelf: 'flex-start' }]}>
          <Text style={[type.bodyStrong, { color: tone.fg }]}>
            {statusIcon} Status: {statusLabel}
          </Text>
        </View>
        {cancelled && cancelReason ? (
          <Text style={[type.caption, { marginTop: 8 }]} accessibilityRole="status">
            ✕ Cancelled (demo) · Reason: {cancelReason}
          </Text>
        ) : null}

        <View style={styles.card}>
          <Text style={type.title2}>Items</Text>
          {order.items.map((item) => (
            <View key={item.name} style={styles.itemRow}>
              <View style={styles.itemIcon}>
                <Text style={{ fontSize: 22 }}>💊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{item.name}</Text>
                <Text style={type.caption}>{item.detail}</Text>
                <Text style={type.caption}>
                  {money(item.unitPrice)} per pack · {item.qtyLabel}
                </Text>
              </View>
              <Text style={styles.price}>{money(item.lineTotal)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Totals</Text>
          <View style={styles.totalRow}>
            <Text style={type.body}>Subtotal</Text>
            <Text style={styles.price}>{money(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={type.body}>Delivery fee</Text>
            <Text style={styles.price}>{money(order.deliveryFee)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={type.body}>Service fee</Text>
            <Text style={styles.price}>{money(order.serviceFee)}</Text>
          </View>
          <View style={[styles.totalRow, styles.grandRow]}>
            <Text style={type.bodyStrong}>Total paid</Text>
            <Text style={styles.bigPrice}>{money(total)}</Text>
          </View>
          <Text style={[type.caption, { marginTop: 10 }]}>
            ✓ {order.checkedBy}
          </Text>
          <Text style={[type.caption, { marginTop: 4 }]}>📍 Deliver to: {order.address}</Text>
        </View>

        {order.cancellable && !cancelled ? (
          <View style={styles.card}>
            <Text style={type.title2}>Cancel this order</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              You can cancel before the rider picks it up. Cancelling takes the same number of taps as confirming.
            </Text>
            {!showCancel ? (
              <View style={{ marginTop: 12 }}>
                <Pressable
                  onPress={() => setShowCancel(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel this order, choose a reason"
                  style={({ pressed }) => [styles.dangerOutlineBtn, pressed && { opacity: 0.75 }]}
                >
                  <Text style={[type.bodyStrong, { color: C.danger }]}>Cancel order</Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ marginTop: 12 }}>
                <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Why are you cancelling?</Text>
                <View style={styles.chipWrap}>
                  {CANCEL_REASONS.map((reason) => (
                    <Chip
                      key={reason}
                      label={reason}
                      selected={cancelReason === reason}
                      onPress={() => { setCancelReason(reason); setCancelError(''); }}
                    />
                  ))}
                </View>
                {cancelError ? (
                  <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">{cancelError}</Text>
                ) : null}
                <View style={{ gap: 12, marginTop: 16 }}>
                  <Pressable
                    onPress={confirmCancel}
                    accessibilityRole="button"
                    accessibilityLabel="Confirm cancel this order"
                    style={({ pressed }) => [styles.dangerBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={[type.bodyStrong, { color: '#FFFFFF' }]}>Yes, cancel order (demo)</Text>
                  </Pressable>
                  <SecondaryButton label="Keep my order" onPress={() => { setShowCancel(false); setCancelError(''); }} />
                </View>
              </View>
            )}
          </View>
        ) : null}

        <View style={styles.card}>
          <Text style={type.title2}>Something wrong?</Text>
          <Text style={[type.body, { marginTop: 8 }]}>
            Wrong item, damaged pack, wrong pharmacy, or a charge you don’t recognise — tell us here.
          </Text>
          {!showReport && !reportSent ? (
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label="Report an issue" onPress={() => setShowReport(true)} />
            </View>
          ) : null}

          {reportSent ? (
            <View style={styles.reportSent} accessibilityRole="status">
              <Text style={[type.body, { color: C.success, fontWeight: '600' }]}>
                ✓ Thank you — your issue was noted (demo). We’ll reply in this app.
              </Text>
              <Text style={[type.caption, { marginTop: 6 }]}>“{reportText.trim()}”</Text>
            </View>
          ) : showReport ? (
            <View style={{ marginTop: 14 }}>
              <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Tell us what went wrong</Text>
              <TextInput
                value={reportText}
                onChangeText={setReportText}
                placeholder="e.g. The pack arrived damaged"
                placeholderTextColor={C.text3}
                accessibilityLabel="Describe the issue with this order"
                multiline
                style={styles.reportInput}
              />
              <View style={{ gap: 12, marginTop: 12 }}>
                <PrimaryButton label="Send report (demo)" onPress={sendReport} disabled={!reportText.trim()} />
                <SecondaryButton label="Not now" onPress={() => setShowReport(false)} />
              </View>
            </View>
          ) : null}
        </View>

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          Counterfeit or wrong medicine worries? Call the pharmacy first, then report it here so we can refund and investigate.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  statusChip: { marginTop: 16, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10 },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  itemRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  itemIcon: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  totalRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  grandRow: { borderBottomWidth: 0 },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  bigPrice: {
    fontFamily: FONT, fontSize: 22, lineHeight: 28, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  dangerOutlineBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  dangerBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reportInput: {
    minHeight: 96, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12,
    fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1, textAlignVertical: 'top',
  },
  reportSent: {
    marginTop: 12, backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC',
    borderRadius: 16, padding: 14,
  },
};
