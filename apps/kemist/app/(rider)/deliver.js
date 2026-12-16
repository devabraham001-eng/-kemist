import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const JOBS_BY_ID = {
  'job-1': {
    id: 'job-1',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    dropoffArea: 'Allen Avenue, Ikeja',
    fullAddress: '14B Allen Avenue, Ikeja (near Chicken Republic)',
    landmark: 'Near Chicken Republic, Allen Avenue junction',
    customerName: 'Mrs Funke B.',
    maskedPhone: '0803 ••• 4567',
    fare: 1450,
    items: 3,
  },
  'job-2': {
    id: 'job-2',
    pharmacy: "St. Mary's Pharmacy — Ikeja",
    dropoffArea: 'Oregun Road, Ikeja',
    fullAddress: '8 Oregun Road, Ikeja (opposite the car wash)',
    landmark: 'Opposite the car wash, Oregun Road',
    customerName: 'Mr Chidi O.',
    maskedPhone: '0805 ••• 2210',
    fare: 1250,
    items: 1,
  },
  'job-3': {
    id: 'job-3',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    dropoffArea: 'Ogba, Berger',
    fullAddress: '22 College Road, Ogba (beside the POS kiosk)',
    landmark: 'Beside the POS kiosk, College Road',
    customerName: 'Adaeze N.',
    maskedPhone: '0812 ••• 9034',
    fare: 1800,
    items: 2,
  },
  'job-4': {
    id: 'job-4',
    pharmacy: 'CarePoint Pharmacy — Maryland',
    dropoffArea: 'Anthony Village, Maryland',
    fullAddress: '5B Adeyemi Lawson Street, Anthony Village',
    landmark: 'Adeyemi Lawson Street, near the church',
    customerName: 'Mr Ibrahim S.',
    maskedPhone: '0903 ••• 7781',
    fare: 1650,
    items: 4,
  },
};

const DEMO_PIN = '7314';
const MAX_ATTEMPTS = 3;
const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['', '0', 'del'],
];

function formatNaira(n) {
  return `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

// Delivery PIN handoff — design.md §4 PIN pad: 4 large boxes, 72dp numeric keys, big Confirm, 3 attempts.
// Demo PIN only; live PIN is shown only to the customer (skill §9).
export default function Deliver() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const jobId = params.jobId || 'job-1';
  const job = JOBS_BY_ID[jobId] || JOBS_BY_ID['job-1'];

  const [pin, setPin] = useState('');
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);
  const [error, setError] = useState('');
  const [locked, setLocked] = useState(false);
  const [done, setDone] = useState(false);
  const [cantReachOpen, setCantReachOpen] = useState(false);
  const [notice, setNotice] = useState('');

  function pressKey(k) {
    if (locked || done) return;
    setError('');
    if (k === 'del') {
      setPin(pin.slice(0, -1));
      return;
    }
    if (pin.length < 4) setPin(pin + k);
  }

  function onConfirm() {
    if (locked || done) return;
    if (pin.length < 4) {
      setError('Enter all 4 digits of the customer’s PIN, then tap Confirm delivery.');
      return;
    }
    if (pin === DEMO_PIN) {
      setError('');
      setDone(true);
      return;
    }
    const left = attemptsLeft - 1;
    setAttemptsLeft(left);
    setPin('');
    if (left <= 0) {
      setLocked(true);
      setError('3 wrong PINs. Do not try again — use “I can’t reach the customer” below, or call Rider Support. The bag stays sealed with you.');
    } else {
      setError(`That PIN isn’t right. ${left} ${left === 1 ? 'attempt' : 'attempts'} left — ask the customer to check the code on their own phone.`);
    }
  }

  function cantReachAction(msg) {
    setNotice(msg);
  }

  if (done) {
    return (
      <ScreenShell
        footer={
          <View style={{ gap: 12 }}>
            <PrimaryButton
              label="View earnings"
              onPress={() => router.replace({ pathname: '/(rider)/earnings', params: { role } })}
            />
            <SecondaryButton
              label="Back to jobs"
              onPress={() => router.replace({ pathname: '/(rider)/jobs', params: { role } })}
            />
            <EmergencyFooter />
          </View>
        }
      >
        <HeaderRow />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
          <View style={styles.successCard} accessibilityRole="alert">
            <View style={styles.successIcon}>
              <Text style={{ color: '#FFFFFF', fontSize: 32, lineHeight: 38, fontWeight: '800' }}>✓</Text>
            </View>
            <Text style={[type.title1, { marginTop: 16, textAlign: 'center' }]} accessibilityRole="header">
              Delivery complete
            </Text>
            <Text style={[type.body, { color: C.text2, marginTop: 8, textAlign: 'center' }]}>
              Handed the sealed bag to {job.customerName}. Well done, Tunde.
            </Text>
            <Text style={[type.title1, { marginTop: 12, fontVariant: ['tabular-nums'] }]}>
              +{formatNaira(job.fare)}
            </Text>
            <Text style={type.caption}>Fare added to today’s earnings (demo)</Text>
          </View>

          <View style={styles.card}>
            <Text style={type.bodyStrong}>Delivery summary</Text>
            <SummaryRow label="From" value={job.pharmacy} />
            <SummaryRow label="Delivered to" value={job.dropoffArea} />
            <SummaryRow label="Customer" value={job.customerName} />
            <SummaryRow label="Fare" value={formatNaira(job.fare)} tabular />
          </View>

          <View style={styles.demoBox}>
            <Text style={type.caption}>
              <Text style={{ fontWeight: '700', color: C.text1 }}>Completion saved on this phone (demo).</Text>{' '}
              If you are offline, the completion queues here and sends to Kemist when connection returns — your fare is not lost.
            </Text>
          </View>
        </ScrollView>
      </ScreenShell>
    );
  }

  const confirmDisabled = pin.length < 4 || locked;

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <Pressable
            onPress={onConfirm}
            disabled={confirmDisabled}
            accessibilityRole="button"
            accessibilityState={{ disabled: confirmDisabled }}
            accessibilityLabel={locked ? 'Confirm delivery locked after 3 wrong PINs' : `Confirm delivery${pin.length === 4 ? ` for ${formatNaira(job.fare)}` : ''}`}
            style={({ pressed }) => [
              styles.confirmBtn,
              confirmDisabled && styles.confirmBtnDisabled,
              !confirmDisabled && pressed && { opacity: 0.85 },
            ]}
          >
            <Text style={[styles.confirmBtnText, confirmDisabled && { color: C.text3 }]}>
              Confirm delivery
            </Text>
          </Pressable>

          {/* Persistent help path — always visible */}
          <SecondaryButton
            label="I can’t reach the customer"
            onPress={() => setCantReachOpen(!cantReachOpen)}
          />
          {cantReachOpen ? (
            <View style={styles.cantReachBox} accessibilityRole="alert">
              <Text style={type.bodyStrong}>Can’t reach {job.customerName}?</Text>
              <Text style={[type.caption, { marginTop: 4 }]}>
                Try these — your bag stays sealed with you until dispatch advises.
              </Text>
              <ActionButton
                label="Call customer (demo)"
                accessibilityLabel="Call customer (demo — no real call is made)"
                onPress={() => cantReachAction('Calling customer… (demo — no real call is made from this preview).')}
              />
              <ActionButton
                label="Send customer a message (demo)"
                accessibilityLabel="Send customer a message (demo)"
                onPress={() => cantReachAction('Message queued for customer (demo). We will also SMS them that you are nearby.')}
              />
              <ActionButton
                label="Tell dispatch I can’t reach them (demo)"
                accessibilityLabel="Tell dispatch you cannot reach the customer (demo)"
                onPress={() => cantReachAction('Dispatch notified (demo). Stay with the sealed bag — dispatch will advise you here.')}
              />
            </View>
          ) : null}
          {notice ? (
            <Text style={[type.caption, { color: C.success, fontWeight: '600' }]} accessibilityRole="alert">
              ✓ {notice}
            </Text>
          ) : null}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/(rider)/pickup', params: { role, jobId: job.id } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Enter customer’s PIN</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Ask the customer to read the 4-digit PIN from their phone, then enter it below.
        </Text>

        {/* Customer + dropoff (address revealed after accept) */}
        <View style={styles.card}>
          <View style={styles.customerRow}>
            <View style={{ flex: 1 }}>
              <Text style={type.microLabel}>CUSTOMER</Text>
              <Text style={[type.bodyStrong, { marginTop: 2 }]}>{job.customerName}</Text>
              <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
                {job.maskedPhone}
              </Text>
            </View>
          </View>
          <View style={styles.cardDivider}>
            <Text style={type.caption}>
              <Text style={{ fontWeight: '700', color: C.text1 }}>{job.fullAddress}</Text>
              {'\n'}Landmark: {job.landmark}
            </Text>
            <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
              {job.items} {job.items === 1 ? 'item' : 'items'} · Fare {formatNaira(job.fare)}
            </Text>
          </View>
        </View>

        {/* PIN boxes */}
        <View
          style={{ flexDirection: 'row', gap: 12, marginTop: 20, justifyContent: 'center' }}
          accessibilityLabel={`PIN entry. ${pin.length} of 4 digits entered. ${attemptsLeft} attempts left.`}
        >
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              accessibilityLabel={`PIN digit ${i + 1} of 4, ${pin[i] ? 'entered' : 'empty'}`}
              style={[
                styles.pinBox,
                pin[i] ? styles.pinBoxFilled : null,
                error ? styles.pinBoxError : null,
              ]}
            >
              <Text style={styles.pinBoxText}>{pin[i] || '·'}</Text>
            </View>
          ))}
        </View>

        {error ? (
          <Text style={[type.captionDanger, { marginTop: 12, textAlign: 'center' }]} accessibilityRole="alert">
            ⚠ {error}
          </Text>
        ) : (
          <Text style={[type.caption, { marginTop: 12, textAlign: 'center', fontVariant: ['tabular-nums'] }]} accessibilityRole="status">
            ◷ {attemptsLeft} of {MAX_ATTEMPTS} attempts left
          </Text>
        )}
        {locked ? (
          <View style={styles.lockedBox} accessibilityRole="alert">
            <Text style={[type.bodyStrong, { color: C.danger }]}>⚠ PIN locked</Text>
            <Text style={[type.caption, { color: C.danger, marginTop: 4 }]}>
              After 3 wrong PINs the keypad locks. Use “I can’t reach the customer” below — dispatch will help you finish this delivery safely.
            </Text>
          </View>
        ) : null}

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Demo PIN:</Text>{' '}
            <Text style={{ fontVariant: ['tabular-nums'], fontWeight: '700' }}>{DEMO_PIN}</Text>
            {' '}— enter it, then tap Confirm delivery. In the live app only the customer sees their PIN.
          </Text>
        </View>

        {/* Numeric keypad — 72dp keys (design.md §4) */}
        <View style={{ marginTop: 20, gap: 10 }} accessibilityLabel="Numeric keypad">
          {KEY_ROWS.map((row, r) => (
            <View key={r} style={{ flexDirection: 'row', gap: 10 }}>
              {row.map((k, c) => {
                if (k === '') return <View key={`empty-${r}-${c}`} style={styles.keySpacer} />;
                const isDel = k === 'del';
                return (
                  <Pressable
                    key={`${r}-${k}`}
                    onPress={() => pressKey(k)}
                    disabled={locked}
                    accessibilityRole="button"
                    accessibilityState={{ disabled: locked }}
                    accessibilityLabel={isDel ? 'Delete last digit' : `Key ${k}`}
                    style={({ pressed }) => [
                      styles.key,
                      locked && styles.keyDisabled,
                      pressed && !locked && { opacity: 0.7, backgroundColor: C.canvas },
                    ]}
                  >
                    <Text style={[styles.keyText, locked && { color: C.text3 }]}>
                      {isDel ? '⌫' : k}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        <View style={{ alignItems: 'flex-start', marginTop: 8 }}>
          <GhostLinkButton
            label="Back to pickup checks"
            onPress={() => router.replace({ pathname: '/(rider)/pickup', params: { role, jobId: job.id } })}
          />
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

function SummaryRow({ label, value, tabular }) {
  return (
    <View style={styles.summaryRow}>
      <Text style={type.caption}>{label}</Text>
      <Text
        style={[type.bodyStrong, { textAlign: 'right', flexShrink: 1, fontVariant: tabular ? ['tabular-nums'] : undefined }]}
      >
        {value}
      </Text>
    </View>
  );
}

function ActionButton({ label, accessibilityLabel, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.actionBtnText}>{label}</Text>
    </Pressable>
  );
}

const styles = {
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  customerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  cardDivider: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderDecor },
  pinBox: {
    width: 68, height: 72, borderRadius: 16, borderWidth: 1.5, borderColor: C.borderControl,
    backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center',
  },
  pinBoxFilled: { borderColor: C.ink },
  pinBoxError: { borderColor: C.danger, backgroundColor: C.dangerTint },
  pinBoxText: {
    fontFamily: FONT, fontSize: 30, lineHeight: 36, fontWeight: '700', color: C.text1,
    fontVariant: ['tabular-nums'],
  },
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
  lockedBox: {
    marginTop: 12, backgroundColor: C.dangerTint, borderRadius: 12, padding: 12,
  },
  key: {
    flex: 1, height: 72, borderRadius: 999, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, alignItems: 'center', justifyContent: 'center',
  },
  keyDisabled: { backgroundColor: C.canvas },
  keySpacer: { flex: 1, height: 72 },
  keyText: {
    fontFamily: FONT, fontSize: 28, lineHeight: 34, fontWeight: '700', color: C.text1,
    fontVariant: ['tabular-nums'],
  },
  confirmBtn: {
    height: 60, borderRadius: 999, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 24, width: '100%',
  },
  confirmBtnDisabled: { backgroundColor: '#E8E8E8' },
  confirmBtnText: { fontFamily: FONT, fontSize: 18, lineHeight: 26, fontWeight: '700', color: '#FFFFFF' },
  cantReachBox: {
    backgroundColor: C.amberTint, borderRadius: 16, padding: 14,
  },
  actionBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 10,
  },
  actionBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textAlign: 'center' },
  successCard: {
    backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC', borderRadius: 24,
    padding: 20, alignItems: 'center', marginTop: 8,
  },
  successIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.success,
    alignItems: 'center', justifyContent: 'center',
  },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10,
    borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
};
