import React, { useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, FONT, HeaderRow, PrimaryButton, ScreenShell } from '../components/ui';

const ROLES = [
  {
    id: 'customer',
    name: 'Customer',
    photo: require('../assets/images/customer.jpg'),
    promise: 'Buy medicines from nearby pharmacies.',
    need: 'A phone number and your delivery area.',
  },
  {
    id: 'pharmacy',
    name: 'Pharmacy',
    photo: require('../assets/images/medicine-bottle.jpg'),
    promise: 'Sell medicines to customers near you.',
    need: 'Your PCN licence and superintendent pharmacist.',
  },
  {
    id: 'rider',
    name: 'Rider',
    photo: require('../assets/images/delivery.jpg'),
    promise: 'Deliver packed orders to customers nearby.',
    need: 'A phone and means of transport.',
  },
];

// Monochrome emergency footer — ink link, never colour-only.
function EmergencyFooter() {
  return (
    <View style={styles.emRow} accessibilityLabel="Emergency? Call 112">
      <Text style={styles.emText}>Emergency? </Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Call 112"
        onPress={() => Linking.openURL('tel:112').catch(() => {})}
        hitSlop={8}
        style={({ pressed }) => [styles.emLinkHit, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.emLink}>Call 112</Text>
      </Pressable>
    </View>
  );
}

// S3 Role selection — design.md §5 / skill.md §3. One app; role chosen before login.
// No role is pre-selected unless it was passed in params (existing behaviour).
export default function Role() {
  const params = useLocalSearchParams();
  const [selected, setSelected] = useState(params.role || null);

  function onContinue() {
    if (!selected) return;
    router.push({ pathname: '/login', params: { role: selected } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Continue" onPress={onContinue} disabled={!selected} />
          <Text style={styles.helper} accessibilityLiveRegion="polite">
            {selected ? 'You can switch roles later in Account after verification.' : 'Select an option to continue'}
          </Text>
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace('/onboarding')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <Text style={styles.eyebrow}>WELCOME TO KEMIST</Text>
        <Text style={styles.title} accessibilityRole="header">
          How will you use Kemist?
        </Text>
        <Text style={styles.subtitle}>
          Choose one — you can switch later in Account after verification.
        </Text>

        <View style={styles.roleList} accessibilityRole="radiogroup" accessibilityLabel="Choose your role">
          {ROLES.map((r) => {
            const isSel = selected === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => setSelected(r.id)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSel }}
                accessibilityLabel={`${r.name}. ${r.promise} What you’ll need: ${r.need}`}
                style={({ pressed }) => [
                  styles.roleCard,
                  isSel && styles.roleCardSelected,
                  pressed && { opacity: 0.88 },
                ]}
              >
                <View
                  style={styles.thumbWrap}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  <Image
                    source={r.photo}
                    style={styles.thumb}
                    resizeMode="cover"
                    accessible={false}
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                  />
                </View>

                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={styles.roleName}>{r.name}</Text>
                  <Text style={styles.rolePromise}>{r.promise}</Text>
                  <Text style={styles.needLabel}>What you’ll need</Text>
                  <Text style={styles.needText}>{r.need}</Text>
                </View>

                <View style={[styles.radio, isSel && styles.radioSelected]}>
                  {isSel ? <Text style={styles.check}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={styles.footnote}>
          One Kemist app for everyone — your home screen changes after you sign in.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 0.8,
    color: C.text2, marginTop: 4,
  },
  title: {
    fontFamily: FONT, fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.6,
    color: C.ink, marginTop: 6,
  },
  subtitle: { fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text2, marginTop: 8 },

  roleList: { gap: 12, marginTop: 20 },
  roleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 96,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 2, borderColor: '#E3E3E3',
    padding: 12,
  },
  roleCardSelected: {
    borderColor: C.ink, backgroundColor: '#FAFAFA',
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 3 }, elevation: 2,
  },
  thumbWrap: {
    width: 66, height: 96, borderRadius: 18, overflow: 'hidden', backgroundColor: '#E8E8E8',
  },
  thumb: { width: '100%', height: '100%' },
  roleName: { fontFamily: FONT, fontSize: 20, lineHeight: 26, fontWeight: '700', letterSpacing: -0.2, color: C.ink },
  rolePromise: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: '#3F3F3F', marginTop: 2 },
  needLabel: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink, marginTop: 8,
  },
  needText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 1 },
  radio: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: '#8A8A8A',
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  radioSelected: { backgroundColor: C.ink, borderColor: C.ink },
  check: { fontFamily: FONT, color: '#FFFFFF', fontSize: 15, lineHeight: 18, fontWeight: '800' },
  footnote: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 16 },

  helper: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, textAlign: 'center',
    marginTop: 8, marginBottom: 2, minHeight: 20, paddingHorizontal: 8,
  },
  emRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  emText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  emLinkHit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  emLink: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },
});
