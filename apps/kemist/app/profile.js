import React, { useMemo, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, FONT, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton } from '../components/ui';

const ROLE_LABEL = { customer: 'Customer', pharmacy: 'Pharmacy', rider: 'Rider' };

const ROLE_NEXT = {
  customer: 'Next: set your exact delivery address, then browse nearby pharmacies.',
  pharmacy: 'Next: you’ll verify your PCN licence and pharmacy premises documents before selling.',
  rider: 'Next: you’ll verify your ID and rider documents (phone + transport) before delivering.',
};

const ROLE_VISUAL = {
  customer: {
    photo: require('../assets/images/customer.jpg'),
    photoLabel: 'Adaeze, a Kemist customer',
  },
  pharmacy: {
    photo: require('../assets/images/medicine-bottle.jpg'),
    photoLabel: 'A pharmacist in a white coat checking a medicine box',
  },
  rider: {
    photo: require('../assets/images/delivery.jpg'),
    photoLabel: 'A rider on a motorcycle out for delivery',
  },
};

const LAGOS_AREAS = ['Ikeja', 'Lekki / Ajah', 'Surulere', 'Yaba', 'Festac', 'Ikoyi / VI', 'Agege', 'Other Lagos area'];
const ABUJA_AREAS = ['Maitama', 'Wuse', 'Garki', 'Lugbe', 'Kubwa', 'Asokoro', 'Other Abuja area'];

function maskPhone(phone) {
  const p = String(phone || '').replace(/\D/g, '');
  if (p.length >= 7) return `${p.slice(0, 4)} ••• ${p.slice(-4)}`;
  return p || 'your phone number';
}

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

// Monochrome inline error: icon + words.
function ErrorNote({ text, style }) {
  return (
    <View style={[styles.noteRow, style]} accessibilityRole="alert">
      <View style={styles.noteDot}>
        <Text style={styles.noteMark}>!</Text>
      </View>
      <Text style={styles.errorText}>{text}</Text>
    </View>
  );
}

// S6 Profile basics — design.md §5. Success shows explicit demo confirmation; no real account is created.
export default function Profile() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const phone = params.phone || '';
  const roleLabel = ROLE_LABEL[role] || 'Customer';
  const visual = ROLE_VISUAL[role] || ROLE_VISUAL.customer;

  const [name, setName] = useState('');
  const [area, setArea] = useState(null);
  const [consent, setConsent] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [focusField, setFocusField] = useState(false);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(null); // {name, area}

  const masked = useMemo(() => maskPhone(phone), [phone]);

  function validate() {
    const e = {};
    const trimmed = name.trim();
    if (!trimmed) e.name = 'Please enter your full name.';
    else if (trimmed.split(/\s+/).length < 2) e.name = 'Please enter your full name — first and last name, e.g. Adaeze Obi.';
    if (!area) e.area = 'Please choose your delivery area.';
    if (!consent) e.consent = 'Please tick the box to agree before continuing.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onSubmit() {
    if (!validate()) return;
    setDone({ name: name.trim(), area });
  }

  if (done) {
    return (
      <ScreenShell
        footer={
          <View style={{ gap: 12 }}>
            {role === 'customer' ? (
              <PrimaryButton label="Go to my home" onPress={() => router.replace({ pathname: '/home', params: { role, phone } })} />
            ) : role === 'rider' ? (
              <PrimaryButton label="Continue to document verification" onPress={() => router.replace({ pathname: '/documents', params: { role, phone } })} />
            ) : (
              <PrimaryButton label="Continue to seller verification" onPress={() => router.replace({ pathname: '/seller-onboarding', params: { role, phone } })} />
            )}
            <SecondaryButton label="Back to role selection" onPress={() => router.replace('/role')} />
            <EmergencyFooter />
          </View>
        }
      >
        <View style={styles.brandBar}>
          <View style={styles.brandMark}>
            <Text style={styles.brandPlus}>+</Text>
          </View>
          <Text style={styles.brandName}>Kemist</Text>
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
          <View style={styles.successCard} accessibilityRole="alert">
            <View style={styles.successIcon}>
              <Text style={styles.successCheck}>✓</Text>
            </View>
            <Text style={styles.successTitle} accessibilityRole="header">
              Entry flow complete (demo)
            </Text>
            <Text style={styles.successBody}>
              {role === 'pharmacy'
                ? 'No real account was created. Continue below to verify your pharmacy (PCN licence + bank details), then your seller dashboard.'
                : `No real account was created. Continue below to your ${roleLabel.toLowerCase()} home.`}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Summary</Text>
            <SummaryRow label="Role" value={roleLabel} />
            <SummaryRow label="Name" value={done.name} />
            <SummaryRow label="Delivery area" value={done.area} />
            <SummaryRow label="Phone" value={masked} last />
          </View>

          <View style={styles.nextCard}>
            <Text style={styles.nextEyebrow}>WHAT’S NEXT</Text>
            <Text style={styles.nextTitle}>{ROLE_NEXT[role] || ROLE_NEXT.customer}</Text>
            <Text style={styles.nextBody}>
              Document verification comes after you’ve seen your home screen — not here.
            </Text>
          </View>
        </ScrollView>
      </ScreenShell>
    );
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Continue" onPress={onSubmit} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/otp', params: { role, phone } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        <View style={styles.hero}>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.heroEyebrow}>{roleLabel.toUpperCase()} · PROFILE</Text>
            <Text style={styles.heroTitle} accessibilityRole="header">
              Almost done
            </Text>
            <Text style={styles.heroBody}>So pharmacies and riders can reach you.</Text>
          </View>
          <Image
            source={visual.photo}
            style={styles.heroPhoto}
            resizeMode="cover"
            accessibilityRole="image"
            accessibilityLabel={visual.photoLabel}
          />
        </View>

        <View style={styles.metaRow}>
          <View style={styles.rolePill}>
            <View style={styles.roleDot} />
            <Text style={styles.rolePillText}>
              {roleLabel} · {masked}
            </Text>
          </View>
        </View>
        <Text style={styles.nextCaption}>{ROLE_NEXT[role] || ROLE_NEXT.customer}</Text>

        <Text style={styles.label}>Full name</Text>
        <TextInput
          value={name}
          onChangeText={(t) => { setName(t); if (errors.name) setErrors({ ...errors, name: undefined }); }}
          onFocus={() => setFocusField(true)}
          onBlur={() => setFocusField(false)}
          placeholder="e.g. Adaeze Obi"
          placeholderTextColor="#8A8A8A"
          autoComplete="name"
          accessibilityLabel="Full name, required"
          style={[
            styles.input,
            focusField && styles.inputFocused,
            errors.name ? styles.inputError : null,
          ]}
        />
        {errors.name ? (
          <ErrorNote text={errors.name} />
        ) : (
          <Text style={styles.helperText}>First and last name, as it should appear on your orders.</Text>
        )}

        <Text style={styles.label}>Delivery area</Text>
        <Text style={styles.helperText}>Choose the area where your medicine will be delivered.</Text>

        <Text style={styles.groupLabel}>LAGOS</Text>
        <View style={styles.chipWrap}>
          {LAGOS_AREAS.map((a) => (
            <Chip
              key={a}
              label={a}
              selected={area === a}
              onPress={() => { setArea(a); setErrors({ ...errors, area: undefined }); }}
            />
          ))}
        </View>

        <Text style={styles.groupLabel}>ABUJA</Text>
        <View style={styles.chipWrap}>
          {ABUJA_AREAS.map((a) => (
            <Chip
              key={a}
              label={a}
              selected={area === a}
              onPress={() => { setArea(a); setErrors({ ...errors, area: undefined }); }}
            />
          ))}
        </View>
        {errors.area ? <ErrorNote text={errors.area} /> : null}
        <Text style={[styles.helperText, { marginTop: 8 }]}>
          Outside Lagos / Abuja? Choose “Other” on the onboarding waitlist — we’ll notify you at launch.
        </Text>

        <Pressable
          onPress={() => { setConsent(!consent); if (!consent) setErrors({ ...errors, consent: undefined }); }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consent }}
          accessibilityLabel="Consent to Kemist using my phone number and health information to fulfil my orders"
          style={({ pressed }) => [
            styles.consentRow,
            consent && styles.consentRowChecked,
            !consent && errors.consent ? styles.consentRowError : null,
            pressed && { opacity: 0.85 },
          ]}
        >
          <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
            {consent ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={styles.consentText}>
            I agree to Kemist using my phone number and health information to fulfil my orders, as described in the{' '}
            <Text style={styles.consentLink}>Privacy Notice</Text>.
          </Text>
        </Pressable>
        {errors.consent ? <ErrorNote text={errors.consent} /> : null}
        <Text style={[styles.helperText, { marginTop: 8 }]}>
          You can withdraw consent any time in Account. We ask for location permission only when you set a delivery address — not now.
        </Text>

        <Pressable
          onPress={() => setShowPrivacy(!showPrivacy)}
          accessibilityRole="button"
          accessibilityState={{ expanded: showPrivacy }}
          accessibilityLabel="Read the Privacy Notice"
          style={({ pressed }) => [styles.ghostLink, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.ghostLinkText}>{showPrivacy ? 'Hide the Privacy Notice' : 'Read the Privacy Notice'}</Text>
        </Pressable>
        {showPrivacy ? (
          <View style={styles.privacyBox} accessibilityRole="alert">
            <Text style={styles.privacyTitle}>Privacy Notice (summary)</Text>
            <Text style={styles.privacyBody}>
              Kemist collects the minimum needed to fulfil your order. Your prescription is seen only by the pharmacy treating your order.
              Your phone number is used for sign-in, delivery and order updates. You can withdraw consent in Account. (Demo text — full notice
              comes with legal review, not legal advice.)
            </Text>
          </View>
        ) : null}
      </ScrollView>
    </ScreenShell>
  );
}

function SummaryRow({ label, value, last }) {
  return (
    <View style={[styles.summaryRow, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, /[0-9]/.test(value) && { fontVariant: ['tabular-nums'] }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  brandBar: {
    height: 56, flexDirection: 'row', alignItems: 'center', gap: 8,
  },
  brandMark: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  brandPlus: { fontFamily: FONT, color: '#FFFFFF', fontSize: 22, lineHeight: 24, fontWeight: '800', marginTop: -1 },
  brandName: { fontFamily: FONT, fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -0.2, color: C.ink },

  hero: {
    flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: C.ink,
    borderRadius: 28, padding: 18, marginTop: 4,
  },
  heroEyebrow: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 0.8,
    color: '#B3B3B3',
  },
  heroTitle: {
    fontFamily: FONT, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.5,
    color: '#FFFFFF', marginTop: 4,
  },
  heroBody: { fontFamily: FONT, fontSize: 15, lineHeight: 22, color: '#D4D4D4', marginTop: 4 },
  heroPhoto: { width: 88, height: 128, borderRadius: 22, backgroundColor: '#2A2A2A' },

  metaRow: { flexDirection: 'row', marginTop: 14 },
  rolePill: {
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: C.paper,
    borderRadius: 999, borderWidth: 1, borderColor: C.borderDecor, paddingHorizontal: 14,
    minHeight: 40,
  },
  roleDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.ink },
  rolePillText: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink,
    fontVariant: ['tabular-nums'],
  },
  nextCaption: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 10 },

  label: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '700', color: C.ink,
    marginTop: 22, marginBottom: 8,
  },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 17, lineHeight: 24,
    fontWeight: '600', color: C.ink,
  },
  inputFocused: { borderWidth: 2, borderColor: C.ink },
  inputError: { borderWidth: 2, borderColor: C.ink, backgroundColor: '#FAFAFA' },
  helperText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 6 },
  groupLabel: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 0.8,
    color: C.text2, marginTop: 16, marginBottom: 8,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },

  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8 },
  noteDot: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  noteMark: { fontFamily: FONT, color: '#FFFFFF', fontSize: 13, lineHeight: 16, fontWeight: '800' },
  errorText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, flex: 1 },

  consentRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 22, minHeight: 48,
    backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderDecor, borderRadius: 20, padding: 14,
  },
  consentRowChecked: { borderColor: C.ink, backgroundColor: '#FAFAFA' },
  consentRowError: { borderWidth: 2, borderColor: C.ink },
  checkbox: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, marginTop: 1,
  },
  checkboxChecked: { backgroundColor: C.ink, borderColor: C.ink },
  checkmark: { fontFamily: FONT, color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '800' },
  consentText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.ink, flex: 1 },
  consentLink: { fontWeight: '700', textDecorationLine: 'underline' },

  ghostLink: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingRight: 12, marginTop: 2 },
  ghostLinkText: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink,
    textDecorationLine: 'underline',
  },
  privacyBox: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 18,
    padding: 16, marginTop: 2,
  },
  privacyTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.ink },
  privacyBody: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: '#3F3F3F', marginTop: 6 },

  successCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: '#E8E8E8', borderRadius: 28,
    padding: 22, alignItems: 'center', marginTop: 4,
    shadowColor: '#141414', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  successIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  successCheck: { fontFamily: FONT, color: '#FFFFFF', fontSize: 30, lineHeight: 36, fontWeight: '800' },
  successTitle: {
    fontFamily: FONT, fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.3,
    color: C.ink, marginTop: 14, textAlign: 'center',
  },
  successBody: { fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text2, marginTop: 8, textAlign: 'center' },

  summaryCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: '#E8E8E8', borderRadius: 24,
    paddingHorizontal: 16, paddingTop: 14, paddingBottom: 4, marginTop: 16,
  },
  summaryTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.ink, marginBottom: 2 },
  summaryRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#EDEDED',
  },
  summaryLabel: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  summaryValue: {
    fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '600', color: C.ink,
    textAlign: 'right', flexShrink: 1,
  },

  nextCard: { backgroundColor: '#EDEDED', borderRadius: 22, padding: 16, marginTop: 16 },
  nextEyebrow: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 0.8,
    color: C.text2,
  },
  nextTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, marginTop: 4 },
  nextBody: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 6 },

  emRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48, marginTop: 2 },
  emText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  emLinkHit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  emLink: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },
});
