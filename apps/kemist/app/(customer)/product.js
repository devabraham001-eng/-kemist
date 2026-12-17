import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const PHOTOS = {
  panadol: require('../../assets/images/medicines.jpg'),
  'paracetamol-generic': require('../../assets/images/pills.jpg'),
  amoxicillin: require('../../assets/images/medicines.jpg'),
  ibuprofen: require('../../assets/images/pills.jpg'),
  cetirizine: require('../../assets/images/medicines.jpg'),
  'vitamin-c': require('../../assets/images/pills.jpg'),
  artemether: require('../../assets/images/medicines.jpg'),
};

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
    pharmacyId: 'green-cross',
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
    pharmacyId: 'healthplus',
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
    pharmacyId: 'green-cross',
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
    pharmacyId: 'green-cross',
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
    pharmacyId: 'medplus',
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
    pharmacyId: 'green-cross',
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
    pharmacyId: 'green-cross',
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

function Mark({ name, size = 20, color = C.ink, weight = 1.8 }) {
  const s = size;
  const center = { alignItems: 'center', justifyContent: 'center' };
  const box = { width: s, height: s, ...center };
  if (name === 'bag') {
    return (
      <View style={box}>
        <View style={{ position: 'absolute', top: s * 0.04, width: s * 0.32, height: s * 0.3, borderWidth: weight, borderColor: color, borderTopLeftRadius: s, borderTopRightRadius: s, borderBottomWidth: 0 }} />
        <View style={{ width: s * 0.64, height: s * 0.5, borderWidth: weight, borderColor: color, borderRadius: 4, marginTop: s * 0.26 }} />
      </View>
    );
  }
  if (name === 'pin') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.56, height: s * 0.56, borderRadius: s, borderWidth: weight, borderColor: color, ...center }}>
          <View style={{ width: s * 0.18, height: s * 0.18, borderRadius: s, backgroundColor: color }} />
        </View>
        <View style={{ width: weight, height: s * 0.16, backgroundColor: color, marginTop: -1 }} />
        <View style={{ width: s * 0.26, height: weight, backgroundColor: color }} />
      </View>
    );
  }
  if (name === 'shield') {
    return (
      <View style={[box, { width: s * 0.88, height: s * 0.88, borderRadius: s, borderWidth: weight, borderColor: color }]}>
        <Text style={{ fontFamily: FONT, fontSize: s * 0.46, lineHeight: s * 0.52, fontWeight: '800', color }}>!</Text>
      </View>
    );
  }
  if (name === 'verified') {
    return (
      <View style={[box, { width: s * 0.9, height: s * 0.9, borderRadius: s, borderWidth: weight, borderColor: color }]}>
        <Text style={{ fontFamily: FONT, fontSize: s * 0.48, lineHeight: s * 0.54, fontWeight: '700', color }}>✓</Text>
      </View>
    );
  }
  return <View style={box} />;
}

// Product detail — strength + pack kept as ONE unbreakable unit string (never split across chips).
// POM ⇒ "Upload prescription" CTA only, never Add (skill.md rule 6). OTC ⇒ Add to cart.
export default function Product() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const key = PRODUCTS[params.productId] ? params.productId : 'panadol';
  const product = PRODUCTS[key];
  const photo = PHOTOS[key] || PHOTOS.panadol;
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
          <View style={styles.footerBar}>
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
          </View>
          <EmergencyFooter />
        </View>
      }
    >
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <View style={styles.hero}>
          <Image source={photo} style={styles.heroImage} resizeMode="cover" accessibilityLabel={`${product.brand} medicine photo`} />
          <View style={styles.heroScrim} />
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.floatBtn, { left: 20 }, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/cart', params: { role } })}
            accessibilityRole="button"
            accessibilityLabel="Open cart"
            style={({ pressed }) => [styles.cartBtn, pressed && { opacity: 0.8 }]}
          >
            <Mark name="bag" size={18} color={C.ink} />
            <Text style={styles.cartBtnText}>Cart</Text>
          </Pressable>
          <View style={styles.heroTag}>
            <Text style={styles.heroTagText}>{product.pom ? 'Prescription only' : 'Over the counter'}</Text>
          </View>
        </View>

        <View style={styles.sheet}>
          {product.pom ? (
            <View style={styles.rxNotice} accessibilityRole="alert">
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <View style={styles.rxBadge}><Text style={styles.rxBadgeText}>Rx</Text></View>
                <Text style={[type.bodyStrong, { flex: 1 }]}>Prescription required</Text>
              </View>
              <Text style={[type.body, { marginTop: 8, color: C.text2 }]}>
                This is a prescription-only medicine. A licensed pharmacist must review your valid prescription
                before it can be packed. You cannot add it to cart — tap “Upload prescription” below, or talk to a pharmacist.
              </Text>
            </View>
          ) : null}

          <Text style={[styles.title, product.pom ? { marginTop: 16 } : null]} accessibilityRole="header">{product.brand}</Text>
          <Text style={[type.bodyL, { color: C.text2, marginTop: 2 }]}>Generic: {product.generic}</Text>
          {/* Strength + pack as one unit: single Text node so it never breaks into separate chips. */}
          <Text style={[type.bodyStrong, { marginTop: 8, color: C.ink }]}>{product.strengthPack}</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>{product.nafdac}</Text>

          <View style={styles.priceCard}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
              <Text style={styles.bigPrice}>{money(product.price)}</Text>
              <Text style={[type.caption, { paddingBottom: 4 }]}>per pack</Text>
            </View>
            <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
              {perUnitText} per {product.unitLabel.replace(/s$/, '')} · {money(product.price)} for {product.strengthPack}
            </Text>
            <View style={styles.divider} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <View style={styles.pinTile}>
                <Mark name="pin" size={18} color={C.ink} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{product.pharmacy}</Text>
                <Text style={type.caption}>{product.pharmacyArea} · {product.distanceKm} away</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12 }}>
              <Text style={styles.stockGlyph}>✓</Text>
              <Text style={[type.caption, { flex: 1, color: C.text1, fontWeight: '600' }]}>{product.stockText}</Text>
            </View>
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
                  style={({ pressed }) => [styles.stepBtnMinus, qty <= 1 && styles.stepBtnDisabled, pressed && { opacity: 0.7 }]}
                >
                  <Text style={[styles.stepGlyphMinus, qty <= 1 && { color: C.text3 }]}>−</Text>
                </Pressable>
                <View style={styles.stepValue}>
                  <Text style={[type.title2, { fontVariant: ['tabular-nums'] }]}>{qty} pack{qty === 1 ? '' : 's'}</Text>
                  <Text style={[type.caption, { fontVariant: ['tabular-nums'] }]}>{money(qty * product.price)} total</Text>
                </View>
                <Pressable
                  onPress={() => changeQty(1)}
                  disabled={qty >= product.stockCount}
                  accessibilityRole="button"
                  accessibilityLabel={`Add one pack, currently ${qty} packs`}
                  accessibilityState={{ disabled: qty >= product.stockCount }}
                  style={({ pressed }) => [styles.stepBtnPlus, qty >= product.stockCount && styles.stepBtnDisabled, pressed && { opacity: 0.7 }]}
                >
                  <Text style={[styles.stepGlyphPlus, qty >= product.stockCount && { color: C.text3 }]}>+</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={type.title2}>How this works</Text>
              <View style={{ marginTop: 12, gap: 10 }}>
                {['Upload a clear photo of your prescription.', `The pharmacist at ${product.pharmacy} reviews it.`, 'If approved, you pay and your medicine is packed.'].map((line, i) => (
                  <View key={line} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
                    <View style={styles.stepNum}><Text style={styles.stepNumText}>{i + 1}</Text></View>
                    <Text style={[type.body, { flex: 1 }]}>{line}</Text>
                  </View>
                ))}
              </View>
              <Pressable
                onPress={() => router.push({ pathname: '/prescription-status', params: { role } })}
                accessibilityRole="link"
                accessibilityLabel="Talk to a pharmacist"
                style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.linkText}>Talk to a pharmacist</Text>
                <Text style={styles.linkArrow}>›</Text>
              </Pressable>
            </View>
          )}

          <View style={styles.card}>
            <Text style={type.title2}>Good to know</Text>
            <View style={{ marginTop: 10, gap: 8 }}>
              {[
                'Checked by a licensed pharmacist before dispatch.',
                `${product.nafdac} — only registered products are sold.`,
                'Full total including delivery is shown before you pay.',
              ].map((line) => (
                <View key={line} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                  <Text style={styles.stockGlyph}>✓</Text>
                  <Text style={[type.body, { flex: 1 }]}>{line}</Text>
                </View>
              ))}
            </View>
            <Pressable
              onPress={() => router.push({ pathname: '/pharmacy', params: { role, pharmacyId: product.pharmacyId, name: product.pharmacy } })}
              accessibilityRole="link"
              accessibilityLabel={`More from ${product.pharmacy}`}
              style={({ pressed }) => [styles.linkBtn, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.linkText}>More from {product.pharmacy}</Text>
              <Text style={styles.linkArrow}>›</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  footerBar: {
    backgroundColor: C.paper, marginHorizontal: -20, paddingHorizontal: 20, paddingTop: 12, paddingBottom: 6,
    borderTopWidth: 1, borderTopColor: C.borderDecor, borderTopLeftRadius: 24, borderTopRightRadius: 24,
  },
  hero: { marginHorizontal: -20, marginTop: -8, height: 280, backgroundColor: C.ink, overflow: 'hidden' },
  heroImage: { width: '100%', height: '100%' },
  heroScrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,20,20,0.18)' },
  floatBtn: {
    position: 'absolute', top: 16, width: 48, height: 48, borderRadius: 24, backgroundColor: C.paper,
    alignItems: 'center', justifyContent: 'center',
  },
  backGlyph: { fontFamily: FONT, fontSize: 30, lineHeight: 32, fontWeight: '600', color: C.ink, marginTop: -2 },
  cartBtn: {
    position: 'absolute', top: 16, right: 20, flexDirection: 'row', alignItems: 'center', gap: 6,
    minHeight: 48, paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.paper,
  },
  cartBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.ink },
  heroTag: {
    position: 'absolute', left: 20, bottom: 46, backgroundColor: 'rgba(20,20,20,0.78)',
    borderRadius: 999, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center',
  },
  heroTagText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#FFFFFF' },
  sheet: {
    marginHorizontal: -20, marginTop: -28, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8,
    backgroundColor: C.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28,
  },
  rxNotice: {
    backgroundColor: C.canvas, borderWidth: 1.5, borderColor: C.ink, borderRadius: 20, padding: 16,
  },
  rxBadge: {
    backgroundColor: C.ink, borderRadius: 999, paddingHorizontal: 10, minHeight: 28, justifyContent: 'center',
  },
  rxBadgeText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '800', color: '#FFFFFF' },
  title: { fontFamily: FONT, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.4, color: C.ink },
  bigPrice: {
    fontFamily: FONT, fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.5,
    color: C.ink, fontVariant: ['tabular-nums'],
  },
  priceCard: {
    marginTop: 16, backgroundColor: C.canvas, borderWidth: 1, borderColor: '#E8E8E8',
    borderRadius: 24, padding: 16,
  },
  divider: { height: 1, backgroundColor: C.borderDecor, marginVertical: 12 },
  pinTile: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: C.borderDecor },
  stockGlyph: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '800', color: C.ink },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  stepperRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 16 },
  stepBtnMinus: {
    width: 56, height: 56, borderRadius: 999, backgroundColor: '#EDEDED',
    alignItems: 'center', justifyContent: 'center',
  },
  stepBtnPlus: {
    width: 56, height: 56, borderRadius: 999, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  stepBtnDisabled: { backgroundColor: '#E8E8E8' },
  stepGlyphMinus: { fontFamily: FONT, color: C.ink, fontSize: 28, lineHeight: 32, fontWeight: '700' },
  stepGlyphPlus: { fontFamily: FONT, color: '#FFFFFF', fontSize: 28, lineHeight: 32, fontWeight: '700' },
  stepValue: { flex: 1, alignItems: 'center' },
  stepNum: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  stepNumText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },
  linkBtn: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4, minHeight: 48, marginTop: 6 },
  linkText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textDecorationLine: 'underline' },
  linkArrow: { fontFamily: FONT, fontSize: 18, lineHeight: 22, color: C.ink },
};
