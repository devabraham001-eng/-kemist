import React, { useMemo, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, FONT, HeaderRow, PrimaryButton, ScreenShell } from '../components/ui';

const ROLE_LABEL = { customer: 'Customer', pharmacy: 'Pharmacy', rider: 'Rider' };

function digitsOnly(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (d.startsWith('234')) d = d.slice(3);
  if (d.startsWith('0')) d = d.slice(1);
  return d.slice(0, 10);
}

function formatLocal(d) {
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)} ${d.slice(3)}`;
  return `${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6)}`;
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
function ErrorNote({ text }) {
  return (
    <View style={styles.noteRow} accessibilityRole="alert">
      <View style={styles.noteDot}>
        <Text style={styles.noteMark}>!</Text>
      </View>
      <Text style={styles.errorText}>{text}</Text>
    </View>
  );
}

// S4 Login (phone only) — design.md §5. No email field (skill rule 1).
export default function Login() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [digits, setDigits] = useState('');
  const [touched, setTouched] = useState(false);
  const [focused, setFocused] = useState(false);
  const [sending, setSending] = useState(false);

  const isValid = useMemo(() => digits.length === 10 && /^[789]/.test(digits), [digits]);
  const showError = touched && digits.length > 0 && !isValid && (digits.length === 10 || digits.length >= 3);

  function onSend() {
    setTouched(true);
    if (!isValid) return;
    setSending(true);
    const local = `0${digits}`;
    setTimeout(() => {
      setSending(false);
      router.push({ pathname: '/otp', params: { role, phone: local } });
    }, 900);
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton
            label={sending ? 'Sending…' : 'Send code'}
            onPress={onSend}
            disabled={!isValid}
            loading={sending}
          />
          <Pressable
            onPress={() => router.replace('/role')}
            accessibilityRole="button"
            accessibilityLabel="Use a different role?"
            style={({ pressed }) => [styles.ghostLink, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.ghostLinkText}>Use a different role?</Text>
          </Pressable>
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/role', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        <Text style={styles.eyebrow}>SIGN IN</Text>
        <Text style={styles.title} accessibilityRole="header">
          Enter your phone number
        </Text>
        <Text style={styles.subtitle}>We’ll send a code by SMS. This is how you sign in.</Text>

        <View style={styles.rolePill}>
          <View style={styles.roleDot} />
          <Text style={styles.rolePillText}>Signing in as {ROLE_LABEL[role] || 'Customer'}</Text>
        </View>

        <Text style={styles.label}>Phone number</Text>
        <View
          style={[
            styles.phoneField,
            focused && styles.phoneFieldFocused,
            showError && styles.phoneFieldError,
          ]}
        >
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>+234</Text>
          </View>
          <TextInput
            value={formatLocal(digits)}
            onChangeText={(t) => { setDigits(digitsOnly(t)); }}
            onFocus={() => setFocused(true)}
            onBlur={() => { setFocused(false); setTouched(true); }}
            placeholder="803 123 4567"
            placeholderTextColor="#8A8A8A"
            keyboardType="phone-pad"
            inputMode="tel"
            autoComplete="tel-national"
            accessibilityLabel="Phone number, Nigerian mobile. Use the number on your delivery phone."
            style={styles.phoneInput}
            maxLength={14}
          />
        </View>

        {showError ? (
          <ErrorNote text="Enter a valid Nigerian number — 10 digits after +234, starting with 7, 8 or 9. Example: 803 123 4567." />
        ) : (
          <Text style={styles.helper}>Use the number on your delivery phone.</Text>
        )}

        <View style={styles.trustCard}>
          <View style={styles.trustPhotoWrap}>
            <Image
              source={require('../assets/images/healthcare.jpg')}
              style={styles.trustPhoto}
              resizeMode="cover"
              accessibilityRole="image"
              accessibilityLabel="A pharmacist in a white coat checking a prescription on a phone"
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.trustTitle}>Verified pharmacies. Real pharmacists.</Text>
            <Text style={styles.trustBody}>A licensed pharmacist checks every prescription before it is packed.</Text>
          </View>
        </View>

        <View style={styles.noteBox}>
          <View style={styles.noteIcon}>
            <Text style={styles.noteIconText}>i</Text>
          </View>
          <Text style={styles.noteText}>
            No email or password needed. Your phone number is your sign-in and how the pharmacy and rider reach you.
          </Text>
        </View>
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

  rolePill: {
    flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 8,
    marginTop: 14, backgroundColor: C.paper, borderRadius: 999, borderWidth: 1,
    borderColor: C.borderDecor, paddingHorizontal: 14, minHeight: 40,
  },
  roleDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.ink },
  rolePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink },

  label: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink,
    marginTop: 24, marginBottom: 8,
  },
  phoneField: {
    flexDirection: 'row', alignItems: 'stretch', height: 58, backgroundColor: C.paper,
    borderWidth: 1.5, borderColor: C.borderControl, borderRadius: 16, overflow: 'hidden',
  },
  phoneFieldFocused: { borderWidth: 2, borderColor: C.ink },
  phoneFieldError: { borderWidth: 2, borderColor: C.ink, backgroundColor: '#FAFAFA' },
  prefix: {
    paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.canvas, borderRightWidth: 1, borderRightColor: C.borderDecor,
    minWidth: 78, flexDirection: 'row', gap: 6,
  },
  prefixText: {
    fontFamily: FONT, fontSize: 17, lineHeight: 24, fontWeight: '700', color: C.ink,
    fontVariant: ['tabular-nums'],
  },
  phoneInput: {
    flex: 1, fontFamily: FONT, fontSize: 19, lineHeight: 24, fontWeight: '600', color: C.ink,
    paddingHorizontal: 14, fontVariant: ['tabular-nums'],
  },
  helper: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 8 },

  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8 },
  noteDot: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  noteMark: { fontFamily: FONT, color: '#FFFFFF', fontSize: 13, lineHeight: 16, fontWeight: '800' },
  errorText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, flex: 1 },

  trustCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14, marginTop: 22,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: '#E8E8E8', padding: 12,
  },
  trustPhotoWrap: {
    width: 72, height: 72, borderRadius: 20, overflow: 'hidden', backgroundColor: '#E8E8E8',
  },
  trustPhoto: { width: '100%', height: '100%' },
  trustTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.ink },
  trustBody: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 3 },

  noteBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 14,
    backgroundColor: '#EDEDED', borderRadius: 18, padding: 14,
  },
  noteIcon: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  noteIconText: { fontFamily: FONT, color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '800' },
  noteText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: '#3F3F3F', flex: 1 },

  ghostLink: {
    alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 12, marginTop: 2,
  },
  ghostLinkText: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink,
    textDecorationLine: 'underline',
  },
  emRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  emText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  emLinkHit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  emLink: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },
});
