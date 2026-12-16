import React, { useEffect, useMemo, useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../components/ui';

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
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
          <Text style={type.title1} accessibilityRole="header">Enter the code</Text>
          <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
            We sent a 6-digit code to <Text style={{ fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] }}>{masked}</Text>. It expires in 10 minutes.
          </Text>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 28, justifyContent: 'space-between' }} accessibilityLabel="Six digit code boxes">
            {boxes.map((v, i) => (
              <TextInput
                key={i}
                ref={(r) => { refs.current[i] = r; }}
                value={v}
                onChangeText={(t) => onChange(i, t)}
                onKeyPress={(e) => onKeyPress(i, e)}
                keyboardType="number-pad"
                inputMode="numeric"
                autoComplete={i === 0 ? 'one-time-code' : 'off'}
                maxLength={6}
                accessibilityLabel={`Digit ${i + 1} of 6`}
                style={[
                  styles.box,
                  error ? styles.boxError : null,
                  v ? styles.boxFilled : null,
                ]}
              />
            ))}
          </View>

          {error ? (
            <Text style={[type.captionDanger, { marginTop: 12 }]} accessibilityRole="alert">⚠ {error}</Text>
          ) : null}
          {notice ? (
            <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="status">✓ {notice}</Text>
          ) : null}
          {success ? (
            <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
              ✓ Code verified — taking you to your profile…
            </Text>
          ) : null}

          <View style={styles.demoBox}>
            <Text style={type.caption}>
              <Text style={{ fontWeight: '700', color: C.text1 }}>Demo code:</Text>{' '}
              <Text style={{ fontVariant: ['tabular-nums'], fontWeight: '700' }}>{DEMO_CODE}</Text>
              {' '}— enter it to continue. In the real app this comes by SMS.
            </Text>
          </View>

          <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', marginTop: 20, gap: 4 }}>
            <Text style={type.body}>Didn’t get it?</Text>
            {remaining > 0 ? (
              <Text style={[type.body, { color: C.text3, fontVariant: ['tabular-nums'] }]}>
                {' '}Resend in {formatCountdown(remaining)}
              </Text>
            ) : (
              <Pressable onPress={onResend} accessibilityRole="button" accessibilityLabel="Resend code" style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 }}>
                <Text style={[type.bodyStrong, { color: C.blue }]}>Resend code</Text>
              </Pressable>
            )}
          </View>
          <View style={{ alignItems: 'flex-start' }}>
            <GhostLinkButton label="Wrong number?" onPress={() => router.replace({ pathname: '/login', params: { role } })} />
          </View>

          <Text style={[type.caption, { marginTop: 8 }]}>
            Voice call available if SMS is delayed — choose Resend after the countdown.
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}

const styles = {
  box: {
    width: 52, height: 60, borderRadius: 16, borderWidth: 1.5, borderColor: C.borderControl,
    backgroundColor: C.paper, textAlign: 'center', fontFamily: FONT, fontSize: 24, lineHeight: 30,
    fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'],
  },
  boxFilled: { borderColor: C.ink },
  boxError: { borderColor: C.danger, backgroundColor: C.dangerTint },
  demoBox: {
    marginTop: 20, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
