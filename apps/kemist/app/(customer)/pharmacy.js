import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const PHARMACIES = {
  'green-cross': {
    name: 'Green Cross Pharmacy',
    area: 'Ikeja, Lagos',
    address: '14 Allen Avenue, Ikeja, Lagos',
    distanceKm: '0.8 km',
    eta: '20–30 min',
    open: true,
    hoursText: 'Open today until 10:00 pm',
    hoursLines: ['Monday – Saturday: 8:00 am – 10:00 pm', 'Sunday: 10:00 am – 6:00 pm'],
    pcn: 'PCN № PCN-LAG-001234',
    verifiedDate: 'Licence verified 12 Mar 2026',
    pharmacist: 'Pharmacist Funmi Okafor',
    pharmacistPcn: 'PCN № PCN-LAG-04521',
    catalogue: [
      { id: 'panadol', name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', price: 1200, pom: false },
      { id: 'amoxicillin', name: 'Amoxicillin', detail: 'Amoxicillin 250 mg · 21 capsules', price: 3500, pom: true },
      { id: 'ibuprofen', name: 'Brufen', detail: 'Ibuprofen 400 mg · 20 tablets', price: 1800, pom: false },
      { id: 'vitamin-c', name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', price: 2500, pom: false },
    ],
  },
  medplus: {
    name: 'MedPlus Pharmacy',
    area: 'Allen Avenue, Ikeja',
    address: '22 Allen Avenue, Ikeja, Lagos',
    distanceKm: '1.4 km',
    eta: '30–45 min',
    open: false,
    hoursText: 'Closed now · Opens 8:00 am tomorrow',
    hoursLines: ['Monday – Saturday: 8:00 am – 9:00 pm', 'Sunday: Closed'],
    pcn: 'PCN № PCN-LAG-009876',
    verifiedDate: 'Licence verified 28 Feb 2026',
    pharmacist: 'Pharmacist Tunde Bello',
    pharmacistPcn: 'PCN № PCN-LAG-07890',
    catalogue: [
      { id: 'cetirizine', name: 'Allergex', detail: 'Cetirizine 10 mg · 10 tablets', price: 1500, pom: false },
      { id: 'panadol', name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', price: 1250, pom: false },
      { id: 'artemether', name: 'Artemether / Lumefantrine', detail: '20 mg / 120 mg · 24 tablets', price: 4200, pom: false },
    ],
  },
  healthplus: {
    name: 'HealthPlus Pharmacy',
    area: 'Oregun, Ikeja',
    address: '5 Oregun Road, Ikeja, Lagos',
    distanceKm: '2.1 km',
    eta: '35–50 min',
    open: true,
    hoursText: 'Open today until 9:00 pm',
    hoursLines: ['Monday – Saturday: 8:00 am – 9:00 pm', 'Sunday: 12:00 pm – 6:00 pm'],
    pcn: 'PCN № PCN-LAG-005432',
    verifiedDate: 'Licence verified 5 Mar 2026',
    pharmacist: 'Pharmacist Ngozi Eze',
    pharmacistPcn: 'PCN № PCN-LAG-03147',
    catalogue: [
      { id: 'paracetamol-generic', name: 'Emzor Paracetamol', detail: 'Paracetamol 500 mg · 24 tablets', price: 900, pom: false },
      { id: 'vitamin-c', name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', price: 2600, pom: false },
      { id: 'amoxicillin', name: 'Amoxicillin', detail: 'Amoxicillin 250 mg · 21 capsules', price: 3600, pom: true },
    ],
  },
};

// Pharmacy detail — PCN licence line, verified date, hours, open/closed, catalogue preview.
export default function Pharmacy() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const pharmacy = PHARMACIES[params.pharmacyId] || PHARMACIES['green-cross'];

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <PrimaryButton label="Upload prescription to this pharmacy" onPress={() => router.push({ pathname: '/upload-prescription', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={styles.hero}>
          <View style={styles.pharmacyIcon}>
            <Text style={{ fontSize: 36 }}>🏪</Text>
          </View>
          <Text style={[type.title1, { marginTop: 16 }]} accessibilityRole="header">{pharmacy.name}</Text>
          <Text style={[type.body, { color: C.text2, marginTop: 6 }]}>
            📍 {pharmacy.address}
          </Text>
          <Text style={[type.caption, { marginTop: 6 }]}>
            {pharmacy.distanceKm} away · Delivery {pharmacy.eta} to {pharmacy.area}
          </Text>
          <View style={[styles.statusPill, pharmacy.open ? styles.statusOpen : styles.statusClosed]}>
            <Text style={[type.body, { fontWeight: '600', color: pharmacy.open ? C.success : C.danger }]}>
              {pharmacy.open ? '✓ Open' : '✕ Closed'} — {pharmacy.hoursText}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Licence & pharmacist</Text>
          <Text style={[type.body, { marginTop: 10 }]}>✓ {pharmacy.pcn}</Text>
          <Text style={type.caption}>{pharmacy.verifiedDate} · PCN premises licence</Text>
          <Text style={[type.body, { marginTop: 12 }]}>
            Superintendent pharmacist: <Text style={{ fontWeight: '600' }}>{pharmacy.pharmacist}</Text>
          </Text>
          <Text style={type.caption}>{pharmacy.pharmacistPcn} · Licensed pharmacist</Text>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Only medicines with a NAFDAC registration number are listed here (demo data).
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Opening hours</Text>
          {pharmacy.hoursLines.map((line) => (
            <Text key={line} style={[type.body, { marginTop: 8 }]}>{line}</Text>
          ))}
          <Text style={[type.caption, { marginTop: 8 }]}>
            {pharmacy.open
              ? 'Orders placed while open are usually packed within the hour (demo).'
              : 'You can still browse and upload a prescription — the pharmacist will review it when the pharmacy opens.'}
          </Text>
        </View>

        <View style={styles.sectionHead}>
          <Text style={type.title2}>Medicines here</Text>
          <Text style={type.caption}>Catalogue preview — tap a medicine to see its details.</Text>
        </View>
        <View style={{ gap: 12 }}>
          {pharmacy.catalogue.map((item) => (
            <Pressable
              key={item.id}
              onPress={() => router.push({ pathname: '/product', params: { role, productId: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${item.name}, ${item.detail}, ${item.price.toLocaleString('en-NG')} naira${item.pom ? ', prescription required' : ''}`}
              style={({ pressed }) => [styles.catalogueRow, pressed && { opacity: 0.85 }]}
            >
              <View style={styles.productIcon}>
                <Text style={{ fontSize: 24 }}>💊</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>{item.name}</Text>
                <Text style={type.caption}>{item.detail}</Text>
                {item.pom ? (
                  <View style={styles.rxBadge}>
                    <Text style={[type.caption, { fontWeight: '700', color: C.amber }]}>Rx · Prescription needed</Text>
                  </View>
                ) : null}
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.price}>₦{item.price.toLocaleString('en-NG')}</Text>
                <Text style={[type.bodyStrong, { color: C.blue, marginTop: 4 }]}>View ›</Text>
              </View>
            </Pressable>
          ))}
        </View>

        <View style={{ marginTop: 16 }}>
          <SecondaryButton label="Search all medicines" onPress={() => router.push({ pathname: '/search', params: { role } })} />
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  hero: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 20, alignItems: 'flex-start',
  },
  pharmacyIcon: {
    width: 72, height: 72, borderRadius: 20, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  statusPill: { marginTop: 14, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  statusOpen: { backgroundColor: C.successTint },
  statusClosed: { backgroundColor: C.dangerTint },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  sectionHead: { marginTop: 24, marginBottom: 12 },
  catalogueRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16, minHeight: 72,
  },
  productIcon: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: C.canvas,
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
