import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const PHARMACY_NAME = 'Green Cross Pharmacy, Ikeja';
const PHARMACY_PCN = 'PCN № PCN-LAG-001234';

const INITIAL_ITEMS = [
  { id: 'panadol', name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', unitLabel: 'pack', price: 1200, qty: 2 },
  { id: 'vitamin-c', name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', unitLabel: 'pack', price: 2500, qty: 1 },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Cart — ONE pharmacy per order. Delivery/service fees are confirmed at checkout, never hidden.
export default function Cart() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [items, setItems] = useState(INITIAL_ITEMS);

  const subtotal = items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  function changeQty(id, delta) {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, qty: Math.min(20, Math.max(0, i.qty + delta)) } : i)).filter((i) => i.qty > 0),
    );
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton
            label={items.length ? `Continue to checkout · ${money(subtotal)} + delivery` : 'Continue shopping'}
            onPress={() => router.push(items.length ? { pathname: '/checkout', params: { role } } : { pathname: '/search', params: { role } })}
          />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Search" onRight={() => router.push({ pathname: '/search', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Your cart</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          {items.length ? `${count} item${count === 1 ? '' : 's'} in this cart.` : 'Your cart is empty.'}
        </Text>

        <View style={styles.pharmacyBanner} accessibilityRole="alert">
          <Text style={{ fontSize: 20 }}>🏪</Text>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>One pharmacy per order</Text>
            <Text style={[type.caption, { marginTop: 2, color: C.text1 }]}>
              All items here are from {PHARMACY_NAME} ({PHARMACY_PCN}). To buy from another pharmacy, start a new cart there.
            </Text>
          </View>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 32 }}>🛒</Text>
            <Text style={[type.title2, { marginTop: 12 }]}>Nothing in your cart yet</Text>
            <Text style={[type.body, { marginTop: 8 }]}>Search for a medicine, or upload your prescription and a pharmacist will help you.</Text>
            <View style={{ gap: 12, marginTop: 16 }}>
              <SecondaryButton label="Browse medicines" onPress={() => router.push({ pathname: '/search', params: { role } })} />
            </View>
          </View>
        ) : (
          <View style={{ gap: 12, marginTop: 16 }}>
            {items.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={styles.itemIcon}>
                    <Text style={{ fontSize: 24 }}>💊</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={type.bodyStrong}>{item.name}</Text>
                    <Text style={type.caption}>{item.detail}</Text>
                    <Text style={[styles.price, { marginTop: 4 }]}>
                      {money(item.price)} per {item.unitLabel}
                    </Text>
                  </View>
                </View>

                <View style={styles.stepperRow}>
                  <Pressable
                    onPress={() => changeQty(item.id, -1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove one ${item.unitLabel} of ${item.name}, currently ${item.qty} ${item.unitLabel}s`}
                    style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.stepGlyph}>−</Text>
                  </Pressable>
                  <View style={styles.stepValue}>
                    <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>
                      {item.qty} {item.unitLabel}{item.qty === 1 ? '' : 's'}
                    </Text>
                    <Text style={type.caption}>of {item.name}</Text>
                  </View>
                  <Pressable
                    onPress={() => changeQty(item.id, 1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Add one more ${item.unitLabel} of ${item.name}, currently ${item.qty} ${item.unitLabel}s`}
                    style={({ pressed }) => [styles.stepBtn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.stepGlyph}>+</Text>
                  </Pressable>
                </View>

                <View style={styles.itemFooter}>
                  <Text style={[styles.price, type.bodyStrong]}>{money(item.price * item.qty)}</Text>
                  <Pressable
                    onPress={() => removeItem(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.name} from cart`}
                    style={({ pressed }) => [styles.removeBtn, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={[type.bodyStrong, { color: C.danger }]}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {items.length > 0 ? (
          <View style={styles.totalsCard}>
            <Text style={type.title2}>Totals</Text>
            <View style={styles.totalRow}>
              <Text style={type.body}>Subtotal ({count} item{count === 1 ? '' : 's'})</Text>
              <Text style={styles.price}>{money(subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={type.body}>Delivery fee</Text>
              <Text style={[type.bodyStrong, { color: C.blueDark }]}>Confirmed at checkout</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={type.body}>Service fee</Text>
              <Text style={[type.bodyStrong, { color: C.blueDark }]}>Confirmed at checkout</Text>
            </View>
            <View style={[styles.totalRow, styles.grandRow]}>
              <Text style={type.bodyStrong}>Total to pay</Text>
              <Text style={[type.caption, { textAlign: 'right' }]}>
                Shown in full at checkout, before you choose how to pay. No hidden fees.
              </Text>
            </View>
            <View style={{ alignItems: 'flex-start', marginTop: 4 }}>
              <GhostLinkButton label="Add more from this pharmacy" onPress={() => router.push({ pathname: '/pharmacy', params: { role } })} />
            </View>
          </View>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  pharmacyBanner: {
    flexDirection: 'row', gap: 12, marginTop: 16, backgroundColor: C.blueTint,
    borderWidth: 1, borderColor: '#CFE0FF', borderRadius: 16, padding: 16,
  },
  emptyBox: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 20, alignItems: 'center',
  },
  itemCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16,
  },
  itemIcon: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  stepBtn: {
    width: 56, height: 56, borderRadius: 999, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  stepGlyph: { color: '#FFFFFF', fontSize: 28, lineHeight: 32, fontWeight: '700' },
  stepValue: { flex: 1, alignItems: 'center' },
  itemFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  removeBtn: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12 },
  totalsCard: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  totalRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  grandRow: { borderBottomWidth: 0, alignItems: 'flex-start' },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
};
