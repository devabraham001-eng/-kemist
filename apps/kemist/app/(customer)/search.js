import React, { useEffect, useMemo, useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const IMG = {
  medicines: require('../../assets/images/medicines.jpg'),
  pills: require('../../assets/images/pills.jpg'),
};

const PRODUCTS = [
  { id: 'panadol', brand: 'Panadol', generic: 'Paracetamol', ingredient: 'paracetamol', categories: 'pain relief', strengthPack: '500 mg · 24 tablets', price: 1200, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy', photo: IMG.medicines },
  { id: 'paracetamol-generic', brand: 'Emzor Paracetamol', generic: 'Paracetamol', ingredient: 'paracetamol', categories: 'pain relief', strengthPack: '500 mg · 24 tablets', price: 900, pharmacy: 'HealthPlus Pharmacy, Oregun', distanceKm: '2.1 km', pom: false, stockText: 'In stock at HealthPlus Pharmacy', photo: IMG.pills },
  { id: 'amoxicillin', brand: 'Amoxicillin', generic: 'Amoxicillin', ingredient: 'amoxicillin amoxil antibiotic', categories: 'antibiotics', strengthPack: '250 mg · 21 capsules', price: 3500, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: true, stockText: 'In stock — pharmacist review needed', photo: IMG.medicines },
  { id: 'ibuprofen', brand: 'Brufen', generic: 'Ibuprofen', ingredient: 'ibuprofen pain relief', categories: 'pain relief', strengthPack: '400 mg · 20 tablets', price: 1800, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy', photo: IMG.pills },
  { id: 'cetirizine', brand: 'Allergex', generic: 'Cetirizine', ingredient: 'cetirizine allergy antihistamine', categories: 'allergy', strengthPack: '10 mg · 10 tablets', price: 1500, pharmacy: 'MedPlus Pharmacy, Allen Avenue', distanceKm: '1.4 km', pom: false, stockText: 'In stock at MedPlus Pharmacy', photo: IMG.medicines },
  { id: 'vitamin-c', brand: 'Vitamin C', generic: 'Ascorbic acid', ingredient: 'vitamin c ascorbic acid', categories: 'vitamins', strengthPack: '1000 mg · 20 effervescent tablets', price: 2500, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy', photo: IMG.pills },
  { id: 'artemether', brand: 'Artemether / Lumefantrine', generic: 'Artemether + Lumefantrine', ingredient: 'artemether lumefantrine antimalaria malaria artesunate', categories: 'antimalaria', strengthPack: '20 mg / 120 mg · 24 tablets', price: 4200, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy', photo: IMG.medicines },
];

const RECENT = ['Panadol', 'Amoxicillin', 'Paracetamol'];
const CATEGORIES = ['Antimalaria', 'Pain relief', 'Vitamins', 'Allergy', 'Antibiotics'];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function Mark({ name, size = 20, color = C.ink, weight = 1.8 }) {
  const s = size;
  const center = { alignItems: 'center', justifyContent: 'center' };
  const box = { width: s, height: s, ...center };
  if (name === 'search') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.64, height: s * 0.64, borderRadius: s, borderWidth: weight, borderColor: color, marginRight: s * 0.14, marginBottom: s * 0.14 }} />
        <View style={{ position: 'absolute', right: s * 0.06, bottom: s * 0.14, width: s * 0.32, height: weight, borderRadius: 2, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
      </View>
    );
  }
  if (name === 'clock') {
    return (
      <View style={[box, { width: s * 0.86, height: s * 0.86, borderRadius: s, borderWidth: weight, borderColor: color }]}>
        <View style={{ position: 'absolute', top: s * 0.2, width: weight, height: s * 0.22, backgroundColor: color, borderRadius: 2 }} />
        <View style={{ position: 'absolute', right: s * 0.2, top: s * 0.4, width: s * 0.2, height: weight, backgroundColor: color, borderRadius: 2 }} />
      </View>
    );
  }
  return <View style={box} />;
}

function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={`${label}${selected ? ', selected' : ''}`}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && { opacity: 0.8 }]}
    >
      {selected ? <Text style={styles.chipCheck}>✓</Text> : null}
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

// Generic-first search — brand, generic, ingredient and category all match (skill.md §7).
// Production would debounce API calls (~300ms); here a local debounce filters demo data.
export default function Search() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim().toLowerCase()), 300);
    return () => clearTimeout(t);
  }, [query]);

  const results = useMemo(() => {
    if (!debounced) return [];
    return PRODUCTS.filter((p) =>
      `${p.brand} ${p.generic} ${p.ingredient} ${p.categories} ${p.strengthPack}`.toLowerCase().includes(debounced),
    );
  }, [debounced]);

  function openProduct(id) {
    router.push({ pathname: '/product', params: { role, productId: id } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Upload prescription" onPress={() => router.push({ pathname: '/upload-prescription', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
        <View style={{ flex: 1 }} />
        <Pressable
          onPress={() => router.push({ pathname: '/cart', params: { role } })}
          accessibilityRole="button"
          accessibilityLabel="Open cart"
          style={({ pressed }) => [styles.topAction, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.topActionText}>Cart ›</Text>
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <Text style={type.title1} accessibilityRole="header">Search medicine</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 6 }]}>
          Search by brand, generic name or ingredient — for example “paracetamol” finds Panadol.
        </Text>

        <View style={styles.searchField}>
          <Mark name="search" size={20} color={C.ink} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search medicine, pharmacy…"
            placeholderTextColor={C.text3}
            accessibilityLabel="Search medicine by brand, generic name or ingredient"
            returnKeyType="search"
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
        {debounced ? (
          <Text style={[type.caption, { marginTop: 10 }]} accessibilityRole="status">
            {results.length} result{results.length === 1 ? '' : 's'} for “{query.trim()}”
          </Text>
        ) : null}

        {!debounced ? (
          <View>
            <Text style={[styles.sectionLabel, { marginTop: 22 }]}>Shop by category</Text>
            <View style={styles.chipWrap} accessibilityLabel="Medicine categories">
              {CATEGORIES.map((term) => (
                <Chip
                  key={term}
                  label={term}
                  selected={query.trim().toLowerCase() === term.toLowerCase()}
                  onPress={() => setQuery(term)}
                />
              ))}
            </View>

            <Text style={[styles.sectionLabel, { marginTop: 24 }]}>Recent searches</Text>
            <View style={styles.recentCard}>
              {RECENT.map((term, i) => (
                <Pressable
                  key={term}
                  onPress={() => setQuery(term)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search again for ${term}`}
                  style={({ pressed }) => [styles.recentRow, i > 0 && styles.rowDivider, pressed && { opacity: 0.7 }]}
                >
                  <View style={styles.recentIcon}>
                    <Mark name="clock" size={18} color={C.ink} />
                  </View>
                  <Text style={[type.body, { flex: 1, fontWeight: '500' }]}>{term}</Text>
                  <Text style={styles.rowAction}>Search ›</Text>
                </Pressable>
              ))}
            </View>

            <View style={[styles.helperCard, { marginTop: 20 }]}>
              <Text style={[type.bodyStrong]}>Can’t find your medicine?</Text>
              <Text style={[type.caption, { marginTop: 4 }]}>
                Upload your prescription and the pharmacist at your pharmacy will check what you need. Prescription-only
                medicines are never sold without that check.
              </Text>
            </View>
          </View>
        ) : null}

        {debounced && results.length === 0 ? (
          <View style={styles.emptyBox} accessibilityRole="alert">
            <View style={styles.emptyIcon}>
              <Mark name="search" size={26} color={C.ink} />
            </View>
            <Text style={[type.title2, { marginTop: 14 }]}>No medicine found for “{query.trim()}”</Text>
            <Text style={[type.body, { marginTop: 8, color: C.text2 }]}>
              Check the spelling, or try the generic name — for example “paracetamol” instead of a brand name.
              If you are unwell and need help now, call 112.
            </Text>
            <View style={{ gap: 12, marginTop: 16 }}>
              <SecondaryButton label="Talk to a pharmacist" onPress={() => router.push({ pathname: '/upload-prescription', params: { role } })} />
            </View>
          </View>
        ) : null}

        {results.length > 0 ? (
          <View style={{ gap: 12, marginTop: 16 }}>
            {results.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => openProduct(p.id)}
                accessibilityRole="button"
                accessibilityLabel={`${p.brand}, ${p.generic}, ${p.strengthPack}, ${p.price.toLocaleString('en-NG')} naira at ${p.pharmacy}, ${p.distanceKm} away${p.pom ? '. Prescription required — upload a prescription to buy' : ''}`}
                style={({ pressed }) => [styles.productCard, pressed && { opacity: 0.88 }]}
              >
                <Image source={p.photo} style={styles.productPhoto} resizeMode="cover" accessibilityLabel={`${p.brand} medicine photo`} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                    <Text style={[type.bodyStrong, { flex: 1 }]}>{p.brand}</Text>
                    {p.pom ? (
                      <View style={styles.rxBadge}>
                        <View style={styles.rxSquare}><Text style={styles.rxSquareText}>Rx</Text></View>
                        <Text style={styles.rxBadgeText}>Rx needed</Text>
                      </View>
                    ) : (
                      <View style={styles.otcBadge}>
                        <Text style={styles.otcText}>OTC</Text>
                      </View>
                    )}
                  </View>
                  <Text style={[type.caption, { marginTop: 2 }]}>Generic: {p.generic}</Text>
                  <Text style={[type.caption, { color: C.text1, marginTop: 2 }]}>{p.strengthPack}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                    <Text style={styles.price}>{money(p.price)}</Text>
                    <Text style={type.caption}>· {p.pharmacy}</Text>
                  </View>
                  <Text style={[type.caption, { marginTop: 2 }]}>
                    {p.distanceKm} away · {p.stockText}
                  </Text>
                  {p.pom ? (
                    <Text style={styles.rxHint}>Upload a prescription to buy — never added straight to cart.</Text>
                  ) : null}
                </View>
              </Pressable>
            ))}
          </View>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  topBar: { flexDirection: 'row', alignItems: 'center', height: 56 },
  backBtn: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
  },
  backGlyph: { fontFamily: FONT, fontSize: 30, lineHeight: 32, fontWeight: '600', color: C.ink, marginTop: -2 },
  topAction: { minHeight: 48, minWidth: 48, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', borderRadius: 999 },
  topActionText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink },
  searchField: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, marginTop: 16,
    backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 999, paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1, minHeight: 54 },
  clearBtn: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontFamily: FONT, fontSize: 26, lineHeight: 28, color: C.text2, fontWeight: '500' },
  sectionLabel: { fontFamily: FONT, fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -0.2, color: C.ink, marginBottom: 10 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 48, paddingHorizontal: 16,
    borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderDecor,
    justifyContent: 'center',
  },
  chipSelected: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontFamily: FONT, fontSize: 15, lineHeight: 20, fontWeight: '600', color: C.ink },
  chipTextSelected: { color: '#FFFFFF' },
  chipCheck: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },
  recentCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 22, paddingHorizontal: 14,
  },
  recentRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56 },
  rowDivider: { borderTopWidth: 1, borderTopColor: C.borderDecor },
  recentIcon: { width: 34, height: 34, borderRadius: 17, backgroundColor: C.canvas, alignItems: 'center', justifyContent: 'center' },
  rowAction: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, textDecorationLine: 'underline' },
  helperCard: { backgroundColor: C.canvas, borderWidth: 1, borderColor: '#E8E8E8', borderRadius: 20, padding: 16 },
  emptyBox: {
    marginTop: 24, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 20, alignItems: 'flex-start',
  },
  emptyIcon: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: C.canvas,
    borderWidth: 1, borderColor: C.borderDecor, alignItems: 'center', justifyContent: 'center',
  },
  productCard: {
    flexDirection: 'row', gap: 12, backgroundColor: C.paper, borderWidth: 1,
    borderColor: C.borderDecor, borderRadius: 22, padding: 12, minHeight: 104,
  },
  productPhoto: { width: 72, height: 72, borderRadius: 16 },
  price: { fontFamily: FONT, fontSize: 17, lineHeight: 24, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  rxBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.ink, borderRadius: 999,
    paddingLeft: 3, paddingRight: 8, minHeight: 26,
  },
  rxSquare: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  rxSquareText: { fontFamily: FONT, fontSize: 12, lineHeight: 15, fontWeight: '800', color: C.ink },
  rxBadgeText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },
  rxHint: { fontFamily: FONT, fontSize: 14, lineHeight: 19, fontWeight: '600', color: C.ink, marginTop: 6, textDecorationLine: 'underline' },
  otcBadge: {
    borderRadius: 999, borderWidth: 1, borderColor: C.borderDecor, backgroundColor: C.canvas,
    paddingHorizontal: 8, minHeight: 26, justifyContent: 'center',
  },
  otcText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: C.text2, letterSpacing: 0.4 },
};
