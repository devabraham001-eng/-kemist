import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const IMG = {
  panadol: require('../../assets/images/medicines.jpg'),
  vitaminC: require('../../assets/images/pills.jpg'),
  empty: require('../../assets/images/pharmacy-shelves.jpg'),
};

const PHARMACY_NAME = 'Green Cross Pharmacy, Ikeja';
const PHARMACY_PCN = 'PCN № PCN-LAG-001234';

const INITIAL_ITEMS = [
  { id: 'panadol', name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', unitLabel: 'pack', price: 1200, qty: 2, photo: IMG.panadol },
  { id: 'vitamin-c', name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', unitLabel: 'pack', price: 2500, qty: 1, photo: IMG.vitaminC },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function Mark({ name, size = 18, color = C.ink, weight = 1.8 }) {
  const s = size;
  const center = { alignItems: 'center', justifyContent: 'center' };
  const box = { width: s, height: s, ...center };
  if (name === 'trash') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.24, height: weight, backgroundColor: color, borderRadius: 2, marginBottom: 2 }} />
        <View style={{ width: s * 0.6, height: weight, backgroundColor: color, borderRadius: 2, marginBottom: s * 0.08 }} />
        <View style={{ width: s * 0.46, height: s * 0.44, borderWidth: weight, borderColor: color, borderTopWidth: 0, borderBottomLeftRadius: 3, borderBottomRightRadius: 3 }} />
      </View>
    );
  }
  if (name === 'bag') {
    return (
      <View style={box}>
        <View style={{ position: 'absolute', top: s * 0.04, width: s * 0.32, height: s * 0.3, borderWidth: weight, borderColor: color, borderTopLeftRadius: s, borderTopRightRadius: s, borderBottomWidth: 0 }} />
        <View style={{ width: s * 0.64, height: s * 0.5, borderWidth: weight, borderColor: color, borderRadius: 4, marginTop: s * 0.26 }} />
      </View>
    );
  }
  return <View style={box} />;
}

// Cart — ONE pharmacy per order. Delivery/service fees are confirmed at checkout, never hidden.
export default function Cart() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [items, setItems] = useState(INITIAL_ITEMS);
  const [promo, setPromo] = useState('');
  const [promoMsg, setPromoMsg] = useState('');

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

  function applyPromo() {
    setPromoMsg(
      promo.trim()
        ? `“${promo.trim()}” is not an active promo in this demo — your totals are unchanged.`
        : 'Enter a promo code first.',
    );
  }

  return (
    <ScreenShell
      footer={
        <View>
          <View style={styles.footerBar}>
            <PrimaryButton
              label={items.length ? `Continue to checkout · ${money(subtotal)} + delivery` : 'Continue shopping'}
              onPress={() => router.push(items.length ? { pathname: '/checkout', params: { role } } : { pathname: '/search', params: { role } })}
            />
          </View>
          <EmergencyFooter />
        </View>
      }
    >
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <View style={styles.titleRow}>
          <Text style={type.title1} accessibilityRole="header">My cart ({count})</Text>
          <Pressable
            onPress={() => router.push({ pathname: '/search', params: { role } })}
            accessibilityRole="button"
            accessibilityLabel="Search for more medicine"
            style={({ pressed }) => [styles.headerBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.headerBtnText}>Search ›</Text>
          </Pressable>
        </View>

        <View style={styles.pharmacyBanner} accessibilityRole="alert">
          <View style={styles.bannerIcon}>
            <Mark name="bag" size={18} color={C.ink} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>One pharmacy per order</Text>
            <Text style={[type.caption, { marginTop: 2, color: C.text1 }]}>
              All items here are from {PHARMACY_NAME} ({PHARMACY_PCN}). To buy from another pharmacy, start a new cart there.
            </Text>
          </View>
        </View>

        {items.length === 0 ? (
          <View style={styles.emptyBox}>
            <Image source={IMG.empty} style={styles.emptyImage} resizeMode="cover" accessibilityLabel="Medicines laid out on a pharmacy counter" />
            <Text style={[type.title2, { marginTop: 16 }]}>Nothing in your cart yet</Text>
            <Text style={[type.body, { marginTop: 8, color: C.text2, textAlign: 'center' }]}>
              Search for a medicine, or upload your prescription and a pharmacist will help you.
            </Text>
            <View style={{ alignSelf: 'stretch', marginTop: 16 }}>
              <SecondaryButton label="Browse medicines" onPress={() => router.push({ pathname: '/search', params: { role } })} />
            </View>
          </View>
        ) : (
          <View style={styles.itemsWrap}>
            {items.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={{ flexDirection: 'row', gap: 12 }}>
                  <Image source={item.photo} style={styles.itemPhoto} resizeMode="cover" accessibilityLabel={`${item.name} medicine photo`} />
                  <View style={{ flex: 1 }}>
                    <Text style={type.bodyStrong}>{item.name}</Text>
                    <Text style={[type.caption, { marginTop: 2 }]}>{item.detail}</Text>
                    <Text style={[styles.price, { marginTop: 4 }]}>
                      {money(item.price)} <Text style={type.caption}>per {item.unitLabel}</Text>
                    </Text>
                  </View>
                </View>

                <View style={styles.stepperRow}>
                  <Pressable
                    onPress={() => changeQty(item.id, -1)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove one ${item.unitLabel} of ${item.name}, currently ${item.qty} ${item.unitLabel}s`}
                    style={({ pressed }) => [styles.stepBtnMinus, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.stepGlyphMinus}>−</Text>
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
                    style={({ pressed }) => [styles.stepBtnPlus, pressed && { opacity: 0.7 }]}
                  >
                    <Text style={styles.stepGlyphPlus}>+</Text>
                  </Pressable>
                </View>

                <View style={styles.itemFooter}>
                  <View>
                    <Text style={type.caption}>Line total</Text>
                    <Text style={[styles.price, { fontSize: 18, lineHeight: 24 }]}>{money(item.price * item.qty)}</Text>
                  </View>
                  <Pressable
                    onPress={() => removeItem(item.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.name} from cart`}
                    style={({ pressed }) => [styles.removeBtn, pressed && { opacity: 0.7 }]}
                  >
                    <Mark name="trash" size={18} color={C.ink} />
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}

        {items.length > 0 ? (
          <View style={styles.totalsCard}>
            <Text style={type.title2}>Promo code</Text>
            <View style={styles.promoRow}>
              <TextInput
                value={promo}
                onChangeText={(t) => { setPromo(t); setPromoMsg(''); }}
                placeholder="Enter code"
                placeholderTextColor={C.text3}
                autoCapitalize="characters"
                accessibilityLabel="Promo code"
                style={styles.promoInput}
              />
              <Pressable
                onPress={applyPromo}
                accessibilityRole="button"
                accessibilityLabel="Apply promo code"
                style={({ pressed }) => [styles.applyBtn, pressed && { opacity: 0.8 }]}
              >
                <Text style={styles.applyText}>Apply</Text>
              </Pressable>
            </View>
            {promoMsg ? (
              <Text style={[type.caption, { marginTop: 8 }]} accessibilityRole="status">{promoMsg}</Text>
            ) : null}

            <View style={styles.dashed} />

            <Text style={type.title2}>Totals</Text>
            <View style={styles.totalRow}>
              <Text style={type.body}>Subtotal ({count} item{count === 1 ? '' : 's'})</Text>
              <Text style={styles.price}>{money(subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={type.body}>Delivery fee</Text>
              <Text style={styles.pendingText}>Confirmed at checkout</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={type.body}>Service fee</Text>
              <Text style={styles.pendingText}>Confirmed at checkout</Text>
            </View>
            <View style={[styles.totalRow, styles.grandRow]}>
              <Text style={type.bodyStrong}>Total to pay</Text>
              <Text style={[styles.price, { fontSize: 22, lineHeight: 28, fontWeight: '700' }]}>{money(subtotal)} + fees</Text>
            </View>
            <Text style={[type.caption, { marginTop: 4 }]}>
              Shown in full at checkout, before you choose how to pay. No hidden fees.
            </Text>
            <Pressable
              onPress={() => router.push({ pathname: '/pharmacy', params: { role, pharmacyId: 'green-cross', name: 'Green Cross Pharmacy' } })}
              accessibilityRole="link"
              accessibilityLabel="Add more from Green Cross Pharmacy"
              style={({ pressed }) => [styles.moreLink, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.moreLinkText}>Add more from this pharmacy</Text>
              <Text style={styles.moreLinkArrow}>›</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  footerBar: {
    backgroundColor: C.paper, marginHorizontal: -20, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 6,
    borderTopWidth: 1, borderTopColor: C.borderDecor, borderTopLeftRadius: 24, borderTopRightRadius: 24,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 48 },
  headerBtn: { minHeight: 48, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  headerBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink },
  pharmacyBanner: {
    flexDirection: 'row', gap: 12, marginTop: 8, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, borderRadius: 20, padding: 14, alignItems: 'flex-start',
  },
  bannerIcon: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyBox: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16, alignItems: 'center',
  },
  emptyImage: { width: '100%', height: 168, borderRadius: 18 },
  itemsWrap: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 28, padding: 12, gap: 12,
  },
  itemCard: { backgroundColor: C.canvas, borderRadius: 20, padding: 12 },
  itemPhoto: { width: 64, height: 64, borderRadius: 16 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
  stepBtnMinus: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#E4E4E4',
    alignItems: 'center', justifyContent: 'center',
  },
  stepBtnPlus: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  stepGlyphMinus: { fontFamily: FONT, color: C.ink, fontSize: 24, lineHeight: 28, fontWeight: '700' },
  stepGlyphPlus: { fontFamily: FONT, color: '#FFFFFF', fontSize: 24, lineHeight: 28, fontWeight: '700' },
  stepValue: { flex: 1, alignItems: 'center' },
  itemFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderDecor, gap: 12,
  },
  removeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, minWidth: 48, paddingHorizontal: 14,
    borderRadius: 999, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
  },
  removeText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink },
  totalsCard: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  promoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  promoInput: {
    flex: 1, height: 52, backgroundColor: C.canvas, borderWidth: 1.5, borderColor: C.borderDecor,
    borderRadius: 16, paddingHorizontal: 14, fontFamily: FONT, fontSize: 16, lineHeight: 22, color: C.ink,
  },
  applyBtn: {
    minHeight: 52, paddingHorizontal: 20, borderRadius: 999, backgroundColor: C.paper,
    borderWidth: 1.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center',
  },
  applyText: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.ink },
  dashed: { borderTopWidth: 1.5, borderStyle: 'dashed', borderColor: '#CFCFCF', marginVertical: 16 },
  totalRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#EDEDED',
  },
  grandRow: { borderBottomWidth: 0, alignItems: 'flex-start' },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.ink, fontVariant: ['tabular-nums'],
  },
  pendingText: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.text2,
    maxWidth: 160, textAlign: 'right',
  },
  moreLink: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 48, marginTop: 4 },
  moreLinkText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textDecorationLine: 'underline' },
  moreLinkArrow: { fontFamily: FONT, fontSize: 18, lineHeight: 22, color: C.ink },
};
