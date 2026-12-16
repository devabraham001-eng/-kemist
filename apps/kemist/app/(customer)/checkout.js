import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const ITEMS = [
  { name: 'Panadol — Paracetamol 500 mg · 24 tablets', qtyLabel: '2 packs', lineTotal: 2400 },
  { name: 'Vitamin C — 1000 mg · 20 effervescent tablets', qtyLabel: '1 pack', lineTotal: 2500 },
];
const SUBTOTAL = ITEMS.reduce((s, i) => s + i.lineTotal, 0); // ₦4,900
const DELIVERY = 800;
const SERVICE = 100;
const TOTAL = SUBTOTAL + DELIVERY + SERVICE; // ₦5,800

const SLOTS = [
  { id: 'today-late', label: 'Today, 4:00 – 6:00 pm', helper: 'Fastest — rider picks up from Green Cross Pharmacy' },
  { id: 'today-evening', label: 'Today, 6:00 – 8:00 pm', helper: 'After work' },
  { id: 'tomorrow', label: 'Tomorrow, 9:00 – 11:00 am', helper: 'Morning delivery' },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Checkout — landmark-based address, delivery slot, ITEMISED totals BEFORE any payment choice.
export default function Checkout() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [address, setAddress] = useState('');
  const [landmark, setLandmark] = useState('');
  const [slot, setSlot] = useState('today-late');
  const [errors, setErrors] = useState({});

  function onContinue() {
    const e = {};
    if (!address.trim()) e.address = 'Please enter your house number and street.';
    if (!landmark.trim()) e.landmark = 'Please add a landmark — the rider uses it to find you (for example, “near Ikeja City Mall”).';
    setErrors(e);
    if (Object.keys(e).length > 0) return;
    router.push({ pathname: '/payment', params: { role } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label={`Continue to payment · ${money(TOTAL)}`} onPress={onContinue} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Checkout</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Confirm where to deliver, then check the full total. You choose how to pay on the next screen.
        </Text>

        <View style={styles.mapPlaceholder} accessibilityLabel="Map pin placeholder for your delivery address near Allen Avenue, Ikeja">
          <Text style={{ fontSize: 36 }}>📍</Text>
          <Text style={[type.bodyStrong, { marginTop: 8, textAlign: 'center' }]}>Map pin (demo placeholder)</Text>
          <Text style={[type.caption, { marginTop: 4, textAlign: 'center' }]}>
            Near Allen Avenue, Ikeja. In the live app your location permission is asked here — at the
            delivery-address step, never at splash. No live map or GPS is used in this demo.
          </Text>
        </View>

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 8 }]}>House / street address</Text>
        <TextInput
          value={address}
          onChangeText={(t) => { setAddress(t); if (errors.address) setErrors({ ...errors, address: undefined }); }}
          placeholder="e.g. 14 Allen Avenue, Ikeja"
          placeholderTextColor={C.text3}
          autoComplete="street-address"
          accessibilityLabel="House number and street address, required"
          style={[styles.input, errors.address ? styles.inputError : null]}
        />
        {errors.address ? (
          <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.address}</Text>
        ) : (
          <Text style={[type.caption, { marginTop: 6 }]}>House number, street and area.</Text>
        )}

        <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Landmark</Text>
        <TextInput
          value={landmark}
          onChangeText={(t) => { setLandmark(t); if (errors.landmark) setErrors({ ...errors, landmark: undefined }); }}
          placeholder="e.g. Near Ikeja City Mall, opposite the pharmacy"
          placeholderTextColor={C.text3}
          accessibilityLabel="Landmark near your home, required. The rider uses this to find you."
          style={[styles.input, errors.landmark ? styles.inputError : null]}
        />
        {errors.landmark ? (
          <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.landmark}</Text>
        ) : (
          <Text style={[type.caption, { marginTop: 6 }]}>
            A place the rider will know — a shop, church, fuel station or bus stop near you.
          </Text>
        )}

        <Text style={[type.title2, { marginTop: 24, marginBottom: 12 }]}>Delivery time</Text>
        <View style={{ gap: 12 }} accessibilityLabel="Choose a delivery slot">
          {SLOTS.map((s) => {
            const selected = slot === s.id;
            return (
              <Pressable
                key={s.id}
                onPress={() => setSlot(s.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${s.label}. ${s.helper}`}
                style={({ pressed }) => [styles.slotCard, selected && styles.slotCardSelected, pressed && { opacity: 0.85 }]}
              >
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? <Text style={styles.check}>✓</Text> : null}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>{s.label}</Text>
                  <Text style={type.caption}>{s.helper}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        <View style={styles.totalsCard}>
          <Text style={type.title2}>Your total — before you pay</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>
            From Green Cross Pharmacy, Ikeja (one pharmacy per order).
          </Text>

          {ITEMS.map((item) => (
            <View key={item.name} style={styles.totalRow}>
              <View style={{ flex: 1 }}>
                <Text style={type.body}>{item.name}</Text>
                <Text style={type.caption}>{item.qtyLabel}</Text>
              </View>
              <Text style={styles.price}>{money(item.lineTotal)}</Text>
            </View>
          ))}

          <View style={styles.totalRow}>
            <Text style={type.body}>Subtotal</Text>
            <Text style={styles.price}>{money(SUBTOTAL)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={type.body}>Delivery fee</Text>
            <Text style={styles.price}>{money(DELIVERY)}</Text>
          </View>
          <View style={styles.totalRow}>
            <Text style={type.body}>Service fee</Text>
            <Text style={styles.price}>{money(SERVICE)}</Text>
          </View>
          <View style={[styles.grandTotal, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }]}>
            <Text style={type.bodyStrong}>Total to pay</Text>
            <Text style={styles.bigPrice}>{money(TOTAL)}</Text>
          </View>
          <Text style={[type.caption, { marginTop: 10 }]}>
            ✓ This is the full total — including delivery. No fee is added later at payment.
          </Text>
        </View>

        <Text style={[type.caption, { marginTop: 16 }]}>
          Your address is shared only with this pharmacy and your rider, to deliver your order.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  mapPlaceholder: {
    marginTop: 20, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 20, alignItems: 'center',
  },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1,
  },
  inputError: { borderColor: C.danger },
  slotCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16,
  },
  slotCardSelected: { borderWidth: 2, borderColor: C.ink },
  radio: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  radioSelected: { backgroundColor: C.blue, borderColor: C.blue },
  check: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '700' },
  totalsCard: {
    marginTop: 24, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  totalRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  grandTotal: { paddingVertical: 14 },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  bigPrice: {
    fontFamily: FONT, fontSize: 24, lineHeight: 30, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
};
