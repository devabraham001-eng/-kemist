import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type } from '../../components/ui';

const PATHS = [
  { id: 'camera', icon: '📸', title: 'Photograph prescription', body: 'Use your camera now. We’ll show a frame — keep the whole page inside it.' },
  { id: 'gallery', icon: '🖼️', title: 'Choose from gallery', body: 'Pick a clear photo you already took. Check it is not blurry before sending.' },
  { id: 'pharmacy', icon: '🏪', title: 'Send to my pharmacy', body: 'Send straight to Green Cross Pharmacy, Ikeja — your usual pharmacy.' },
];

const WHO = [
  { id: 'myself', label: 'Myself' },
  { id: 'child', label: 'My child' },
  { id: 'other', label: 'Someone I care for' },
];

// Upload prescription — 3 intake paths, camera permission asked in context only (on tap).
// Demo only: no real camera/gallery is opened; the framing overlay is UI placeholder.
export default function UploadPrescription() {
  const params = useLocalSearchParams();
  const role = params.role || 'customer';
  const [path, setPath] = useState('camera');
  const [who, setWho] = useState('myself');
  const [consent, setConsent] = useState(false);
  const [captured, setCaptured] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  function onSend() {
    if (!consent) {
      setError('Please tick the box to agree before sending your prescription photo.');
      return;
    }
    setError('');
    setSent(true);
  }

  if (sent) {
    return (
      <ScreenShell
        footer={
          <View style={{ gap: 12 }}>
            <PrimaryButton label="See prescription status" onPress={() => router.push({ pathname: '/prescription-status', params: { role } })} />
            <EmergencyFooter />
          </View>
        }
      >
        <HeaderRow onBack={() => router.back()} />
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
          <View style={styles.successCard} accessibilityRole="alert">
            <View style={styles.successIcon}>
              <Text style={{ color: '#FFFFFF', fontSize: 32, lineHeight: 38, fontWeight: '800' }}>✓</Text>
            </View>
            <Text style={[type.title1, { marginTop: 16, textAlign: 'center' }]} accessibilityRole="header">
              Sent to the pharmacist (demo)
            </Text>
            <Text style={[type.body, { color: C.text2, marginTop: 8, textAlign: 'center' }]}>
              No photo was really sent in this demo. In the live app, the pharmacist at Green Cross Pharmacy, Ikeja
              reviews it and replies here — usually within 60 minutes.
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={type.bodyStrong}>What happens next</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              ◷ Pharmacist reviewing → we’ll tell you if it is approved, or if we need a clearer photo or a substitution.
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
          <PrimaryButton label="Send to pharmacist" onPress={onSend} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Upload prescription</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Choose how to send it. A licensed pharmacist — not an app — will review it.
        </Text>

        <View style={styles.draftNote} accessibilityRole="status">
          <Text style={{ fontSize: 18 }}>✓</Text>
          <Text style={[type.caption, { flex: 1, color: C.success, fontWeight: '600' }]}>
            Draft saved on this phone — you can leave and finish later. Nothing is sent until you tap “Send to pharmacist”.
          </Text>
        </View>

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 12 }]}>How do you want to send it?</Text>
        <View style={{ gap: 12 }} accessibilityLabel="Choose how to send your prescription">
          {PATHS.map((p) => {
            const selected = path === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => { setPath(p.id); setCaptured(false); setError(''); }}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${p.title}. ${p.body}`}
                style={({ pressed }) => [styles.pathCard, selected && styles.pathCardSelected, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.pathIcon}>
                  <Text style={{ fontSize: 26 }}>{p.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>{p.title}</Text>
                  <Text style={type.caption}>{p.body}</Text>
                </View>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? <Text style={styles.check}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {path === 'camera' ? (
          <View style={styles.frameBox}>
            <Text style={type.bodyStrong}>Camera frame (demo)</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              In the live app, your camera permission is asked only now — when you tap below.
            </Text>
            <View style={styles.frameOverlay} accessibilityLabel="Framing guide. Keep all four corners of the prescription inside the dashed frame.">
              <View style={styles.cornerRow}>
                <Text style={styles.corner}>⌜</Text>
                <Text style={styles.corner}>⌝</Text>
              </View>
              <View style={styles.frameCenter}>
                <Text style={{ fontSize: 36 }}>📸</Text>
                <Text style={[type.bodyStrong, { marginTop: 8, textAlign: 'center' }]}>
                  {captured ? 'Photo taken (demo)' : 'Place prescription here'}
                </Text>
                <Text style={[type.caption, { textAlign: 'center', marginTop: 4 }]}>
                  Keep all edges inside the frame · Good light · Hold steady
                </Text>
              </View>
              <View style={styles.cornerRow}>
                <Text style={styles.corner}>⌞</Text>
                <Text style={styles.corner}>⌟</Text>
              </View>
            </View>
            <Text style={[type.caption, { marginTop: 10 }]}>
              Tips: move closer if the edges are cut off. Take a retake if it is blurry — you get up to 3 tries,
              then you can talk to a pharmacist instead.
            </Text>
            <View style={{ marginTop: 12, gap: 12 }}>
              <SecondaryButton label={captured ? '✓ Photo taken (demo) — retake' : 'Take photo (demo)'} onPress={() => setCaptured(true)} />
            </View>
            {captured ? (
              <Text style={[type.caption, { marginTop: 8, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
                ✓ Photo looks clear enough to send (demo check only — the pharmacist makes the final check).
              </Text>
            ) : null}
          </View>
        ) : null}

        {path === 'gallery' ? (
          <View style={styles.frameBox}>
            <Text style={type.bodyStrong}>Gallery (demo)</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              In the live app this opens your photo gallery. Pick the clearest photo of the whole prescription.
            </Text>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label={captured ? '✓ Photo chosen (demo)' : 'Choose photo (demo)'} onPress={() => setCaptured(true)} />
            </View>
            {captured ? (
              <Text style={[type.caption, { marginTop: 8, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
                ✓ One photo chosen (demo). You can still change it before sending.
              </Text>
            ) : null}
          </View>
        ) : null}

        {path === 'pharmacy' ? (
          <View style={styles.frameBox}>
            <Text style={type.bodyStrong}>🏪 Green Cross Pharmacy, Ikeja</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              PCN № PCN-LAG-001234 · Licence verified 12 Mar 2026. Only this pharmacy’s pharmacist will see your photo.
            </Text>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label={captured ? '✓ Prescription ready to send (demo)' : 'Attach prescription (demo)'} onPress={() => setCaptured(true)} />
            </View>
          </View>
        ) : null}

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 8 }]}>Who is this prescription for?</Text>
        <View style={styles.chipWrap}>
          {WHO.map((w) => (
            <Chip key={w.id} label={w.label} selected={who === w.id} onPress={() => setWho(w.id)} />
          ))}
        </View>

        <Pressable
          onPress={() => { setConsent(!consent); setError(''); }}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: consent }}
          accessibilityLabel="Consent to share my prescription photo only with the dispensing pharmacy. The rider will never see it."
          style={({ pressed }) => [styles.consentRow, pressed && { opacity: 0.75 }]}
        >
          <View style={[styles.checkbox, consent && styles.checkboxChecked]}>
            {consent ? <Text style={styles.checkmark}>✓</Text> : null}
          </View>
          <Text style={[type.body, { flex: 1 }]}>
            I agree to share this prescription photo <Text style={{ fontWeight: '600' }}>only with the pharmacy dispensing my order</Text>.
            The rider and other pharmacies will never see it.
          </Text>
        </Pressable>
        {error ? (
          <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">⚠ {error}</Text>
        ) : null}

        <Text style={[type.caption, { marginTop: 16 }]}>
          Never share prescription photos outside Kemist. If your symptoms feel severe, call 112 — Kemist cannot help in an emergency.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  draftNote: {
    flexDirection: 'row', gap: 10, marginTop: 20, backgroundColor: C.successTint,
    borderWidth: 1, borderColor: '#BFE3CC', borderRadius: 16, padding: 14, alignItems: 'center',
  },
  pathCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 72,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16,
  },
  pathCardSelected: { borderWidth: 2, borderColor: C.ink },
  pathIcon: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  radio: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  radioSelected: { backgroundColor: C.blue, borderColor: C.blue },
  check: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '700' },
  frameBox: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  frameOverlay: {
    marginTop: 14, height: 210, borderRadius: 16, borderWidth: 2, borderColor: C.borderControl,
    borderStyle: 'dashed', backgroundColor: C.canvas, padding: 12,
  },
  cornerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  corner: { fontSize: 24, lineHeight: 26, color: C.blue, fontWeight: '700' },
  frameCenter: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  consentRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 24, minHeight: 48,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 16,
  },
  checkbox: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, marginTop: 2,
  },
  checkboxChecked: { backgroundColor: C.ink, borderColor: C.ink },
  checkmark: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '800' },
  successCard: {
    backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC', borderRadius: 24,
    padding: 20, alignItems: 'center', marginTop: 8,
  },
  successIcon: {
    width: 64, height: 64, borderRadius: 32, backgroundColor: C.success,
    alignItems: 'center', justifyContent: 'center',
  },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
};
