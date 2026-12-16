import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

// Statement rows sum to GROSS; commission 8% (launch) and 1.5% payment fee come off the top.
// Payout = Gross − Commission − Payment fee. All figures are computed, so the lines always sum.
const STATEMENT = [
  { id: 'KEM-2026-021', date: 'Mon 14 Dec', summary: 'Amoxicillin 500 mg · 21 capsules ×1', gross: 4500 },
  { id: 'KEM-2026-023', date: 'Mon 14 Dec', summary: 'Allergex (Cetirizine 10 mg · 10 tablets) ×1', gross: 1500 },
  { id: 'KEM-2026-024', date: 'Tue 15 Dec', summary: 'Panadol (Paracetamol 500 mg · 24 tablets) ×2, Vitamin C ×1', gross: 4900 },
  { id: 'KEM-2026-025', date: 'Tue 15 Dec', summary: 'Artemether / Lumefantrine 20 mg / 120 mg · 24 tablets ×1', gross: 4200 },
  { id: 'KEM-2026-026', date: 'Wed 16 Dec', summary: 'Brufen (Ibuprofen 400 mg · 20 tablets) ×2', gross: 3600 },
  { id: 'KEM-2026-027', date: 'Wed 16 Dec', summary: 'Allergex (Cetirizine 10 mg · 10 tablets) ×2', gross: 3000 },
  { id: 'KEM-2026-028', date: 'Wed 16 Dec', summary: 'Panadol ×1, Amoxicillin 500 mg · 21 capsules ×1', gross: 5700 },
  { id: 'KEM-2026-029', date: 'Wed 16 Dec', summary: 'Vitamin C 1000 mg · 20 effervescent tablets ×2', gross: 5000 },
];

const GROSS = STATEMENT.reduce((sum, r) => sum + r.gross, 0); // ₦32,400
const COMMISSION_RATE = 0.08;
const PAYMENT_FEE_RATE = 0.015;
const COMMISSION = Math.round(GROSS * COMMISSION_RATE); // ₦2,592
const PAYMENT_FEE = Math.round(GROSS * PAYMENT_FEE_RATE); // ₦486
const PAYOUT = GROSS - COMMISSION - PAYMENT_FEE; // ₦29,322

const PAYOUT_HISTORY = [
  { date: 'Mon 14 Dec', period: 'Week of 7–13 Dec', amount: 26240, status: 'paid' },
  { date: 'Mon 7 Dec', period: 'Week of 30 Nov–6 Dec', amount: 21810, status: 'paid' },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Seller settlements — every ₦ line is tabular and the arithmetic is computed from the statement rows.
export default function SellerEarnings() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';
  const [showQuery, setShowQuery] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [querySent, setQuerySent] = useState(false);

  function sendQuery() {
    if (!queryText.trim()) return;
    setQuerySent(true);
  }

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <SecondaryButton label="Back to orders queue" onPress={() => router.replace({ pathname: '/seller-dashboard', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/seller-dashboard', params: { role } })} rightLabel="Catalogue" onRight={() => router.push({ pathname: '/seller-catalogue', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Earnings & payouts</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Green Cross Pharmacy, Ikeja · PCN № PCN-LAG-001234 (demo figures)
        </Text>

        {/* Next payout summary */}
        <View style={styles.payoutCard} accessibilityRole="alert">
          <Text style={type.microLabel}>NEXT PAYOUT · MON 21 DEC</Text>
          <Text style={[type.title1, { marginTop: 8, fontVariant: ['tabular-nums'] }]}>{money(PAYOUT)}</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>
            For sales Mon 14 – Wed 16 Dec (demo week so far). Paid every Monday by 12:00pm.
          </Text>
          <View style={styles.bankRow}>
            <Text style={type.caption}>Paid to</Text>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>GTBank •••• 4821</Text>
              <Text style={[type.caption, { color: C.success, fontWeight: '600' }]}>
                ✓ Green Cross Pharmacy Ltd — name matches business
              </Text>
            </View>
          </View>
        </View>

        {/* Gross → commission → payment fee → payout (must sum) */}
        <View style={styles.card}>
          <Text style={type.title2}>How this payout is worked out</Text>
          <MoneyRow label={`Gross item sales (${STATEMENT.length} orders)`} value={money(GROSS)} strong />
          <MoneyRow label="Less: Kemist commission (8% launch)" value={`−${money(COMMISSION)}`} />
          <MoneyRow label="Less: Payment fee (1.5%)" value={`−${money(PAYMENT_FEE)}`} />
          <View style={[styles.moneyRow, styles.moneyRowLast]}>
            <Text style={type.bodyStrong}>Payout to your bank</Text>
            <Text style={styles.bigPrice}>{money(PAYOUT)}</Text>
          </View>
          <Text style={[type.caption, { marginTop: 10, fontVariant: ['tabular-nums'] }]}>
            Check: {money(GROSS)} − {money(COMMISSION)} − {money(PAYMENT_FEE)} = {money(PAYOUT)}.
            Delivery fees go to the rider and are not part of your gross item sales.
          </Text>
        </View>

        {/* Statement rows per order */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Statement — this week</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Gross per order before commission and payment fee. Rows add up to {money(GROSS)} above.
        </Text>
        <View style={styles.card}>
          {STATEMENT.map((row, i) => (
            <View
              key={row.id}
              accessibilityLabel={`Order ${row.id}, ${row.date}, ${row.summary}, gross ${money(row.gross)}`}
              style={[styles.statementRow, i < STATEMENT.length - 1 && styles.statementDivider]}
            >
              <View style={{ flex: 1 }}>
                <Text style={[type.caption, { fontVariant: ['tabular-nums'] }]}>{row.id} · {row.date}</Text>
                <Text style={type.body}>{row.summary}</Text>
              </View>
              <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>{money(row.gross)}</Text>
            </View>
          ))}
          <View style={styles.moneyRow}>
            <Text style={type.bodyStrong}>Gross item sales</Text>
            <Text style={styles.bigPrice}>{money(GROSS)}</Text>
          </View>
        </View>

        {/* Payout history */}
        <Text style={[type.title2, { marginTop: 24 }]}>Previous payouts</Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {PAYOUT_HISTORY.map((p) => (
            <View
              key={p.date}
              accessibilityLabel={`${p.date}, ${p.period}, ${money(p.amount)}, paid`}
              style={styles.historyCard}
            >
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{money(p.amount)}</Text>
                <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>{p.date} · {p.period}</Text>
              </View>
              <View style={styles.paidChip}>
                <Text style={[type.caption, { fontWeight: '600', color: C.success }]}>✓ Paid</Text>
              </View>
            </View>
          ))}
          <View
            accessibilityLabel={`Next payout Monday 21 December, ${money(PAYOUT)}, processing`}
            style={styles.historyCard}
          >
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>{money(PAYOUT)}</Text>
              <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>Mon 21 Dec · This week so far</Text>
            </View>
            <View style={styles.pendingChip}>
              <Text style={[type.caption, { fontWeight: '600', color: C.amber }]}>◷ Processing</Text>
            </View>
          </View>
        </View>

        {/* Query this payout */}
        <View style={styles.card}>
          <Text style={type.title2}>Query this payout</Text>
          <Text style={[type.body, { marginTop: 8 }]}>
            Something does not add up? Tell us which order or line looks wrong and we will re-check it before Monday.
          </Text>
          {querySent ? (
            <View style={styles.querySent} accessibilityRole="status">
              <Text style={[type.body, { color: C.success, fontWeight: '600' }]}>
                ✓ Query noted (demo) — we would reply in this app within 1 working day. Nothing was sent from this preview.
              </Text>
              <Text style={[type.caption, { marginTop: 6 }]}>“{queryText.trim()}”</Text>
            </View>
          ) : showQuery ? (
            <View style={{ marginTop: 14 }}>
              <Text style={[type.bodyStrong, { marginBottom: 8 }]}>What looks wrong?</Text>
              <TextInput
                value={queryText}
                onChangeText={setQueryText}
                placeholder="e.g. Order KEM-2026-028 looks ₦500 short"
                placeholderTextColor={C.text3}
                accessibilityLabel="Describe the payout query"
                multiline
                style={styles.queryInput}
              />
              <View style={{ gap: 12, marginTop: 12 }}>
                <PrimaryButton label="Send query (demo)" onPress={sendQuery} disabled={!queryText.trim()} />
                <SecondaryButton label="Not now" onPress={() => setShowQuery(false)} />
              </View>
            </View>
          ) : (
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label="Query this payout" onPress={() => setShowQuery(true)} />
            </View>
          )}
        </View>

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Offline?</Text>{' '}
            This statement is saved on your phone (demo) — orders you packed offline appear here and settle when connection returns.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

function MoneyRow({ label, value, strong }) {
  return (
    <View style={styles.moneyRow}>
      <Text style={strong ? type.bodyStrong : type.body}>{label}</Text>
      <Text style={[strong ? styles.priceStrong : styles.price, { fontVariant: ['tabular-nums'] }]}>{value}</Text>
    </View>
  );
}

const styles = {
  payoutCard: {
    marginTop: 20, backgroundColor: C.blueTint, borderWidth: 1, borderColor: '#CFE0FF',
    borderRadius: 24, padding: 20,
  },
  bankRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 12, marginTop: 12, borderTopWidth: 1, borderTopColor: '#CFE0FF',
  },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  moneyRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  moneyRowLast: { borderBottomWidth: 0 },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '400',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  priceStrong: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  bigPrice: {
    fontFamily: FONT, fontSize: 22, lineHeight: 28, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  statementRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  statementDivider: { borderBottomWidth: 1, borderBottomColor: C.borderDecor },
  historyCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor, padding: 16,
  },
  paidChip: {
    backgroundColor: C.successTint, borderRadius: 999, paddingHorizontal: 12,
    minHeight: 36, alignItems: 'center', justifyContent: 'center',
  },
  pendingChip: {
    backgroundColor: C.amberTint, borderRadius: 999, paddingHorizontal: 12,
    minHeight: 36, alignItems: 'center', justifyContent: 'center',
  },
  queryInput: {
    minHeight: 96, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12,
    fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1, textAlignVertical: 'top',
  },
  querySent: {
    marginTop: 12, backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC',
    borderRadius: 16, padding: 14,
  },
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
