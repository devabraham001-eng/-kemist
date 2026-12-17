import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, FONT, HeaderRow, PrimaryButton, ScreenShell } from '../components/ui';

const DEMO_CODE = '123456';

function maskPhone(phone) {
  const p = String(phone || '08031234567').replace(/\D/g, '');
  if (p.length >= 7) return `${p.slice(0, 4)} ••• ${p.slice(-4)}`;
  return p || '0803 ••• 4567';
}

function formatCountdown(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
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

// Monochrome inline message: icon + words (never colour alone).
function Note({ tone, text }) {
  const isError = tone === 'error';
  return (
    <View style={styles.noteRow} accessibilityRole={isError ? 'alert' : 'status'}>
      <View style={[styles.noteDot, tone === 'muted' && styles.noteDotMuted]}>
        <Text style={styles.noteMark}>{isError ? '!' : '✓'}</Text>
      </View>
      <Text style={styles.noteText}>{text}</Text>
    </View>
  );
}

// S5 OTP — design.md §5. Six boxes, paste fills all, auto-submit on 6th digit.
export default function Otp() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const phone = params.phone || '08031234567';
  const [boxes, setBoxes] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [remaining, setRemaining] = useState(30);
  const [success, setSuccess] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const refs = useRef([]);

  useEffect(() => {
    if (remaining <= 0) return undefined;
    const t = setInterval(() => setRemaining((r) => Math.max(0, r - 1)), 1000);
    return () => clearInterval(t);
  }, [remaining > 0]);

  const code = boxes.join('');
  const masked = useMemo(() => maskPhone(phone), [phone]);

  function focusBox(i) {
    const r = refs.current[i];
    if (r && r.focus) r.focus();
  }

  function submit(nextBoxes) {
    const joined = nextBoxes.join('');
    if (joined.length < 6) return;
    if (joined === DEMO_CODE) {
      setError('');
      setSuccess(true);
      setTimeout(() => {
        router.replace({ pathname: '/profile', params: { role, phone } });
      }, 700);
    } else {
      setError('That code isn’t right. Try again.');
      setBoxes(['', '', '', '', '', '']);
      setTimeout(() => focusBox(0), 50);
    }
  }

  function onChange(i, text) {
    const cleaned = String(text || '').replace(/\D/g, '');
    setError('');
    setNotice('');
    if (cleaned.length > 1) {
      // Paste / autofill: distribute across boxes from this index
      const next = [...boxes];
      let pos = i;
      for (const ch of cleaned) {
        if (pos > 5) break;
        next[pos] = ch;
        pos += 1;
      }
      setBoxes(next);
      if (next.join('').length === 6) submit(next);
      else focusBox(Math.min(5, pos));
      return;
    }
    const next = [...boxes];
    next[i] = cleaned;
    setBoxes(next);
    if (cleaned && i < 5) focusBox(i + 1);
    if (next.join('').length === 6 && next.every(Boolean)) submit(next);
  }

  function onKeyPress(i, e) {
    if (e && e.nativeEvent && e.nativeEvent.key === 'Backspace' && !boxes[i] && i > 0) {
      const next = [...boxes];
      next[i - 1] = '';
      setBoxes(next);
      focusBox(i - 1);
    }
  }

  function onResend() {
    if (remaining > 0) return;
    setRemaining(30);
    setError('');
    setBoxes(['', '', '', '', '', '']);
    setNotice('New code sent (demo). Check your SMS.');
    setTimeout(() => focusBox(0), 50);
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton
            label={success ? 'Verified ✓' : 'Verify code'}
            onPress={() => submit(boxes)}
            disabled={code.length < 6 || success}
            loading={success}
          />
          <EmergencyFooter />
        </View>
      }
    >
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <HeaderRow onBack={() => router.replace({ pathname: '/login', params: { role } })} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
          <Text style={styles.eyebrow}>VERIFY YOUR NUMBER</Text>
          <Text style={styles.title} accessibilityRole="header">
            Enter the code
          </Text>
          <Text style={styles.subtitle}>
            We sent a 6-digit code to{' '}
            <Text style={styles.subtitleStrong}>{masked}</Text>. It expires in 10 minutes.
          </Text>

          <View style={styles.boxRow} accessibilityLabel="Six digit code boxes">
            {boxes.map((v, i) => (
              <TextInput
                key={i}
                ref={(r) => { refs.current[i] = r; }}
                value={v}
                onChangeText={(t) => onChange(i, t)}
                onKeyPress={(e) => onKeyPress(i, e)}
                onFocus={() => setFocusedIndex(i)}
                onBlur={() => setFocusedIndex((cur) => (cur === i ? -1 : cur))}
                keyboardType="number-pad"
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={6}
                accessibilityLabel={`Digit ${i + 1} of 6`}
                accessibilityValue={{ text: v ? v : 'empty' }}
                style={[
                  styles.box,
                  v ? styles.boxFilled : null,
                  focusedIndex === i && !error ? styles.boxFocused : null,
                  error ? styles.boxError : null,
                ]}
              />
            ))}
          </View>

          {error ? <Note tone="error" text={error} /> : null}
          {notice ? <Note tone="ok" text={notice} /> : null}
          {success ? <Note tone="ok" text="Code verified — taking you to your profile…" /> : null}

          <View style={styles.demoBox}>
            <View style={styles.demoBadge}>
              <Text style={styles.demoBadgeText}>DEMO</Text>
            </View>
            <Text style={styles.demoText}>
              <Text style={{ fontWeight: '700', color: C.ink }}>Demo code: </Text>
              <Text style={styles.demoCode}>{DEMO_CODE}</Text>
              {' '}— enter it to continue. In the real app this comes by SMS.
            </Text>
          </View>

          <View style={styles.resendRow}>
            <Text style={styles.resendLabel}>Didn’t get it?</Text>
            {remaining > 0 ? (
              <Text style={styles.countdown} accessibilityLabel={`Resend available in ${remaining} seconds`}>
                Resend in {formatCountdown(remaining)}
              </Text>
            ) : (
              <Pressable
                onPress={onResend}
                accessibilityRole="button"
                accessibilityLabel="Resend code"
                style={({ pressed }) => [styles.resendBtn, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.resendBtnText}>Resend code</Text>
              </Pressable>
            )}
          </View>

          <Pressable
            onPress={() => router.replace({ pathname: '/login', params: { role } })}
            accessibilityRole="button"
            accessibilityLabel="Wrong number? Go back and change it"
            style={({ pressed }) => [styles.wrongBtn, pressed && { opacity: 0.6 }]}
          >
            <Text style={styles.wrongText}>Wrong number?</Text>
          </Pressable>

          <Text style={styles.voiceNote}>
            Voice call available if SMS is delayed — choose Resend after the countdown.
          </Text>

          <View style={styles.trustCard}>
            <View style={styles.trustPhotoWrap}>
              <Image
                source={require('../assets/images/pharmacist.jpg')}
                style={styles.trustPhoto}
                resizeMode="cover"
                accessibilityRole="image"
                accessibilityLabel="A licensed pharmacist in scrubs"
              />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={styles.trustTitle}>Licensed pharmacists check every prescription.</Text>
              <Text style={styles.trustBody}>A real person reviews it before your medicine is packed.</Text>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
  subtitleStrong: { fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'] },

  boxRow: { flexDirection: 'row', gap: 8, marginTop: 26, justifyContent: 'space-between' },
  box: {
    flex: 1, maxWidth: 56, height: 62, borderRadius: 16, borderWidth: 1.5, borderColor: '#8A8A8A',
    backgroundColor: C.paper, textAlign: 'center', fontFamily: FONT, fontSize: 24, lineHeight: 30,
    fontWeight: '700', color: C.ink, fontVariant: ['tabular-nums'], padding: 0,
  },
  boxFilled: { borderColor: C.ink, backgroundColor: '#FAFAFA' },
  boxFocused: { borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper },
  boxError: { borderWidth: 2, borderColor: C.ink, backgroundColor: '#EDEDED' },

  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12 },
  noteDot: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  noteDotMuted: { backgroundColor: '#4A4A4A' },
  noteMark: { fontFamily: FONT, color: '#FFFFFF', fontSize: 12, lineHeight: 16, fontWeight: '800' },
  noteText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, flex: 1 },

  demoBox: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18, backgroundColor: '#EDEDED',
    borderRadius: 18, padding: 14, borderWidth: 1, borderColor: '#E0E0E0',
  },
  demoBadge: {
    backgroundColor: C.ink, borderRadius: 999, paddingHorizontal: 12, minHeight: 32,
    alignItems: 'center', justifyContent: 'center',
  },
  demoBadgeText: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.6,
  },
  demoText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: '#3F3F3F', flex: 1 },
  demoCode: { fontFamily: FONT, fontWeight: '800', color: C.ink, fontVariant: ['tabular-nums'], letterSpacing: 1 },

  resendRow: {
    flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 10, minHeight: 48,
  },
  resendLabel: { fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.ink, marginRight: 6 },
  countdown: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text2,
    fontVariant: ['tabular-nums'],
  },
  resendBtn: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  resendBtnText: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },

  wrongBtn: { alignSelf: 'flex-start', minHeight: 48, justifyContent: 'center', paddingRight: 12, marginTop: -2 },
  wrongText: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink,
    textDecorationLine: 'underline',
  },
  voiceNote: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 2 },

  trustCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 18,
    backgroundColor: C.paper, borderRadius: 22, borderWidth: 1, borderColor: '#E8E8E8', padding: 12,
  },
  trustPhotoWrap: {
    width: 48, height: 72, borderRadius: 16, overflow: 'hidden', backgroundColor: '#E8E8E8',
  },
  trustPhoto: { width: '100%', height: '100%' },
  trustTitle: { fontFamily: FONT, fontSize: 15, lineHeight: 20, fontWeight: '700', color: C.ink },
  trustBody: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 3 },

  emRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  emText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  emLinkHit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  emLink: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },
});
