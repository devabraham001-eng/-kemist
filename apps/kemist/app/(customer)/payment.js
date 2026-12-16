import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type } from '../../components/ui';

const TOTAL = 5800; // ₦4,900 items + ₦800 delivery + ₦100 service — same itemised total as checkout
const TRANSFER = { bank: 'Demo Bank (fictional)', accountNumber: '0123456789', accountName: 'Kemist Demo — Green Cross Pharmacy', reference: 'KEM-2026-001' };

const CHANNELS = [
  { id: 'transfer', icon: '🏦', label: 'Bank transfer', helper: 'Recommended · check the account name and exact amount below' },
  { id: 'card', icon: '💳', label: 'Card', helper: 'Pay with a debit or credit card' },
  { id: 'ussd', icon: '📱', label: 'USSD', helper: 'Works without data — dial the code shown by your bank' },
];

const PREVIEW_STATES = [
  { id: 'pending', label: '◷ Pending' },
  { id: 'failed', label: '⚠ Failed' },
  { id: 'success', label: '✓ Success' },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

// Payment — DEMO ONLY. No real Paystack (or any payment) is taken in this preview.
// Channel order is fixed: Bank transfer → Card → USSD (skill.md rule 8).
export default function Payment() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [channel, setChannel] = useState('transfer'); // preselected: last successful method (demo)
  const [state, setState] = useState('pending'); // switchable preview state
  const [copied, setCopied] = useState('');
  const [secondsLeft, setSecondsLeft] = useState(15 * 60); // transfer expiry countdown UI only

  useEffect(() => {
    if (secondsLeft <= 0) return undefined;
    const t = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [secondsLeft > 0]);

  const countdownText = `${pad2(Math.floor(secondsLeft / 60))}:${pad2(secondsLeft % 60)}`;

  function copyField(field, label) {
    // Demo only: no clipboard library is imported and nothing leaves the device.
    setCopied(field);
    setTimeout(() => setCopied(''), 2500);
    void label;
  }

  function onPrimary() {
    if (state === 'success') {
      router.push({ pathname: '/tracking', params: { role } });
    } else if (state === 'failed') {
      setChannel('transfer');
      setState('pending');
      setSecondsLeft(15 * 60);
    } else {
      setState('success'); // demo "I've sent it" → received
    }
  }

  const primaryLabel =
    state === 'success'
      ? 'Track your order'
      : state === 'failed'
        ? 'Try bank transfer again'
        : channel === 'transfer'
          ? 'I’ve sent the money (demo)'
          : 'Continue (demo)';

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label={primaryLabel} onPress={onPrimary} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Pay {money(TOTAL)}</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Items {money(4900)} + delivery {money(800)} + service {money(100)} = {money(TOTAL)}.
          This full total was shown at checkout, before you chose how to pay.
        </Text>

        <View style={[styles.demoBanner]} accessibilityRole="alert">
          <Text style={[type.bodyStrong, { color: C.amber }]}>◷ Demo only — no real payment</Text>
          <Text style={[type.caption, { color: C.amber, marginTop: 4 }]}>
            No Paystack, card, transfer or USSD payment is taken in this preview. Bank names and numbers below are fictional.
          </Text>
        </View>

        <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Preview payment result (demo switch)</Text>
        <View style={styles.chipWrap}>
          {PREVIEW_STATES.map((s) => (
            <Chip key={s.id} label={s.label} selected={state === s.id} onPress={() => setState(s.id)} />
          ))}
        </View>
        <Text style={[type.caption, { marginTop: 8 }]}>
          Switch Pending / Failed / Success to preview each state. Nothing is charged.
        </Text>

        {state === 'failed' ? (
          <View style={styles.failedBox} accessibilityRole="alert">
            <Text style={[type.title2, { color: C.danger }]}>⚠ Payment failed (demo)</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              Your money was not taken. Check your connection or bank limit, then try again — or choose another way to pay below.
              You will not be charged twice for this order.
            </Text>
          </View>
        ) : null}

        {state === 'success' ? (
          <View style={styles.successBox} accessibilityRole="alert">
            <Text style={[type.title2, { color: C.success }]}>✓ Payment received (demo)</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              Order code <Text style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>KEM-2026-001</Text> · {money(TOTAL)} · Green Cross Pharmacy, Ikeja.
              The pharmacist will pack your order, then a rider delivers it.
            </Text>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label="Track your order" onPress={() => router.push({ pathname: '/tracking', params: { role } })} />
            </View>
          </View>
        ) : null}

        <Text style={[type.title2, { marginTop: 24, marginBottom: 12 }]}>How will you pay?</Text>
        <View style={{ gap: 12 }} accessibilityLabel="Payment methods, in order: bank transfer, card, USSD">
          {CHANNELS.map((ch, i) => {
            const selected = channel === ch.id;
            return (
              <Pressable
                key={ch.id}
                onPress={() => setChannel(ch.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${i + 1}. ${ch.label}. ${ch.helper}${selected ? ' Selected' : ''}`}
                style={({ pressed }) => [styles.channelCard, selected && styles.channelCardSelected, pressed && { opacity: 0.85 }]}
              >
                <Text style={{ fontSize: 26 }}>{ch.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>
                    {ch.label}
                    {ch.id === 'transfer' ? <Text style={[type.caption, { color: C.blueDark }]}> · Recommended</Text> : null}
                  </Text>
                  <Text style={type.caption}>{ch.helper}</Text>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? <Text style={styles.check}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {channel === 'transfer' && state !== 'success' ? (
          <View style={styles.transferBox}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <Text style={type.title2}>Transfer these exact details</Text>
            </View>
            <View style={styles.countdownRow} accessibilityRole="status" accessibilityLabel={`Transfer details expire in ${countdownText}`}>
              <Text style={styles.countdownIcon}>◷</Text>
              <Text style={[type.body, { flex: 1 }]}>
                Use these details within <Text style={[styles.countdownTime]}>{countdownText}</Text> (demo countdown).
              </Text>
            </View>

            <CopyRow label="Bank" value={TRANSFER.bank} copied={copied === 'bank'} onCopy={() => copyField('bank', TRANSFER.bank)} />
            <CopyRow label="Account number" value={TRANSFER.accountNumber} tabular onCopy={() => copyField('account', TRANSFER.accountNumber)} copied={copied === 'account'} />
            <CopyRow label="Account name" value={TRANSFER.accountName} onCopy={() => copyField('name', TRANSFER.accountName)} copied={copied === 'name'} />
            <CopyRow label="Amount (exact)" value={money(TOTAL)} tabular onCopy={() => copyField('amount', String(TOTAL))} copied={copied === 'amount'} />
            <CopyRow label="Reference" value={TRANSFER.reference} tabular onCopy={() => copyField('reference', TRANSFER.reference)} copied={copied === 'reference'} last />

            <Text style={[type.caption, { marginTop: 12 }]}>
              Check the account name matches before you send. In the live app we check for your transfer automatically;
              if it is delayed you can upload your receipt instead — this demo does none of that.
            </Text>
            {state === 'pending' ? (
              <Text style={[type.body, { marginTop: 10, color: C.blueDark, fontWeight: '600' }]} accessibilityRole="status">
                ◷ Waiting for your transfer (demo) — tap “I’ve sent the money” below to preview success.
              </Text>
            ) : null}
          </View>
        ) : null}

        {channel === 'card' && state !== 'success' ? (
          <View style={styles.transferBox}>
            <Text style={type.title2}>Card (demo only)</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              In the live app, card payment opens a secure Paystack sheet. In this demo no card number
              is collected and nothing is charged — use the preview switch above to see the success state.
            </Text>
          </View>
        ) : null}

        {channel === 'ussd' && state !== 'success' ? (
          <View style={styles.transferBox}>
            <Text style={type.title2}>USSD (demo only)</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              In the live app you would dial your bank’s USSD code and enter {money(TOTAL)} — it works without data.
              This demo shows no real code and charges nothing.
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

function CopyRow({ label, value, tabular, copied, onCopy, last }) {
  return (
    <View style={[styles.copyRow, !last && styles.copyRowBorder]}>
      <View style={{ flex: 1 }}>
        <Text style={type.caption}>{label}</Text>
        <Text style={[type.bodyStrong, tabular && { fontVariant: ['tabular-nums'], fontSize: 18, lineHeight: 24 }]}>{value}</Text>
      </View>
      <Pressable
        onPress={onCopy}
        accessibilityRole="button"
        accessibilityLabel={copied ? `${label} copied` : `Copy ${label}: ${value}`}
        style={({ pressed }) => [styles.copyBtn, pressed && { opacity: 0.7 }]}
      >
        <Text style={[type.bodyStrong, { color: copied ? C.success : C.blue }]}>{copied ? '✓ Copied' : 'Copy'}</Text>
      </Pressable>
    </View>
  );
}

const styles = {
  demoBanner: {
    marginTop: 16, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 16, padding: 16,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  failedBox: {
    marginTop: 16, backgroundColor: C.dangerTint, borderWidth: 1, borderColor: '#F0B8B2',
    borderRadius: 24, padding: 16,
  },
  successBox: {
    marginTop: 16, backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC',
    borderRadius: 24, padding: 16,
  },
  channelCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16,
  },
  channelCardSelected: { borderWidth: 2, borderColor: C.ink },
  radio: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  radioSelected: { backgroundColor: C.blue, borderColor: C.blue },
  check: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '700' },
  transferBox: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  countdownRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12,
    backgroundColor: C.amberTint, borderRadius: 12, padding: 12,
  },
  countdownIcon: { fontSize: 20, color: C.amber, fontWeight: '700' },
  countdownTime: { fontWeight: '700', color: C.amber, fontVariant: ['tabular-nums'] },
  copyRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  copyRowBorder: { borderBottomWidth: 1, borderBottomColor: C.borderDecor },
  copyBtn: {
    minHeight: 48, minWidth: 64, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 12, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl,
  },
};
