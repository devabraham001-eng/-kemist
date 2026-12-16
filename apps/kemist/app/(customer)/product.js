import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const PRODUCTS = {
  panadol: {
    brand: 'Panadol',
    generic: 'Paracetamol',
    strengthPack: '500 mg · 24 tablets',
    packCount: 24,
    unitLabel: 'tablets',
    price: 1200,
    nafdac: 'NAFDAC Reg. № A4-12045 (demo)',
    pharmacy: 'Green Cross Pharmacy',
    pharmacyArea: 'Ikeja, Lagos',
    distanceKm: '0.8 km',
    pom: false,
    stockText: 'In stock — 18 packs at Green Cross Pharmacy, Ikeja',
    stockCount: 18,
  },
  'paracetamol-generic': {
    brand: 'Emzor Paracetamol',
    generic: 'Paracetamol',
    strengthPack: '500 mg · 24 tablets',
    packCount: 24,
    unitLabel: 'tablets',
    price: 900,
    nafdac: 'NAFDAC Reg. № A4-09871 (demo)',
    pharmacy: 'HealthPlus Pharmacy',
    pharmacyArea: 'Oregun, Ikeja',
    distanceKm: '2.1 km',
    pom: false,
    stockText: 'In stock — 31 packs at HealthPlus Pharmacy, Oregun',
    stockCount: 31,
  },
  amoxicillin: {
    brand: 'Amoxicillin',
    generic: 'Amoxicillin',
    strengthPack: '250 mg · 21 capsules',
    packCount: 21,
    unitLabel: 'capsules',
    price: 3500,
    nafdac: 'NAFDAC Reg. № A4-05231 (demo)',
    pharmacy: 'Green Cross Pharmacy',
    pharmacyArea: 'Ikeja, Lagos',
    distanceKm: '0.8 km',
    pom: true,
    stockText: 'In stock — 9 packs at Green Cross Pharmacy, Ikeja. A pharmacist must review your prescription first.',
    stockCount: 9,
  },
  ibuprofen: {
    brand: 'Brufen',
    generic: 'Ibuprofen',
    strengthPack: '400 mg · 20 tablets',
    packCount: 20,
    unitLabel: 'tablets',
    price: 1800,
    nafdac: 'NAFDAC Reg. № A4-07712 (demo)',
    pharmacy: 'Green Cross Pharmacy',
    pharmacyArea: 'Ikeja, Lagos',
    distanceKm: '0.8 km',
    pom: false,
    stockText: 'In stock — 14 packs at Green Cross Pharmacy, Ikeja',
    stockCount: 14,
  },
  cetirizine: {
    brand: 'Allergex',
    generic: 'Cetirizine',
    strengthPack: '10 mg · 10 tablets',
    packCount: 10,
    unitLabel: 'tablets',
    price: 1500,
    nafdac: 'NAFDAC Reg. № A4-06398 (demo)',
    pharmacy: 'MedPlus Pharmacy',
    pharmacyArea: 'Allen Avenue, Ikeja',
    distanceKm: '1.4 km',
    pom: false,
    stockText: 'In stock — 22 packs at MedPlus Pharmacy, Allen Avenue',
    stockCount: 22,
  },
  'vitamin-c': {
    brand: 'Vitamin C',
    generic: 'Ascorbic acid',
    strengthPack: '1000 mg · 20 effervescent tablets',
    packCount: 20,
    unitLabel: 'tablets',
    price: 2500,
    nafdac: 'NAFDAC Reg. № A4-04120 (demo)',
    pharmacy: 'Green Cross Pharmacy',
    pharmacyArea: 'Ikeja, Lagos',
    distanceKm: '0.8 km',
    pom: false,
    stockText: 'In stock — 26 packs at Green Cross Pharmacy, Ikeja',
    stockCount: 26,
  },
  artemether: {
    brand: 'Artemether / Lumefantrine',
    generic: 'Artemether + Lumefantrine',
    strengthPack: '20 mg / 120 mg · 24 tablets',
    packCount: 24,
    unitLabel: 'tablets',
    price: 4200,
    nafdac: 'NAFDAC Reg. № A4-09187 (demo)',
    pharmacy: 'Green Cross Pharmacy',
    pharmacyArea: 'Ikeja, Lagos',
    distanceKm: '0.8 km',
    pom: false,
    stockText: 'In stock — 11 packs at Green Cross Pharmacy, Ikeja',
    stockCount: 11,
  },
};

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Product detail — strength + pack kept as ONE unbreakable unit string (never split across chips).
// POM ⇒ "Upload prescription" CTA only, never Add (skill.md rule 6). OTC ⇒ Add to cart.
export default function Product() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const product = PRODUCTS[params.productId] || PRODUCTS.panadol;
  const [qty, setQty] = useState(1);

  const perUnit = Math.round((product.price / product.packCount) * 100) / 100;
  const perUnitText = Number.isInteger(perUnit)
    ? money(perUnit)
    : `₦${perUnit.toFixed(2).replace(/\.00$/, '')}`;

  function changeQty(delta) {
    setQty((q) => Math.min(product.stockCount, Math.max(1, q + delta)));
  }

  return (
    <ScreenShell
      footer={
        <View>
          {product.pom ? (
            <PrimaryButton
              label="Upload prescription"
              onPress={() => router.push({ pathname: '/upload-prescription', params: { role } })}
            />
          ) : (
            <PrimaryButton
              label={`Add ${qty} pack${qty === 1 ? '' : 's'} to cart · ${money(qty * product.price)}`}
              onPress={() => router.push({ pathname: '/cart', params: { role } })}
            />
          )}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Cart" onRight={() => router.push({ pathname: '/cart', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={styles.imageBox} accessibilityLabel="Product photo placeholder">
          <Text style={{ fontSize: 56 }}>💊</Text>
          <Text style={[type.caption, { marginTop: 8 }]}>Product photo (demo placeholder)</Text>
        </View>

        {product.pom ? (
          <View style={styles.rxBanner} accessibilityRole="alert">
            <Text style={[type.bodyStrong, { color: C.amber }]}>⚠ Rx · Prescription needed</Text>
            <Text style={[type.body, { color: C.amber, marginTop: 6 }]}>
              This is a prescription-only medicine. A licensed pharmacist must review your valid prescription
              before it can be packed. You cannot add it to cart — tap “Upload prescription” below, or talk to a pharmacist.
            </Text>
          </View>
        ) : null}

        <Text style={[type.title1, { marginTop: 20 }]} accessibilityRole="header">{product.brand}</Text>
        <Text style={[type.bodyL, { color: C.text2, marginTop: 4 }]}>Generic: {product.generic}</Text>
        {/* Strength + pack as one unit: single Text node so it never breaks into separate chips. */}
        <Text style={[type.body, { marginTop: 8 }]}>{product.strengthPack}</Text>
        <Text style={[type.caption, { marginTop: 6 }]}>{product.nafdac}</Text>

        <View style={styles.priceCard}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 12, flexWrap: 'wrap' }}>
            <Text style={styles.bigPrice}>{money(product.price)}</Text>
            <Text style={type.caption}>per pack</Text>
          </View>
          <Text style={[type.body, { marginTop: 6 }]}>
            {perUnitText} per {product.unitLabel.replace(/s$/, '')} · {money(product.price)} for {product.strengthPack}
          </Text>
          <Text style={[type.caption, { marginTop: 8 }]}>
            🏪 {product.pharmacy}, {product.pharmacyArea} · {product.distanceKm} away
          </Text>
          <Text style={[type.caption, { marginTop: 4, color: C.success, fontWeight: '600' }]}>
            ✓ {product.stockText}
          </Text>
        </View>

        {!product.pom ? (
          <View style={styles.card}>
            <Text style={type.title2}>How many packs?</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              One pack is {product.strengthPack}. You can change the quantity in your cart.
            </Text>
            <View style={styles.stepperRow}>
              <Pressable
                onPress={() => changeQty(-1)}
                disabled={qty <= 1}
                accessibilityRole="button"
                accessibilityLabel={`Remove one pack, currently ${qty} packs`}
                accessibilityState={{ disabled: qty <= 1 }}
                style={({ pressed }) => [styles.stepBtn, qty <= 1 && styles.stepBtnDisabled, pressed && { opacity: 0.7 }]}
              >
                <Text style={[styles.stepGlyph, qty <= 1 && { color: C.text3 }]}>−</Text>
              </Pressable>
              <View style={styles.stepValue}>
                <Text style={[type.bodyStrong, { fontVariant: ['tabular-nums'] }]}>
                  {qty} pack{qty === 1 ? '' : 's'}
                </Text>
                <Text style={type.caption}>{money(qty * product.price)} total</Text>
              </View>
              <Pressable
                onPress={() => changeQty(1)}
                disabled={qty >= product.stockCount}
                accessibilityRole="button"
                accessibilityLabel={`Add one pack, currently ${qty} packs`}
                accessibilityState={{ disabled: qty >= product.stockCount }}
                style={({ pressed }) => [styles.stepBtn, qty >= product.stockCount && styles.stepBtnDisabled, pressed && { opacity: 0.7 }]}
              >
                <Text style={[styles.stepGlyph, qty >= product.stockCount && { color: C.text3 }]}>+</Text>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={type.title2}>How this works</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              1. Upload a clear photo of your prescription. {'\n'}
              2. The pharmacist at {product.pharmacy} reviews it. {'\n'}
              3. If approved, you pay and your medicine is packed.
            </Text>
            <View style={{ alignItems: 'flex-start', marginTop: 8 }}>
              <GhostLinkButton label="Talk to a pharmacist" onPress={() => router.push({ pathname: '/prescription-status', params: { role } })} />
            </View>
          </View>
        )}

        <View style={styles.card}>
          <Text style={type.title2}>Good to know</Text>
          <Text style={[type.body, { marginTop: 8 }]}>
            ✓ Checked by a licensed pharmacist before dispatch.{'\n'}
            ✓ {product.nafdac} — only registered products are sold.{'\n'}
            ✓ Full total including delivery is shown before you pay.
          </Text>
          <View style={{ alignItems: 'flex-start', marginTop: 8 }}>
            <GhostLinkButton
              label={`More from ${product.pharmacy}`}
              onPress={() => router.push({ pathname: '/pharmacy', params: { role, name: product.pharmacy } })}
            />
          </View>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  imageBox: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24,
    padding: 24, alignItems: 'center', justifyContent: 'center', minHeight: 160,
  },
  rxBanner: {
    marginTop: 16, backgroundColor: C.amberTint, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#E8C86A',
  },
  priceCard: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  bigPrice: {
    fontFamily: FONT, fontSize: 28, lineHeight: 34, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  stepBtn: {
    width: 56, height: 56, borderRadius: 999, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  stepBtnDisabled: { backgroundColor: '#E8E8E8' },
  stepGlyph: { color: '#FFFFFF', fontSize: 28, lineHeight: 32, fontWeight: '700' },
  stepValue: { flex: 1, alignItems: 'center' },
};
