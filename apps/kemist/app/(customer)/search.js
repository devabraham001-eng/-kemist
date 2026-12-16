import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const PRODUCTS = [
  { id: 'panadol', brand: 'Panadol', generic: 'Paracetamol', ingredient: 'paracetamol', strengthPack: '500 mg · 24 tablets', price: 1200, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy' },
  { id: 'paracetamol-generic', brand: 'Emzor Paracetamol', generic: 'Paracetamol', ingredient: 'paracetamol', strengthPack: '500 mg · 24 tablets', price: 900, pharmacy: 'HealthPlus Pharmacy, Oregun', distanceKm: '2.1 km', pom: false, stockText: 'In stock at HealthPlus Pharmacy' },
  { id: 'amoxicillin', brand: 'Amoxicillin', generic: 'Amoxicillin', ingredient: 'amoxicillin amoxil antibiotic', strengthPack: '250 mg · 21 capsules', price: 3500, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: true, stockText: 'In stock — pharmacist review needed' },
  { id: 'ibuprofen', brand: 'Brufen', generic: 'Ibuprofen', ingredient: 'ibuprofen pain relief', strengthPack: '400 mg · 20 tablets', price: 1800, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy' },
  { id: 'cetirizine', brand: 'Allergex', generic: 'Cetirizine', ingredient: 'cetirizine allergy antihistamine', strengthPack: '10 mg · 10 tablets', price: 1500, pharmacy: 'MedPlus Pharmacy, Allen Avenue', distanceKm: '1.4 km', pom: false, stockText: 'In stock at MedPlus Pharmacy' },
  { id: 'vitamin-c', brand: 'Vitamin C', generic: 'Ascorbic acid', ingredient: 'vitamin c ascorbic acid', strengthPack: '1000 mg · 20 effervescent tablets', price: 2500, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy' },
  { id: 'artemether', brand: 'Artemether / Lumefantrine', generic: 'Artemether + Lumefantrine', ingredient: 'artemether lumefantrine antimalaria malaria artesunate', strengthPack: '20 mg / 120 mg · 24 tablets', price: 4200, pharmacy: 'Green Cross Pharmacy, Ikeja', distanceKm: '0.8 km', pom: false, stockText: 'In stock at Green Cross Pharmacy' },
];

const RECENT = ['Panadol', 'Amoxicillin', 'Paracetamol'];
const TRENDING = ['Antimalaria', 'Pain relief', 'Vitamin C', 'Cough and cold'];

// Generic-first search — brand, generic and ingredient all match (skill.md §7).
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
      `${p.brand} ${p.generic} ${p.ingredient} ${p.strengthPack}`.toLowerCase().includes(debounced),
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
      <HeaderRow onBack={() => router.back()} rightLabel="Cart" onRight={() => router.push({ pathname: '/cart', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Search medicine</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Search by brand, generic name or ingredient — for example “paracetamol” finds Panadol.
        </Text>

        <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Search</Text>
        <View style={styles.searchField}>
          <Text style={{ fontSize: 18 }}>🔍</Text>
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
              <Text style={[type.bodyStrong, { color: C.blue }]}>✕ Clear</Text>
            </Pressable>
          ) : null}
        </View>
        {debounced ? (
          <Text style={[type.caption, { marginTop: 8 }]} accessibilityRole="status">
            {results.length} result{results.length === 1 ? '' : 's'} for “{query.trim()}”
          </Text>
        ) : null}

        {!debounced ? (
          <View>
            <Text style={[type.title2, { marginTop: 24 }]}>Recent searches</Text>
            <View style={{ gap: 4, marginTop: 8 }}>
              {RECENT.map((term) => (
                <Pressable
                  key={term}
                  onPress={() => setQuery(term)}
                  accessibilityRole="button"
                  accessibilityLabel={`Search again for ${term}`}
                  style={({ pressed }) => [styles.recentRow, pressed && { opacity: 0.7 }]}
                >
                  <Text style={{ fontSize: 16 }}>◷</Text>
                  <Text style={[type.body, { flex: 1 }]}>{term}</Text>
                  <Text style={[type.bodyStrong, { color: C.blue }]}>Search ›</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[type.title2, { marginTop: 24 }]}>Trending</Text>
            <View style={styles.chipWrap}>
              {TRENDING.map((term) => (
                <Chip key={term} label={term} selected={false} onPress={() => setQuery(term)} />
              ))}
            </View>
          </View>
        ) : null}

        {debounced && results.length === 0 ? (
          <View style={styles.emptyBox} accessibilityRole="alert">
            <Text style={{ fontSize: 28 }}>🔍</Text>
            <Text style={[type.title2, { marginTop: 12 }]}>No medicine found for “{query.trim()}”</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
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
                accessibilityLabel={`${p.brand}, ${p.generic}, ${p.strengthPack}, ${p.price.toLocaleString('en-NG')} naira at ${p.pharmacy}, ${p.distanceKm} away${p.pom ? '. Prescription required' : ''}`}
                style={({ pressed }) => [styles.productCard, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.productIcon}>
                  <Text style={{ fontSize: 26 }}>💊</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>{p.brand}</Text>
                  <Text style={type.caption}>Generic: {p.generic}</Text>
                  <Text style={type.caption}>{p.strengthPack}</Text>
                  {p.pom ? (
                    <View style={styles.rxBadge}>
                      <Text style={[type.caption, { fontWeight: '700', color: C.amber }]}>Rx · Prescription needed</Text>
                    </View>
                  ) : null}
                  <Text style={[styles.price, { marginTop: 4 }]}>₦{p.price.toLocaleString('en-NG')}</Text>
                  <Text style={type.caption}>{p.pharmacy} · {p.distanceKm}</Text>
                  <Text style={type.caption}>✓ {p.stockText}</Text>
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
  searchField: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56,
    backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 999, paddingHorizontal: 16,
  },
  searchInput: { flex: 1, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1, minHeight: 56 },
  clearBtn: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  recentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52,
    paddingHorizontal: 4, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  emptyBox: {
    marginTop: 24, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 20,
  },
  productCard: {
    flexDirection: 'row', gap: 12, backgroundColor: C.paper, borderWidth: 1,
    borderColor: C.borderDecor, borderRadius: 24, padding: 16, minHeight: 88,
  },
  productIcon: {
    width: 64, height: 64, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  rxBadge: {
    alignSelf: 'flex-start', marginTop: 6, backgroundColor: C.amberTint,
    borderRadius: 999, paddingHorizontal: 10, minHeight: 28, justifyContent: 'center',
  },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
};
