import React, { useMemo, useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../components/ui';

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

// S4 Login (phone only) — design.md §5. No email field (skill rule 1).
export default function Login() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [digits, setDigits] = useState('');
  const [touched, setTouched] = useState(false);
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
          <PrimaryButton label={sending ? 'Sending…' : 'Send code'} onPress={onSend} disabled={!isValid} loading={sending} />
          <View style={{ alignItems: 'center', marginTop: 4 }}>
            <GhostLinkButton label="Use a different role?" onPress={() => router.replace('/role')} />
          </View>
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/role', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Enter your phone number</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          We’ll send a code by SMS. This is how you sign in.
        </Text>
        <View style={[styles.rolePill]}>
          <Text style={styles.rolePillText}>Signing in as {ROLE_LABEL[role] || 'Customer'}</Text>
        </View>

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 8 }]}>Phone number</Text>
        <View style={[styles.phoneField, showError && styles.phoneFieldError]}>
          <View style={styles.prefix}>
            <Text style={styles.prefixText}>+234</Text>
          </View>
          <TextInput
            value={formatLocal(digits)}
            onChangeText={(t) => { setDigits(digitsOnly(t)); }}
            onBlur={() => setTouched(true)}
            placeholder="803 123 4567"
            placeholderTextColor={C.text3}
            keyboardType="phone-pad"
            inputMode="tel"
            autoComplete="tel-national"
            accessibilityLabel="Phone number, Nigerian mobile. Use the number on your delivery phone."
            style={styles.phoneInput}
            maxLength={14}
          />
        </View>

        {showError ? (
          <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">
            ⚠ Enter a valid Nigerian number — 10 digits after +234, starting with 7, 8 or 9. Example: 803 123 4567.
          </Text>
        ) : (
          <Text style={[type.caption, { marginTop: 8 }]}>Use the number on your delivery phone.</Text>
        )}

        <View style={styles.noteBox}>
          <Text style={type.caption}>
            No email or password needed. Your phone number is your sign-in and how the pharmacy and rider reach you.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  rolePill: {
    alignSelf: 'flex-start', marginTop: 12, backgroundColor: C.blueTint, borderRadius: 999,
    paddingHorizontal: 12, minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  rolePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.blueDark },
  phoneField: {
    flexDirection: 'row', alignItems: 'stretch', height: 56, backgroundColor: C.paper,
    borderWidth: 1.5, borderColor: C.borderControl, borderRadius: 16, overflow: 'hidden',
  },
  phoneFieldError: { borderColor: C.danger },
  prefix: {
    paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.canvas, borderRightWidth: 1, borderRightColor: C.borderDecor, minWidth: 72,
  },
  prefixText: { fontFamily: FONT, fontSize: 16, fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] },
  phoneInput: {
    flex: 1, fontFamily: FONT, fontSize: 18, lineHeight: 24, color: C.text1, paddingHorizontal: 12,
    fontVariant: ['tabular-nums'],
  },
  noteBox: { marginTop: 24, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 16 },
};
