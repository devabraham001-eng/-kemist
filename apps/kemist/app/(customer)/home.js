import React from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const IMG = {
  avatar: require('../../assets/images/customer.jpg'),
  hero: require('../../assets/images/prescription.jpg'),
  greenCross: require('../../assets/images/medicine-bottle.jpg'),
  medplus: require('../../assets/images/pharmacy-interior.jpg'),
  healthplus: require('../../assets/images/medicines.jpg'),
  panadol: require('../../assets/images/medicines.jpg'),
  vitaminC: require('../../assets/images/pills.jpg'),
};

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
    photo: IMG.greenCross,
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
    photo: IMG.medplus,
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
    photo: IMG.healthplus,
  },
];

const REORDER_ITEMS = [
  { id: 'panadol', name: 'Panadol', detail: 'Paracetamol 500 mg · 24 tablets', price: 1200, photo: IMG.panadol },
  { id: 'vitamin-c', name: 'Vitamin C', detail: 'Vitamin C 1000 mg · 20 effervescent tablets', price: 2500, photo: IMG.vitaminC },
];

const ACTIONS = [
  { id: 'search', label: 'Search', route: '/search' },
  { id: 'rx', label: 'Upload Rx', route: '/upload-prescription' },
  { id: 'orders', label: 'Orders', route: '/orders' },
  { id: 'help', label: 'Help', route: '/help' },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function Mark({ name, size = 22, color = C.ink, weight = 1.8 }) {
  const s = size;
  const center = { alignItems: 'center', justifyContent: 'center' };
  const box = { width: s, height: s, ...center };
  const ring = { width: s * 0.66, height: s * 0.66, borderRadius: s, borderWidth: weight, borderColor: color };
  if (name === 'search') {
    return (
      <View style={box}>
        <View style={[ring, { marginRight: s * 0.14, marginBottom: s * 0.14 }]} />
        <View style={{ position: 'absolute', right: s * 0.06, bottom: s * 0.14, width: s * 0.32, height: weight, borderRadius: 2, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
      </View>
    );
  }
  if (name === 'pin') {
    return (
      <View style={box}>
        <View style={[ring, { width: s * 0.56, height: s * 0.56, ...center }]}>
          <View style={{ width: s * 0.18, height: s * 0.18, borderRadius: s, backgroundColor: color }} />
        </View>
        <View style={{ width: weight, height: s * 0.16, backgroundColor: color, marginTop: -1 }} />
        <View style={{ width: s * 0.26, height: weight, backgroundColor: color }} />
      </View>
    );
  }
  if (name === 'bell') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.54, height: s * 0.46, borderWidth: weight, borderColor: color, borderTopLeftRadius: s * 0.28, borderTopRightRadius: s * 0.28, borderBottomLeftRadius: 2, borderBottomRightRadius: 2, marginTop: s * 0.1 }} />
        <View style={{ width: s * 0.72, height: weight, backgroundColor: color, marginTop: 1, borderRadius: 2 }} />
        <View style={{ width: s * 0.18, height: s * 0.1, borderBottomLeftRadius: s, borderBottomRightRadius: s, backgroundColor: color, marginTop: 1 }} />
      </View>
    );
  }
  if (name === 'doc') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.62, height: s * 0.8, borderWidth: weight, borderColor: color, borderRadius: 3, paddingHorizontal: s * 0.12, justifyContent: 'center', gap: s * 0.09 }}>
          <View style={{ height: weight, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ height: weight, backgroundColor: color, borderRadius: 2 }} />
          <View style={{ height: weight, backgroundColor: color, borderRadius: 2, width: '60%' }} />
        </View>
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
  if (name === 'help') {
    return (
      <View style={[box, { width: s * 0.86, height: s * 0.86, borderRadius: s, borderWidth: weight, borderColor: color }]}>
        <Text style={{ fontFamily: FONT, fontSize: s * 0.5, lineHeight: s * 0.58, fontWeight: '700', color }}>?</Text>
      </View>
    );
  }
  return <View style={box} />;
}

// Customer home — ink greeting header, overlapping white sheet, quick actions,
// prescription hero, nearby licensed pharmacies and buy-again rows.
export default function Home() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';

  function go(pathname) {
    router.push({ pathname, params: { role } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Upload prescription" onPress={() => go('/upload-prescription')} />
          <EmergencyFooter />
        </View>
      }
    >
      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <View style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Text style={styles.eyebrow}>Good morning</Text>
              <Text style={styles.name} accessibilityRole="header">Adaeze</Text>
              <Text style={styles.headerSub}>What medicine do you need today?</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Pressable
                onPress={() => go('/orders')}
                accessibilityRole="button"
                accessibilityLabel="Notifications, 1 new update on your order"
                style={({ pressed }) => [styles.bellBtn, pressed && { opacity: 0.7 }]}
              >
                <Mark name="bell" size={22} color="#FFFFFF" />
                <View style={styles.bellDot} />
              </Pressable>
              <View style={styles.avatarRing} accessible accessibilityLabel="Adaeze Obi, signed in">
                <Image source={IMG.avatar} style={styles.avatar} resizeMode="cover" />
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => go('/orders')}
            accessibilityRole="link"
            accessibilityLabel="Orders and prescriptions"
            style={({ pressed }) => [styles.ordersLink, pressed && { opacity: 0.7 }]}
          >
            <Mark name="bag" size={18} color="#FFFFFF" />
            <Text style={styles.ordersLinkText}>Orders and prescriptions</Text>
            <Text style={styles.ordersLinkArrow}>›</Text>
          </Pressable>
        </View>

        <View style={styles.sheet}>
          <View style={styles.quickRow} accessibilityLabel="Quick actions">
            {ACTIONS.map((a) => (
              <Pressable
                key={a.id}
                onPress={() => go(a.route)}
                accessibilityRole="button"
                accessibilityLabel={a.label === 'Upload Rx' ? 'Upload prescription' : a.label}
                style={({ pressed }) => [styles.quickTile, pressed && { backgroundColor: '#E8E8E8' }]}
              >
                <View style={styles.quickIcon}>
                  <Mark
                    name={a.id === 'search' ? 'search' : a.id === 'rx' ? 'doc' : a.id === 'orders' ? 'bag' : 'help'}
                    size={20}
                    color={C.ink}
                  />
                </View>
                <Text style={styles.quickLabel}>{a.label}</Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={() => router.push({ pathname: '/checkout', params: { role } })}
            accessibilityRole="button"
            accessibilityLabel="Deliver to Ikeja, Lagos. Change delivery area"
            style={({ pressed }) => [styles.locationRow, pressed && { opacity: 0.8 }]}
          >
            <View style={styles.locationIcon}>
              <Mark name="pin" size={18} color={C.ink} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.locationLabel}>Deliver to</Text>
              <Text style={styles.locationValue}>Ikeja, Lagos</Text>
            </View>
            <Text style={styles.locationChange}>Change</Text>
            <Text style={styles.chevron}>›</Text>
          </Pressable>

          <Pressable
            onPress={() => go('/search')}
            accessibilityRole="search"
            accessibilityLabel="Search medicine or pharmacy"
            style={({ pressed }) => [styles.searchBar, pressed && { backgroundColor: '#EDEDED' }]}
          >
            <Mark name="search" size={20} color={C.text2} />
            <Text style={styles.searchText}>Search medicine, pharmacy…</Text>
          </Pressable>

          <View style={styles.heroCard}>
            <Image source={IMG.hero} style={styles.heroImage} resizeMode="cover" accessibilityLabel="Prescription paperwork on a table" />
            <View style={styles.heroScrim} />
            <View style={styles.heroContent}>
              <Text style={styles.heroEyebrow}>Prescription</Text>
              <Text style={styles.heroTitle}>Have a prescription?</Text>
              <Text style={styles.heroCaption}>
                Upload it once. A licensed pharmacist at your chosen pharmacy reviews it before anything is packed.
              </Text>
              <Pressable
                onPress={() => go('/upload-prescription')}
                accessibilityRole="button"
                accessibilityLabel="Upload prescription"
                style={({ pressed }) => [styles.heroBtn, pressed && { opacity: 0.85 }]}
              >
                <Text style={styles.heroBtnText}>Upload now</Text>
                <Text style={styles.heroBtnArrow}>›</Text>
              </Pressable>
            </View>
          </View>
          <Text style={styles.privacy}>
            Your prescription photo is shared only with the pharmacy treating your order — never with the rider.
          </Text>

          <View style={styles.sectionHead}>
            <Text style={type.title2} accessibilityRole="header">Nearby licensed pharmacies</Text>
            <Pressable
              onPress={() => go('/search')}
              accessibilityRole="link"
              accessibilityLabel="See all medicines"
              style={({ pressed }) => [styles.seeAll, pressed && { opacity: 0.6 }]}
            >
              <Text style={styles.seeAllText}>See all</Text>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          </View>

          <View style={{ gap: 12 }}>
            {PHARMACIES.map((p) => (
              <Pressable
                key={p.id}
                onPress={() => router.push({ pathname: '/pharmacy', params: { role, pharmacyId: p.id, name: p.name } })}
                accessibilityRole="button"
                accessibilityLabel={`${p.name}, ${p.area}, ${p.distanceKm} away, delivery ${p.eta}. ${p.open ? 'Open' : 'Closed'}, ${p.hoursText}. ${p.pcn}, licence verified.`}
                style={({ pressed }) => [styles.pharmacyCard, pressed && { opacity: 0.88 }]}
              >
                <Image source={p.photo} style={styles.pharmacyPhoto} resizeMode="cover" accessibilityLabel={`${p.name} pharmacy`} />
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                    <Text style={[type.bodyStrong, { flex: 1 }]} numberOfLines={1}>{p.name}</Text>
                    <View style={[styles.statusPill, p.open ? styles.statusOpen : styles.statusClosed]}>
                      <View style={[styles.statusDot, { backgroundColor: p.open ? '#FFFFFF' : C.text3, borderWidth: p.open ? 0 : 1.5, borderColor: C.text3 }]} />
                      <Text style={[styles.statusText, { color: p.open ? '#FFFFFF' : C.text2 }]}>{p.open ? 'Open' : 'Closed'}</Text>
                    </View>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
                    <Text style={styles.verifiedGlyph}>✓</Text>
                    <Text style={[type.caption, { flex: 1 }]} numberOfLines={1}>Licensed · {p.pcn.replace('PCN № ', '')} · {p.pharmacist}</Text>
                  </View>
                  <Text style={[type.caption, { marginTop: 2 }]} numberOfLines={1}>
                    {p.area} · {p.distanceKm} · {p.eta}
                  </Text>
                  <Text style={[type.caption, { color: C.text3, marginTop: 2 }]} numberOfLines={1}>{p.hoursText}</Text>
                </View>
              </Pressable>
            ))}
          </View>

          <View style={[styles.sectionHead, { marginTop: 28 }]}>
            <Text style={type.title2} accessibilityRole="header">Buy again</Text>
          </View>
          <Text style={[type.caption, { marginBottom: 12 }]}>From your last order at Green Cross Pharmacy, Ikeja.</Text>
          <View style={{ gap: 12 }}>
            {REORDER_ITEMS.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => router.push({ pathname: '/product', params: { role, productId: item.id } })}
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.detail}, ${item.price.toLocaleString('en-NG')} naira. View product`}
                style={({ pressed }) => [styles.reorderRow, pressed && { opacity: 0.88 }]}
              >
                <Image source={item.photo} style={styles.reorderPhoto} resizeMode="cover" accessibilityLabel={`${item.name} medicine pack`} />
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>{item.name}</Text>
                  <Text style={type.caption} numberOfLines={1}>{item.detail}</Text>
                  <Text style={styles.price}>{money(item.price)}</Text>
                </View>
                <View style={styles.arrowCircle}>
                  <Text style={styles.arrowCircleText}>›</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  header: {
    marginHorizontal: -20,
    marginTop: -8,
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 44,
    backgroundColor: C.ink,
  },
  eyebrow: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '500', color: 'rgba(255,255,255,0.72)' },
  name: { fontFamily: FONT, fontSize: 34, lineHeight: 40, fontWeight: '700', letterSpacing: -0.8, color: '#FFFFFF' },
  headerSub: { fontFamily: FONT, fontSize: 15, lineHeight: 21, color: 'rgba(255,255,255,0.82)', marginTop: 2 },
  bellBtn: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.22)',
  },
  bellDot: { position: 'absolute', top: 12, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: '#FFFFFF' },
  avatarRing: { padding: 2, borderRadius: 30, borderWidth: 2, borderColor: '#FFFFFF' },
  avatar: { width: 48, height: 48, borderRadius: 24 },
  ordersLink: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, marginTop: 6 },
  ordersLinkText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: '#FFFFFF' },
  ordersLinkArrow: { fontFamily: FONT, fontSize: 18, lineHeight: 20, color: 'rgba(255,255,255,0.75)' },
  sheet: {
    marginHorizontal: -20,
    marginTop: -30,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 8,
    backgroundColor: C.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
  },
  quickRow: { flexDirection: 'row', gap: 8 },
  quickTile: {
    flex: 1, minHeight: 94, borderRadius: 20, backgroundColor: C.canvas,
    borderWidth: 1, borderColor: '#EDEDED', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 12, paddingHorizontal: 4, gap: 8,
  },
  quickIcon: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: C.paper,
    borderWidth: 1, borderColor: '#DBDBDB', alignItems: 'center', justifyContent: 'center',
  },
  quickLabel: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '600', color: C.ink, textAlign: 'center' },
  locationRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, marginTop: 16,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 20, paddingHorizontal: 14,
  },
  locationIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: C.canvas, alignItems: 'center', justifyContent: 'center' },
  locationLabel: { fontFamily: FONT, fontSize: 14, lineHeight: 18, color: C.text3 },
  locationValue: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.ink },
  locationChange: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink, textDecorationLine: 'underline' },
  chevron: { fontFamily: FONT, fontSize: 20, lineHeight: 24, color: C.text3 },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 56, marginTop: 12,
    paddingHorizontal: 16, borderRadius: 999, backgroundColor: C.canvas, borderWidth: 1, borderColor: '#E8E8E8',
  },
  searchText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text3 },
  heroCard: { marginTop: 20, borderRadius: 24, overflow: 'hidden', minHeight: 236, justifyContent: 'flex-end' },
  heroImage: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, width: '100%', height: '100%' },
  heroScrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,20,20,0.6)' },
  heroContent: { padding: 20 },
  heroEyebrow: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '600', letterSpacing: 1, color: 'rgba(255,255,255,0.72)', textTransform: 'uppercase' },
  heroTitle: { fontFamily: FONT, fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.4, color: '#FFFFFF', marginTop: 4 },
  heroCaption: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: 'rgba(255,255,255,0.86)', marginTop: 6 },
  heroBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    alignSelf: 'flex-start', minHeight: 48, marginTop: 14, paddingHorizontal: 20,
    borderRadius: 999, backgroundColor: C.paper,
  },
  heroBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink },
  heroBtnArrow: { fontFamily: FONT, fontSize: 18, lineHeight: 22, fontWeight: '700', color: C.ink },
  privacy: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text3, marginTop: 10 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 28, marginBottom: 12 },
  seeAll: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 48, paddingLeft: 12 },
  seeAllText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, textDecorationLine: 'underline' },
  pharmacyCard: {
    flexDirection: 'row', gap: 12, backgroundColor: C.paper, borderWidth: 1,
    borderColor: C.borderDecor, borderRadius: 22, padding: 12, minHeight: 104, alignItems: 'center',
  },
  pharmacyPhoto: { width: 72, height: 72, borderRadius: 18 },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999,
    paddingHorizontal: 9, minHeight: 26, justifyContent: 'center',
  },
  statusOpen: { backgroundColor: C.ink },
  statusClosed: { backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '600' },
  verifiedGlyph: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink },
  reorderRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, borderRadius: 22, padding: 12, minHeight: 84,
  },
  reorderPhoto: { width: 60, height: 60, borderRadius: 16 },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700',
    color: C.ink, fontVariant: ['tabular-nums'], marginTop: 2,
  },
  arrowCircle: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: C.canvas,
    borderWidth: 1, borderColor: C.borderDecor, alignItems: 'center', justifyContent: 'center',
  },
  arrowCircleText: { fontFamily: FONT, fontSize: 20, lineHeight: 24, color: C.ink, marginTop: -2 },
};
