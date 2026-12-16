import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const ORDERS = {
  'KEM-2026-031': {
    id: 'KEM-2026-031',
    received: 'Today, 11:12 am',
    area: 'Ikeja GRA, Lagos',
    rxNeeded: true,
    slaLabel: '⏳ Overdue · 6 min past SLA',
    items: [
      { name: 'Amoxicillin', detail: 'Amoxicillin 500 mg · 21 capsules', qtyLabel: '1 pack', unitPrice: 4500, lineTotal: 4500, rx: true },
    ],
    deliveryFee: 800,
  },
  'KEM-2026-032': {
    id: 'KEM-2026-032',
    received: 'Today, 11:20 am',
    area: 'Allen Avenue, Ikeja',
    rxNeeded: false,
    slaLabel: '⏳ 18 min left on SLA',
    items: [
      { name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', qtyLabel: '2 packs', unitPrice: 1200, lineTotal: 2400, rx: false },
      { name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', qtyLabel: '1 pack', unitPrice: 2500, lineTotal: 2500, rx: false },
    ],
    deliveryFee: 800,
  },
  'KEM-2026-033': {
    id: 'KEM-2026-033',
    received: 'Today, 11:26 am',
    area: 'Oregun, Ikeja',
    rxNeeded: false,
    slaLabel: '⏳ 35 min left on SLA',
    items: [
      { name: 'Artemether / Lumefantrine', detail: 'Artemether + Lumefantrine 20 mg / 120 mg · 24 tablets', qtyLabel: '1 pack', unitPrice: 4200, lineTotal: 4200, rx: false },
    ],
    deliveryFee: 700,
  },
  'KEM-2026-034': {
    id: 'KEM-2026-034',
    received: 'Today, 11:31 am',
    area: 'Ogba, Berger',
    rxNeeded: false,
    slaLabel: '✓ 52 min left on SLA',
    items: [
      { name: 'Brufen', detail: 'Ibuprofen 400 mg · 20 tablets', qtyLabel: '2 packs', unitPrice: 1800, lineTotal: 3600, rx: false },
    ],
    deliveryFee: 700,
  },
  'KEM-2026-035': {
    id: 'KEM-2026-035',
    received: 'Today, 11:34 am',
    area: 'Agege, Lagos',
    rxNeeded: false,
    slaLabel: '✓ 58 min left on SLA',
    items: [
      { name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', qtyLabel: '1 pack', unitPrice: 1200, lineTotal: 1200, rx: false },
      { name: 'Allergex', detail: 'Cetirizine 10 mg · 10 tablets', qtyLabel: '1 pack', unitPrice: 1500, lineTotal: 1500, rx: false },
    ],
    deliveryFee: 700,
  },
};

const DECLINE_REASONS = ['Out of stock', 'Outside our delivery area', 'Prescription could not be verified', 'Customer unreachable', 'Other reason'];

// Local progression: 0 New → 1 Accepted → 2 Preparing → 3 Ready for pickup; declined = -1.
const STEPS = [
  { icon: '●', label: 'New order' },
  { icon: '✓', label: 'Accepted' },
  { icon: '◐', label: 'Preparing' },
  { icon: '✓', label: 'Ready for pickup' },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Pharmacy order view — accept/decline (reason required), prepare → ready-for-pickup.
// POM orders cannot be marked ready until the pharmacist reviews the prescription (demo state).
export default function SellerOrder() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';
  const order = ORDERS[params.orderId] || ORDERS['KEM-2026-031'];

  const [step, setStep] = useState(0);
  const [showDecline, setShowDecline] = useState(false);
  const [declineReason, setDeclineReason] = useState('');
  const [declineError, setDeclineError] = useState('');
  const [declined, setDeclined] = useState(false);
  const [rxReviewed, setRxReviewed] = useState(params.rxReviewed === 'true');

  const subtotal = order.items.reduce((s, i) => s + i.lineTotal, 0);
  const blockedByRx = order.rxNeeded && !rxReviewed && step >= 2;
  const statusLabel = declined ? 'Declined by pharmacy' : STEPS[step].label;

  function confirmDecline() {
    if (!declineReason) {
      setDeclineError('⚠ Please choose a reason — it tells the customer and Kemist what went wrong.');
      return;
    }
    setDeclineError('');
    setDeclined(true);
    setShowDecline(false);
  }

  function onPrimary() {
    if (step === 0) setStep(1);
    else if (step === 1) setStep(2);
    else if (step === 2 && !blockedByRx) setStep(3);
  }

  const primaryLabel =
    step === 0 ? '✓ Accept order'
    : step === 1 ? 'Start preparing'
    : step === 2 ? (blockedByRx ? 'Mark ready for pickup — review prescription first' : '✓ Mark ready for pickup')
    : 'Back to orders queue';

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          {step === 3 || declined ? (
            <PrimaryButton label="Back to orders queue" onPress={() => router.replace({ pathname: '/seller-dashboard', params: { role } })} />
          ) : (
            <PrimaryButton label={primaryLabel} onPress={onPrimary} disabled={blockedByRx} />
          )}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Queue" onRight={() => router.replace({ pathname: '/seller-dashboard', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Order {order.id}</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Received {order.received} · Customer area: {order.area}
        </Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Area only — the customer’s full address is shared with the rider after pickup, never shown here.
        </Text>

        <View style={[styles.statusChip, { alignSelf: 'flex-start', backgroundColor: declined ? C.dangerTint : C.blueTint }]}>
          <Text style={[type.bodyStrong, { color: declined ? C.danger : C.blueDark }]}>
            {declined ? '✕' : STEPS[step].icon} Status: {statusLabel}
          </Text>
        </View>
        <Text style={[type.caption, { marginTop: 8, fontWeight: '600', color: C.amber }]} accessibilityRole="status">
          {order.slaLabel}
        </Text>
        {declined && declineReason ? (
          <Text style={[type.caption, { marginTop: 4 }]} accessibilityRole="status">
            ✕ Declined (demo) · Reason: {declineReason}
          </Text>
        ) : null}

        {/* Progress */}
        <View style={styles.card} accessibilityLabel={`Order progress: ${statusLabel}, step ${declined ? 0 : step + 1} of 4`}>
          <Text style={type.title2}>Progress</Text>
          <View style={{ marginTop: 16 }}>
            {STEPS.map((s, i) => {
              const state = declined ? 'upcoming' : i < step ? 'done' : i === step ? (step === 3 ? 'done' : 'active') : 'upcoming';
              return (
                <View key={s.label} style={styles.stepRow}>
                  <View style={styles.stepRail}>
                    <View style={[styles.stepDot, state === 'done' && styles.stepDone, state === 'active' && styles.stepActive]}>
                      <Text style={[styles.stepIcon, state === 'done' && { color: '#FFFFFF' }, state === 'active' && { color: C.blueDark }]}>
                        {state === 'done' ? '✓' : s.icon}
                      </Text>
                    </View>
                    {i < STEPS.length - 1 ? <View style={[styles.stepLine, state === 'done' && styles.stepLineDone]} /> : null}
                  </View>
                  <View style={{ flex: 1, paddingBottom: 16 }}>
                    <Text style={[type.bodyStrong, state === 'upcoming' && { color: C.text2, fontWeight: '400' }]}>
                      {s.label}{state === 'done' && !declined ? ' · Done' : ''}{state === 'active' ? ' · Now' : ''}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
          {step === 3 && !declined ? (
            <Text style={[type.caption, { color: C.success, fontWeight: '600' }]} accessibilityRole="status">
              ✓ Ready for pickup (demo) — a rider in Ikeja will be assigned next. Prescription photo is never shared with the rider.
            </Text>
          ) : null}
        </View>

        {/* Rx attention */}
        {order.rxNeeded ? (
          <View style={styles.rxCard} accessibilityRole="alert">
            <Text style={[type.bodyStrong, { color: C.amber }]}>⚠ Rx · Prescription review needed</Text>
            <Text style={[type.body, { color: C.amber, marginTop: 6 }]}>
              This order contains a prescription-only medicine. A pharmacist must review the uploaded prescription before it is packed —
              it cannot go to self-checkout or straight to a rider.
            </Text>
            <Text style={[type.caption, { color: C.amber, marginTop: 6 }]}>
              {rxReviewed
                ? '✓ Prescription reviewed (demo) — you can prepare and mark ready.'
                : 'Not reviewed yet — review it before preparing.'}
            </Text>
            {!rxReviewed ? (
              <View style={{ alignItems: 'flex-start', marginTop: 8 }}>
                <GhostLinkButton
                  label="Review prescription ›"
                  onPress={() => router.push({ pathname: '/seller-prescription-review', params: { role, orderId: order.id } })}
                />
              </View>
            ) : null}
          </View>
        ) : null}

        {/* Items */}
        <View style={styles.card}>
          <Text style={type.title2}>Items to pack</Text>
          {order.items.map((item) => (
            <View key={item.name} style={styles.itemRow}>
              <View style={styles.itemIcon}>
                <Text style={{ fontSize: 22 }}>💊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{item.name}</Text>
                {/* Strength + pack kept as one unbreakable unit */}
                <Text style={type.caption}>{item.detail}</Text>
                <Text style={type.caption}>
                  {money(item.unitPrice)} per pack · Quantity: {item.qtyLabel}
                </Text>
                {item.rx ? (
                  <Text style={[type.caption, { marginTop: 4, color: C.amber, fontWeight: '700' }]}>
                    ⚠ Rx · Prescription needed
                  </Text>
                ) : null}
              </View>
              <Text style={styles.price}>{money(item.lineTotal)}</Text>
            </View>
          ))}
          <View style={styles.totalRow}>
            <Text style={type.body}>Items subtotal</Text>
            <Text style={styles.price}>{money(subtotal)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={type.body}>Delivery fee (paid to rider)</Text>
            <Text style={styles.price}>{money(order.deliveryFee)}</Text>
          </View>
          <View style={[styles.totalRow, styles.grandRow]}>
            <Text style={type.bodyStrong}>Customer total</Text>
            <Text style={styles.bigPrice}>{money(subtotal + order.deliveryFee)}</Text>
          </View>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Checked by Pharmacist Funmi Okafor (PCN № PCN-LAG-04521) before dispatch on prescription orders.
          </Text>
        </View>

        {/* Accept / decline */}
        {!declined && step < 3 ? (
          <View style={styles.card}>
            <Text style={type.title2}>Accept or decline</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              Accepting starts the timer to pack. Declining takes the same number of taps as accepting — choose a reason so the customer knows why.
            </Text>
            {!showDecline ? (
              <View style={{ marginTop: 12 }}>
                <Pressable
                  onPress={() => setShowDecline(true)}
                  accessibilityRole="button"
                  accessibilityLabel="Decline this order, choose a reason"
                  style={({ pressed }) => [styles.dangerOutlineBtn, pressed && { opacity: 0.75 }]}
                >
                  <Text style={[type.bodyStrong, { color: C.danger }]}>Decline order</Text>
                </Pressable>
              </View>
            ) : (
              <View style={{ marginTop: 12 }}>
                <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Why are you declining?</Text>
                <View style={styles.chipWrap}>
                  {DECLINE_REASONS.map((reason) => (
                    <Chip
                      key={reason}
                      label={reason}
                      selected={declineReason === reason}
                      onPress={() => { setDeclineReason(reason); setDeclineError(''); }}
                    />
                  ))}
                </View>
                {declineError ? (
                  <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">{declineError}</Text>
                ) : null}
                <View style={{ gap: 12, marginTop: 16 }}>
                  <Pressable
                    onPress={confirmDecline}
                    accessibilityRole="button"
                    accessibilityLabel="Confirm decline this order"
                    style={({ pressed }) => [styles.dangerBtn, pressed && { opacity: 0.85 }]}
                  >
                    <Text style={[type.bodyStrong, { color: '#FFFFFF' }]}>Yes, decline order (demo)</Text>
                  </Pressable>
                  <SecondaryButton label="Keep this order" onPress={() => { setShowDecline(false); setDeclineError(''); }} />
                </View>
              </View>
            )}
          </View>
        ) : null}

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          Demo only — accept, prepare and ready-for-pickup update this screen only. Nothing is sent to the customer or rider.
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
  rxCard: {
    marginTop: 16, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 16, padding: 16,
  },
  stepRow: { flexDirection: 'row', gap: 12 },
  stepRail: { alignItems: 'center', width: 40 },
  stepDot: {
    width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: C.borderDecor, backgroundColor: C.canvas,
  },
  stepDone: { backgroundColor: C.success, borderColor: C.success },
  stepActive: { backgroundColor: C.blueTint, borderColor: C.blue },
  stepIcon: { fontSize: 18, lineHeight: 22, fontWeight: '700' },
  stepLine: { width: 2, flex: 1, minHeight: 16, backgroundColor: C.borderDecor, marginVertical: 2 },
  stepLineDone: { backgroundColor: C.success },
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
};
