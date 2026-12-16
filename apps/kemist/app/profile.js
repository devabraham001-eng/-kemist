import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../components/ui';

const ROLE_LABEL = { customer: 'Customer', pharmacy: 'Pharmacy', rider: 'Rider' };

const ROLE_NEXT = {
  customer: 'Next: set your exact delivery address, then browse nearby pharmacies.',
  pharmacy: 'Next: you’ll verify your PCN licence and pharmacy premises documents before selling.',
  rider: 'Next: you’ll verify your ID and rider documents (phone + transport) before delivering.',
};

const LAGOS_AREAS = ['Ikeja', 'Lekki / Ajah', 'Surulere', 'Yaba', 'Festac', 'Ikoyi / VI', 'Agege', 'Other Lagos area'];
const ABUJA_AREAS = ['Maitama', 'Wuse', 'Garki', 'Lugbe', 'Kubwa', 'Asokoro', 'Other Abuja area'];

function maskPhone(phone) {
  const p = String(phone || '').replace(/\D/g, '');
  if (p.length >= 7) return `${p.slice(0, 4)} ••• ${p.slice(-4)}`;
  return p || 'your phone number';
}

// S6 Profile basics — design.md §5. Success shows explicit demo confirmation; no real account is created.
export default function Profile() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const phone = params.phone || '';
  const roleLabel = ROLE_LABEL[role] || 'Customer';

  const [name, setName] = useState('');
  const [area, setArea] = useState(null);
  const [consent, setConsent] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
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
        <HeaderRow />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
          <View style={styles.successCard} accessibilityRole="alert">
            <View style={styles.successIcon}>
              <Text style={{ color: '#FFFFFF', fontSize: 32, lineHeight: 38, fontWeight: '800' }}>✓</Text>
            </View>
            <Text style={[type.title1, { marginTop: 16, textAlign: 'center' }]} accessibilityRole="header">
              Entry flow complete (demo)
            </Text>
            <Text style={[type.body, { color: C.text2, marginTop: 8, textAlign: 'center' }]}>
              {role === 'pharmacy'
                ? 'No real account was created. Continue below to verify your pharmacy (PCN licence + bank details), then your seller dashboard.'
                : `No real account was created. Continue below to your ${roleLabel.toLowerCase()} home.`}
            </Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={type.bodyStrong}>Summary</Text>
            <SummaryRow label="Role" value={roleLabel} />
            <SummaryRow label="Name" value={done.name} />
            <SummaryRow label="Delivery area" value={done.area} />
            <SummaryRow label="Phone" value={masked} />
          </View>

          <View style={[styles.summaryCard, { backgroundColor: C.blueTint, borderColor: '#CFE0FF' }]}>
            <Text style={type.bodyStrong}>{ROLE_NEXT[role] || ROLE_NEXT.customer}</Text>
            <Text style={[type.caption, { marginTop: 6 }]}>
              Document verification comes after you’ve seen your home screen — not here.
            </Text>
          </View>
          <EmergencyFooter />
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Almost done</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          So pharmacies and riders can reach you.
        </Text>
        <View style={styles.rolePill}>
          <Text style={styles.rolePillText}>{roleLabel} · {masked}</Text>
        </View>
        <Text style={[type.caption, { marginTop: 10 }]}>{ROLE_NEXT[role] || ROLE_NEXT.customer}</Text>

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 8 }]}>Full name</Text>
        <TextInput
          value={name}
          onChangeText={(t) => { setName(t); if (errors.name) setErrors({ ...errors, name: undefined }); }}
          placeholder="e.g. Adaeze Obi"
          placeholderTextColor={C.text3}
          autoComplete="name"
          accessibilityLabel="Full name, required"
          style={[styles.input, errors.name ? styles.inputError : null]}
        />
        {errors.name ? <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.name}</Text> : null}

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 4 }]}>Delivery area</Text>
        <Text style={type.caption}>Choose the area where your medicine will be delivered.</Text>

        <Text style={[type.microLabel, { marginTop: 16, marginBottom: 8 }]}>LAGOS</Text>
        <View style={styles.chipWrap}>
          {LAGOS_AREAS.map((a) => (
            <Chip key={a} label={a} selected={area === a} onPress={() => { setArea(a); setErrors({ ...errors, area: undefined }); }} />
          ))}
        </View>

        <Text style={[type.microLabel, { marginTop: 16, marginBottom: 8 }]}>ABUJA</Text>
        <View style={styles.chipWrap}>
          {ABUJA_AREAS.map((a) => (
            <Chip key={a} label={a} selected={area === a} onPress={() => { setArea(a); setErrors({ ...errors, area: undefined }); }} />
          ))}
        </View>
        {errors.area ? <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">⚠ {errors.area}</Text> : null}
        <Text style={[type.caption, { marginTop: 8 }]}>
          Outside Lagos / Abuja? Choose “Other” on the onboarding waitlist — we’ll notify you at launch.
        </Text>

        <Pressable
          onPress={() => { setConsent(!consent); if (!consent) setErrors({ ...errors, consent: undefined }); }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consent }}
          accessibilityLabel="Consent to Kemist using my phone number and health information to fulfil my orders"
          style={({ pressed }) => [styles.consentRow, pressed && { opacity: 0.75 }]}
        >
          <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
            {consent ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={[type.body, { flex: 1 }]}>
            I agree to Kemist using my phone number and health information to fulfil my orders, as described in the{' '}
            <Text style={{ color: C.blue, fontWeight: '600' }}>Privacy Notice</Text>.
          </Text>
        </Pressable>
        {errors.consent ? <Text style={[type.captionDanger, { marginTop: 4 }]} accessibilityRole="alert">⚠ {errors.consent}</Text> : null}

        <View style={{ alignItems: 'flex-start', marginTop: 4 }}>
          <GhostLinkButton label="Read the Privacy Notice" onPress={() => setShowPrivacy(!showPrivacy)} />
        </View>
        {showPrivacy ? (
          <View style={styles.privacyBox} accessibilityRole="alert">
            <Text style={type.bodyStrong}>Privacy Notice (summary)</Text>
            <Text style={[type.caption, { marginTop: 6 }]}>
              Kemist collects the minimum needed to fulfil your order. Your prescription is seen only by the pharmacy treating your order.
              Your phone number is used for sign-in, delivery and order updates. You can withdraw consent in Account. (Demo text — full notice
              comes with legal review, not legal advice.)
            </Text>
          </View>
        ) : null}

        <Text style={[type.caption, { marginTop: 12 }]}>
          We ask for location permission only when you set a delivery address — not now.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

function SummaryRow({ label, value }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.borderDecor }}>
      <Text style={type.caption}>{label}</Text>
      <Text style={[type.bodyStrong, { textAlign: 'right', flexShrink: 1 }]}>{value}</Text>
    </View>
  );
}

const styles = {
  rolePill: {
    alignSelf: 'flex-start', marginTop: 12, backgroundColor: C.blueTint, borderRadius: 999,
    paddingHorizontal: 12, minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  rolePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.blueDark },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1,
  },
  inputError: { borderColor: C.danger },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  consentRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 24, minHeight: 48,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 12,
  },
  checkbox: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, marginTop: 2,
  },
  checkboxChecked: { backgroundColor: C.ink, borderColor: C.ink },
  checkmark: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '800' },
  privacyBox: { backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 16, marginTop: 8 },
  successCard: {
    backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC', borderRadius: 24,
    padding: 20, alignItems: 'center', marginTop: 8,
  },
  successIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.success,
    alignItems: 'center', justifyContent: 'center',
  },
  summaryCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16, marginTop: 16,
  },
};
