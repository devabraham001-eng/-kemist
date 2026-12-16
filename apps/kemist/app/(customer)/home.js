import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const PHARMACIES = [
  {
    id: 'green-cross',
    name: 'Green Cross Pharmacy',
    area: 'Ikeja, Lagos',
    distanceKm: '0.8 km',
    eta: '20–30 min',
    open: true,
    hoursText: 'Open until 10:00 pm today',
    pcn: 'PCN № PCN-LAG-001234',
    pharmacist: 'Pharmacist Funmi Okafor',
  },
  {
    id: 'medplus',
    name: 'MedPlus Pharmacy',
    area: 'Allen Avenue, Ikeja',
    distanceKm: '1.4 km',
    eta: '30–45 min',
    open: false,
    hoursText: 'Closed now · Opens 8:00 am tomorrow',
    pcn: 'PCN № PCN-LAG-009876',
    pharmacist: 'Pharmacist Tunde Bello',
  },
  {
    id: 'healthplus',
    name: 'HealthPlus Pharmacy',
    area: 'Oregun, Ikeja',
    distanceKm: '2.1 km',
    eta: '35–50 min',
    open: true,
    hoursText: 'Open until 9:00 pm today',
    pcn: 'PCN № PCN-LAG-005432',
    pharmacist: 'Pharmacist Ngozi Eze',
  },
];

const REORDER_ITEMS = [
  { id: 'panadol', name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', price: 1200 },
  { id: 'vitamin-c', name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', price: 2500 },
];

// Customer home — greeting + area chip, search, upload hero, nearby licensed pharmacies, reorder.
export default function Home() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Upload prescription" onPress={() => router.push({ pathname: '/upload-prescription', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow rightLabel="Orders" onRight={() => router.push({ pathname: '/orders', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Good morning, Adaeze</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          What medicine do you need today?
        </Text>

        <Pressable
          onPress={() => router.push({ pathname: '/checkout', params: { role } })}
          accessibilityRole="button"
          accessibilityLabel="Delivery area Ikeja, Lagos. Change delivery area"
          style={({ pressed }) => [styles.areaChip, pressed && { opacity: 0.75 }]}
        >
          <Text style={{ fontSize: 16 }}>📍</Text>
          <Text style={styles.areaChipText}>Deliver to Ikeja, Lagos</Text>
          <Text style={[styles.areaChipText, { color: C.blue, fontWeight: '600' }]}>Change</Text>
        </Pressable>

        <Pressable
          onPress={() => router.push({ pathname: '/search', params: { role } })}
          accessibilityRole="search"
          accessibilityLabel="Search medicine or pharmacy"
          style={({ pressed }) => [styles.searchBar, pressed && { opacity: 0.8 }]}
        >
          <Text style={{ fontSize: 18 }}>🔍</Text>
          <Text style={[type.body, { color: C.text3, flex: 1 }]}>Search medicine, pharmacy…</Text>
        </Pressable>

        <View style={styles.heroCard}>
          <Text style={{ fontSize: 32 }}>📸</Text>
          <Text style={[type.title2, { marginTop: 12 }]}>Have a prescription?</Text>
          <Text style={[type.body, { marginTop: 6 }]}>
            Upload it and a licensed pharmacist at your chosen pharmacy will review it before anything is packed.
          </Text>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Your prescription photo is shared only with the pharmacy treating your order — never with the rider.
          </Text>
        </View>

        <View style={styles.sectionHead}>
          <Text style={type.title2}>Nearby licensed pharmacies</Text>
        </View>
        <View style={{ gap: 12 }}>
          {PHARMACIES.map((p) => (
            <Pressable
              key={p.id}
              onPress={() => router.push({ pathname: '/pharmacy', params: { role, pharmacyId: p.id, name: p.name } })}
              accessibilityRole="button"
              accessibilityLabel={`${p.name}, ${p.area}, ${p.distanceKm} away, delivery ${p.eta}. ${p.hoursText}. ${p.pcn}, licence verified.`}
              style={({ pressed }) => [styles.pharmacyCard, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.pharmacyIcon}>
                <Text style={{ fontSize: 24 }}>🏪</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{p.name}</Text>
                <Text style={[type.caption, { marginTop: 2 }]}>
                  ✓ Licensed · {p.pcn} · {p.pharmacist}
                </Text>
                <Text style={[type.caption, { marginTop: 2 }]}>
                  {p.area} · {p.distanceKm} · Delivery {p.eta}
                </Text>
                <View style={[styles.statusPill, p.open ? styles.statusOpen : styles.statusClosed]}>
                  <Text style={[type.caption, { fontWeight: '600', color: p.open ? C.success : C.danger }]}>
                    {p.open ? '✓ Open' : '✕ Closed'} · {p.hoursText}
                  </Text>
                </View>
              </View>
            </Pressable>
          ))}
        </View>

        <Text style={[type.title2, { marginTop: 24 }]}>Buy again</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          From your last order at Green Cross Pharmacy, Ikeja.
        </Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          {REORDER_ITEMS.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push({ pathname: '/product', params: { role, productId: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${item.detail}, ${item.price.toLocaleString('en-NG')} naira. View product`}
              style={({ pressed }) => [styles.reorderRow, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.reorderIcon}>
                <Text style={{ fontSize: 22 }}>💊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{item.name}</Text>
                <Text style={type.caption}>{item.detail}</Text>
                <Text style={[styles.price, { marginTop: 2 }]}>₦{item.price.toLocaleString('en-NG')}</Text>
              </View>
              <Text style={[type.bodyStrong, { color: C.blue }]}>Buy again ›</Text>
            </Pressable>
          ))}
        </View>

        <Text style={[type.caption, { marginTop: 20, textAlign: 'center' }]}>
          Emergency? Call 112 — Kemist cannot help in an emergency.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  areaChip: {
    flexDirection: 'row', alignItems: 'center', gap: 8, alignSelf: 'flex-start',
    minHeight: 48, marginTop: 16, paddingHorizontal: 14, borderRadius: 999,
    backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
  },
  areaChipText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, marginTop: 12,
    paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl,
  },
  heroCard: {
    marginTop: 20, backgroundColor: C.blueTint, borderWidth: 1, borderColor: '#CFE0FF',
    borderRadius: 24, padding: 20,
  },
  sectionHead: { marginTop: 24, marginBottom: 12 },
  pharmacyCard: {
    flexDirection: 'row', gap: 12, backgroundColor: C.paper, borderWidth: 1,
    borderColor: C.borderDecor, borderRadius: 24, padding: 16, minHeight: 88,
  },
  pharmacyIcon: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  statusPill: { alignSelf: 'flex-start', marginTop: 8, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  statusOpen: { backgroundColor: C.successTint },
  statusClosed: { backgroundColor: C.dangerTint },
  reorderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16, minHeight: 72,
  },
  reorderIcon: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
};
