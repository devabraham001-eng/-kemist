import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const PHOTOS = {
  'green-cross': require('../../assets/images/medicine-bottle.jpg'),
  medplus: require('../../assets/images/pharmacy-interior.jpg'),
  healthplus: require('../../assets/images/medicines.jpg'),
};

const THUMBS = {
  panadol: require('../../assets/images/medicines.jpg'),
  amoxicillin: require('../../assets/images/medicines.jpg'),
  ibuprofen: require('../../assets/images/pills.jpg'),
  'vitamin-c': require('../../assets/images/pills.jpg'),
  cetirizine: require('../../assets/images/medicines.jpg'),
  artemether: require('../../assets/images/medicines.jpg'),
  'paracetamol-generic': require('../../assets/images/pills.jpg'),
};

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

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function Mark({ name, size = 18, color = C.ink, weight = 1.8 }) {
  const s = size;
  const center = { alignItems: 'center', justifyContent: 'center' };
  const box = { width: s, height: s, ...center };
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
  if (name === 'clock') {
    return (
      <View style={[box, { width: s * 0.86, height: s * 0.86, borderRadius: s, borderWidth: weight, borderColor: color }]}>
        <View style={{ position: 'absolute', top: s * 0.2, width: weight, height: s * 0.22, backgroundColor: color, borderRadius: 2 }} />
        <View style={{ position: 'absolute', right: s * 0.2, top: s * 0.4, width: s * 0.2, height: weight, backgroundColor: color, borderRadius: 2 }} />
      </View>
    );
  }
  if (name === 'route') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.9, height: s * 0.62, borderWidth: weight, borderColor: color, borderRadius: 4, ...center }}>
          <View style={{ width: s * 0.46, height: weight, backgroundColor: color, transform: [{ rotate: '-30deg' }] }} />
          <View style={{ position: 'absolute', top: s * 0.08, right: s * 0.1, width: s * 0.15, height: s * 0.15, borderRadius: s, backgroundColor: color }} />
        </View>
      </View>
    );
  }
  return <View style={box} />;
}

// Pharmacy detail — photo hero with floating back button, overlapping white sheet,
// licence + named pharmacist, opening hours, and a catalogue preview.
export default function Pharmacy() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const key = PHARMACIES[params.pharmacyId] ? params.pharmacyId : 'green-cross';
  const pharmacy = PHARMACIES[key];
  const photo = PHOTOS[key];

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <PrimaryButton label="Upload prescription to this pharmacy" onPress={() => router.push({ pathname: '/upload-prescription', params: { role } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <View style={styles.hero}>
          <Image source={photo} style={styles.heroImage} resizeMode="cover" accessibilityLabel={`${pharmacy.name} pharmacy`} />
          <View style={styles.heroScrim} />
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.8 }]}
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
          <View style={styles.heroCaption}>
            <Text style={styles.heroCaptionText}>Licensed pharmacy · {pharmacy.area}</Text>
          </View>
        </View>

        <View style={styles.sheet}>
          <Text style={type.title1} accessibilityRole="header">{pharmacy.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 10 }}>
            <View style={{ marginTop: 3 }}><Mark name="pin" size={18} color={C.ink} /></View>
            <Text style={[type.body, { flex: 1, color: C.text2 }]}>{pharmacy.address}</Text>
          </View>

          <View style={styles.metaRow}>
            <View style={styles.metaPill}>
              <Mark name="route" size={16} color={C.ink} />
              <Text style={styles.metaText}>{pharmacy.distanceKm} away</Text>
            </View>
            <View style={styles.metaPill}>
              <Mark name="clock" size={16} color={C.ink} />
              <Text style={styles.metaText}>{pharmacy.eta}</Text>
            </View>
          </View>

          <View style={styles.verifyRow}>
            <View style={styles.verifiedPill}>
              <Text style={styles.verifiedCheck}>✓</Text>
              <Text style={styles.verifiedText}>PCN verified</Text>
            </View>
            {pharmacy.open ? (
              <View style={[styles.statusPill, styles.statusOpen]}>
                <View style={[styles.statusDot, { backgroundColor: '#FFFFFF' }]} />
                <Text style={[styles.statusText, { color: '#FFFFFF' }]}>Open now</Text>
              </View>
            ) : (
              <View style={[styles.statusPill, styles.statusClosed]}>
                <View style={[styles.statusDot, { borderWidth: 1.5, borderColor: C.text2 }]} />
                <Text style={[styles.statusText, { color: C.text2 }]}>Closed</Text>
              </View>
            )}
          </View>
          <Text style={[type.caption, { marginTop: 8 }]}>{pharmacy.hoursText}</Text>

          <View style={styles.card}>
            <Text style={type.title2}>Licence & pharmacist</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 10 }}>
              <Text style={styles.checkBold}>✓</Text>
              <Text style={[type.bodyStrong, { flex: 1 }]}>{pharmacy.pcn}</Text>
            </View>
            <Text style={[type.caption, { marginTop: 2 }]}>{pharmacy.verifiedDate} · PCN premises licence</Text>
            <View style={styles.divider} />
            <Text style={type.caption}>Superintendent pharmacist</Text>
            <Text style={[type.bodyStrong, { marginTop: 2 }]}>{pharmacy.pharmacist}</Text>
            <Text style={[type.caption, { marginTop: 2 }]}>{pharmacy.pharmacistPcn} · Licensed pharmacist</Text>
            <Text style={[type.caption, { marginTop: 8 }]}>
              Only medicines with a NAFDAC registration number are listed here (demo data).
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={type.title2}>Opening hours</Text>
            {pharmacy.hoursLines.map((line) => (
              <Text key={line} style={[type.body, { marginTop: 8, fontVariant: ['tabular-nums'] }]}>{line}</Text>
            ))}
            <Text style={[type.caption, { marginTop: 8 }]}>
              {pharmacy.open
                ? 'Orders placed while open are usually packed within the hour (demo).'
                : 'You can still browse and upload a prescription — the pharmacist will review it when the pharmacy opens.'}
            </Text>
          </View>

          <View style={styles.sectionHead}>
            <Text style={type.title2} accessibilityRole="header">Medicines here</Text>
            <Text style={[type.caption, { marginTop: 2 }]}>Catalogue preview — tap a medicine to see its details.</Text>
          </View>
          <View style={{ gap: 12 }}>
            {pharmacy.catalogue.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push({ pathname: '/product', params: { role, productId: item.id } })}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.detail}, ${item.price.toLocaleString('en-NG')} naira${item.pom ? ', prescription required' : ''}`}
                style={({ pressed }) => [styles.catalogueRow, pressed && { opacity: 0.88 }]}
              >
                <Image source={THUMBS[item.id] || THUMBS.panadol} style={styles.productPhoto} resizeMode="cover" accessibilityLabel={`${item.name} medicine photo`} />
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>{item.name}</Text>
                  <Text style={[type.caption, { marginTop: 2 }]}>{item.detail}</Text>
                  {item.pom ? (
                    <View style={styles.rxBadge}>
                      <View style={styles.rxSquare}><Text style={styles.rxSquareText}>Rx</Text></View>
                      <Text style={styles.rxBadgeText}>Rx needed</Text>
                    </View>
                  ) : null}
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.price}>{money(item.price)}</Text>
                  <Text style={styles.viewLink}>View ›</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <View style={{ marginTop: 16 }}>
            <SecondaryButton label="Search all medicines" onPress={() => router.push({ pathname: '/search', params: { role } })} />
          </View>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  hero: { marginHorizontal: -20, marginTop: -8, height: 228, backgroundColor: C.ink, overflow: 'hidden' },
  heroImage: { width: '100%', height: '100%' },
  heroScrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,20,20,0.28)' },
  backBtn: {
    position: 'absolute', top: 16, left: 20, width: 48, height: 48, borderRadius: 24,
    backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center',
  },
  backGlyph: { fontFamily: FONT, fontSize: 30, lineHeight: 32, fontWeight: '600', color: C.ink, marginTop: -2 },
  heroCaption: {
    position: 'absolute', left: 20, bottom: 44, backgroundColor: 'rgba(20,20,20,0.72)',
    borderRadius: 999, paddingHorizontal: 12, minHeight: 32, justifyContent: 'center',
  },
  heroCaptionText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#FFFFFF' },
  sheet: {
    marginHorizontal: -20, marginTop: -28, paddingHorizontal: 20, paddingTop: 24, paddingBottom: 8,
    backgroundColor: C.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28,
  },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  metaPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 36, paddingHorizontal: 12,
    borderRadius: 999, backgroundColor: C.canvas, borderWidth: 1, borderColor: '#E8E8E8',
  },
  metaText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, fontVariant: ['tabular-nums'] },
  verifyRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10, alignItems: 'center' },
  verifiedPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34, paddingHorizontal: 12,
    borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.ink,
  },
  verifiedCheck: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '800', color: C.ink },
  verifiedText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: C.ink },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, paddingHorizontal: 12, minHeight: 34 },
  statusOpen: { backgroundColor: C.ink },
  statusClosed: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700' },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  checkBold: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '800', color: C.ink },
  divider: { height: 1, backgroundColor: C.borderDecor, marginVertical: 12 },
  sectionHead: { marginTop: 24, marginBottom: 12 },
  catalogueRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, borderRadius: 22, padding: 12, minHeight: 84,
  },
  productPhoto: { width: 64, height: 64, borderRadius: 16 },
  price: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },
  viewLink: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, marginTop: 4, textDecorationLine: 'underline' },
  rxBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 6,
    backgroundColor: C.ink, borderRadius: 999, paddingLeft: 3, paddingRight: 8, minHeight: 26,
  },
  rxSquare: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  rxSquareText: { fontFamily: FONT, fontSize: 12, lineHeight: 15, fontWeight: '800', color: C.ink },
  rxBadgeText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },
};
