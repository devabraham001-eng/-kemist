import React, { useState } from 'react';
import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, ScreenShell, type, FONT } from '../components/ui';

const ROLE_LABEL = { customer: 'Customer', pharmacy: 'Pharmacy', rider: 'Rider' };

const FAQ_GROUPS = [
  {
    id: 'ordering',
    title: 'Ordering & prescriptions',
    items: [
      {
        id: 'prescription-needed',
        q: 'Do I need a prescription?',
        a: 'Some medicines need a prescription from a doctor. If a medicine is prescription-only, we show “Prescription needed” on it. Add it to your basket and upload a clear photo of your prescription — a licensed pharmacist at the pharmacy will check it before anything is packed. We never sell prescription-only medicine without a checked prescription.',
      },
      {
        id: 'who-sees-prescription',
        q: 'Who can see my prescription photo?',
        a: 'Only the licensed pharmacist at the pharmacy treating your order can see it. Your rider never sees your prescription — they only see a sealed bag and your house address.',
      },
      {
        id: 'delivery-times',
        q: 'How long does delivery take?',
        a: 'In Lagos and Abuja, most orders reach you in 30–60 minutes, depending on traffic and how far you are from the pharmacy. You will always see the delivery fee and estimated time before you pay.',
      },
    ],
  },
  {
    id: 'payment',
    title: 'Payment & refunds',
    items: [
      {
        id: 'payment-methods',
        q: 'How can I pay?',
        a: 'You can pay by bank transfer, card or USSD — in that order. We show you the full total, including the delivery fee, before payment. No extra fee is added later.',
      },
      {
        id: 'refunds',
        q: 'Can I return a medicine or get a refund?',
        a: 'Unopened everyday items in good condition can be returned — tell us through “Report a problem” below. Prescription medicines already supplied cannot be returned for safety reasons. But if we send the wrong medicine, an expired item, or a damaged one, we will replace it or refund you. Please tell us within 24 hours (demo).',
      },
    ],
  },
  {
    id: 'roles',
    title: 'Selling & delivering',
    items: [
      {
        id: 'rider-signup',
        q: 'How do I sign up as a rider?',
        a: 'Go to Account and switch role to Rider, then complete verification with your government ID, a selfie, a photo of your bike and your bank account. You can only accept deliveries after verification is approved (demo).',
      },
      {
        id: 'pharmacy-signup',
        q: 'How do I sign up as a pharmacy?',
        a: 'Go to Account and switch role to Pharmacy, then complete verification with your PCN licence and pharmacy premises details. You can only list medicines for sale after verification is approved (demo).',
      },
    ],
  },
];

// Help & support — plain-English FAQs (local search only), demo contact rows, emergency banner.
export default function Help() {
  const params = useLocalSearchParams();
  const rawRole = Array.isArray(params.role) ? params.role[0] : params.role;
  const role = ['customer', 'pharmacy', 'rider'].includes(rawRole) ? rawRole : 'customer';

  const [query, setQuery] = useState('');
  const [openIds, setOpenIds] = useState(['prescription-needed']);
  const [notice, setNotice] = useState('');

  function toggleItem(id) {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  const q = query.trim().toLowerCase();
  const visibleGroups = FAQ_GROUPS.map((g) => ({
    ...g,
    items: q
      ? g.items.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(q))
      : g.items,
  })).filter((g) => g.items.length > 0);
  const hasMatches = visibleGroups.length > 0;

  function onCallSupport() {
    Linking.openURL('tel:07001234567').catch(() => {});
    setNotice('Calling Kemist Support on 0700 123 4567 (demo number).');
  }

  return (
    <ScreenShell footer={<EmergencyFooter />}>
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Help &amp; support</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Answers in plain English. Demo — nothing you tap here sends a real message.
        </Text>
        <View style={styles.rolePill}>
          <Text style={styles.rolePillText}>{ROLE_LABEL[role]} · Help</Text>
        </View>

        {/* Emergency banner */}
        <View
          style={styles.emergencyBanner}
          accessibilityRole="alert"
          accessibilityLabel="Kemist is not an emergency service. If someone is in danger or very unwell, call 112 now."
        >
          <Text style={{ fontSize: 22 }}>🚨</Text>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: C.amber }]}>Kemist is not an emergency service</Text>
            <Text style={[type.caption, { color: C.amber, marginTop: 4 }]}>
              If someone is in danger or very unwell, call 112 now — Kemist cannot help in an emergency.
            </Text>
            <Pressable
              onPress={() => Linking.openURL('tel:112').catch(() => {})}
              accessibilityRole="link"
              accessibilityLabel="Call 112 now"
              style={({ pressed }) => [styles.emergencyCallBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={styles.emergencyCallText}>Call 112 now</Text>
            </Pressable>
          </View>
        </View>

        {/* Search (local filter over the FAQs below — demo only) */}
        <View style={styles.searchBar}>
          <Text style={{ fontSize: 18 }}>🔍</Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search help… e.g. prescription, delivery"
            placeholderTextColor={C.text3}
            accessibilityLabel="Search help questions. For example, prescription or delivery. Search only checks the answers on this screen (demo)."
            style={styles.searchInput}
          />
          {query ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search"
              style={({ pressed }) => [styles.clearBtn, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.clearText}>×</Text>
            </Pressable>
          ) : null}
        </View>

        {/* FAQ accordions */}
        {visibleGroups.map((group) => (
          <View key={group.id}>
            <Text style={[type.title2, { marginTop: 24 }]}>{group.title}</Text>
            <View style={styles.card}>
              {group.items.map((item, i) => {
                const open = openIds.includes(item.id);
                return (
                  <View key={item.id} style={i > 0 ? styles.itemDivider : null}>
                    <Pressable
                      onPress={() => toggleItem(item.id)}
                      accessibilityRole="button"
                      accessibilityState={{ expanded: open }}
                      accessibilityLabel={`${item.q} ${open ? 'Collapse answer' : 'Expand answer'}`}
                      style={({ pressed }) => [styles.questionRow, pressed && { opacity: 0.8 }]}
                    >
                      <Text style={[type.bodyStrong, { flex: 1 }]}>{item.q}</Text>
                      <Text style={styles.chevron}>{open ? '−' : '+'}</Text>
                    </Pressable>
                    {open ? (
                      <Text style={[type.body, { paddingHorizontal: 4, paddingBottom: 14 }]}>{item.a}</Text>
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>
        ))}

        {!hasMatches ? (
          <View style={styles.card} accessibilityRole="alert">
            <Text style={type.bodyStrong}>No answers match “{query.trim()}”</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              Try different words — for example, prescription, delivery, payment or refund. Or contact us below.
            </Text>
          </View>
        ) : null}

        {/* Contact options (demo rows) */}
        <Text style={[type.title2, { marginTop: 24 }]}>Talk to us</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Demo only — tapping chat or email shows a notice here; nothing is sent.
        </Text>
        <View style={styles.card}>
          <Pressable
            onPress={onCallSupport}
            accessibilityRole="button"
            accessibilityLabel="Call Kemist Support on 0700 123 4567, Monday to Saturday, 8am to 8pm. Demo number."
            style={({ pressed }) => [styles.contactRow, pressed && { opacity: 0.75 }]}
          >
            <Text style={{ fontSize: 22 }}>📞</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Call us · 0700 123 4567</Text>
              <Text style={[type.caption, { fontVariant: ['tabular-nums'] }]}>Mon–Sat, 8am–8pm (demo number)</Text>
            </View>
            <Text style={[type.bodyStrong, { color: C.blue }]}>›</Text>
          </Pressable>
          <Pressable
            onPress={() => setNotice('Chat (demo): in the live app this opens a chat with Kemist Support. Nothing was sent here.')}
            accessibilityRole="button"
            accessibilityLabel="Chat with Kemist Support in the app. Demo only, nothing is sent."
            style={({ pressed }) => [styles.contactRow, styles.contactDivider, pressed && { opacity: 0.75 }]}
          >
            <Text style={{ fontSize: 22 }}>💬</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Chat with us</Text>
              <Text style={type.caption}>Message Kemist Support in the app (demo)</Text>
            </View>
            <Text style={[type.bodyStrong, { color: C.blue }]}>›</Text>
          </Pressable>
          <Pressable
            onPress={() => setNotice('Email (demo): support@kemist.ng — in the live app your email app would open. Nothing was sent here.')}
            accessibilityRole="button"
            accessibilityLabel="Email Kemist Support at support@kemist.ng. Demo only, nothing is sent."
            style={({ pressed }) => [styles.contactRow, styles.contactDivider, pressed && { opacity: 0.75 }]}
          >
            <Text style={{ fontSize: 22 }}>✉️</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Email us · support@kemist.ng</Text>
              <Text style={type.caption}>We reply within 1 working day (demo)</Text>
            </View>
            <Text style={[type.bodyStrong, { color: C.blue }]}>›</Text>
          </Pressable>
        </View>

        {/* Report a problem */}
        <Pressable
          onPress={() => setNotice('Report a problem (demo): in the live app this opens a short form about what went wrong. Nothing was sent here.')}
          accessibilityRole="button"
          accessibilityLabel="Report a problem. Wrong medicine, late delivery, damaged item or rude rider. Demo only, nothing is sent."
          style={({ pressed }) => [styles.reportCard, pressed && { opacity: 0.85 }]}
        >
          <Text style={{ fontSize: 20 }}>⚠</Text>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: C.amber }]}>Report a problem</Text>
            <Text style={[type.caption, { color: C.amber, marginTop: 2 }]}>
              Wrong medicine, late delivery, damaged item or a rude rider? Tell us here (demo).
            </Text>
          </View>
          <Text style={[type.bodyStrong, { color: C.amber }]}>›</Text>
        </Pressable>

        {notice ? (
          <View style={styles.noticeBox} accessibilityRole="status">
            <Text style={type.caption}>{notice}</Text>
          </View>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  rolePill: {
    alignSelf: 'flex-start', marginTop: 12, backgroundColor: C.blueTint, borderRadius: 999,
    paddingHorizontal: 12, minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  rolePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.blueDark },
  emergencyBanner: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 16,
    backgroundColor: C.amberTint, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E8C86A',
  },
  emergencyCallBtn: {
    alignSelf: 'flex-start', minHeight: 52, borderRadius: 999, backgroundColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, marginTop: 12,
  },
  emergencyCallText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '700', color: '#FFFFFF' },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, marginTop: 16,
    paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
  },
  searchInput: { flex: 1, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1, paddingVertical: 10 },
  clearBtn: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 24, lineHeight: 28, color: C.text2, fontWeight: '600' },
  card: {
    marginTop: 12, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  itemDivider: { borderTopWidth: 1, borderTopColor: C.borderDecor },
  questionRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingVertical: 8,
  },
  chevron: { fontFamily: FONT, fontSize: 24, lineHeight: 28, fontWeight: '700', color: C.blueDark, minWidth: 28, textAlign: 'center' },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 6 },
  contactDivider: { borderTopWidth: 1, borderTopColor: C.borderDecor, marginTop: 8, paddingTop: 14 },
  reportCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16, minHeight: 72,
    backgroundColor: C.amberTint, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#E8C86A',
  },
  noticeBox: {
    marginTop: 12, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
