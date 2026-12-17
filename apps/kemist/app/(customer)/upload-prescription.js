import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const IMG = {
  rx: require('../../assets/images/prescription.jpg'),
  pharmacy: require('../../assets/images/medicine-bottle.jpg'),
};

const PATHS = [
  { id: 'camera', tint: '#F5F5F5', mark: 'camera', short: 'Camera', title: 'Photograph prescription', body: 'Use your camera now. We’ll show a frame — keep the whole page inside it.' },
  { id: 'gallery', tint: '#EDEDED', mark: 'image', short: 'Gallery', title: 'Choose from gallery', body: 'Pick a clear photo you already took. Check it is not blurry before sending.' },
  { id: 'pharmacy', tint: '#E8E8E8', mark: 'bag', short: 'My pharmacy', title: 'Send to my pharmacy', body: 'Send straight to Green Cross Pharmacy, Ikeja — your usual pharmacy.' },
];

const WHO = [
  { id: 'myself', label: 'Myself' },
  { id: 'child', label: 'My child' },
  { id: 'other', label: 'Someone I care for' },
];

function Mark({ name, size = 22, color = C.ink, weight = 1.8 }) {
  const s = size;
  const center = { alignItems: 'center', justifyContent: 'center' };
  const box = { width: s, height: s, ...center };
  if (name === 'camera') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.3, height: s * 0.1, backgroundColor: color, borderTopLeftRadius: 2, borderTopRightRadius: 2, marginBottom: -1 }} />
        <View style={{ width: s * 0.82, height: s * 0.58, borderWidth: weight, borderColor: color, borderRadius: 4, ...center }}>
          <View style={{ width: s * 0.24, height: s * 0.24, borderRadius: s, borderWidth: weight, borderColor: color }} />
        </View>
      </View>
    );
  }
  if (name === 'image') {
    return (
      <View style={box}>
        <View style={{ width: s * 0.86, height: s * 0.68, borderWidth: weight, borderColor: color, borderRadius: 4, justifyContent: 'flex-end', padding: s * 0.08 }}>
          <View style={{ position: 'absolute', top: s * 0.08, right: s * 0.1, width: s * 0.15, height: s * 0.15, borderRadius: s, backgroundColor: color }} />
          <View style={{ width: s * 0.44, height: weight, backgroundColor: color, transform: [{ rotate: '-32deg' }], marginBottom: s * 0.06 }} />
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
  if (name === 'clock') {
    return (
      <View style={[box, { width: s * 0.88, height: s * 0.88, borderRadius: s, borderWidth: weight, borderColor: color }]}>
        <View style={{ position: 'absolute', top: s * 0.2, width: weight, height: s * 0.22, backgroundColor: color, borderRadius: 2 }} />
        <View style={{ position: 'absolute', right: s * 0.2, top: s * 0.4, width: s * 0.2, height: weight, backgroundColor: color, borderRadius: 2 }} />
      </View>
    );
  }
  return <View style={box} />;
}

function AlertIcon() {
  return (
    <View style={styles.alertDot}>
      <Text style={styles.alertDotText}>!</Text>
    </View>
  );
}

// Upload prescription — 3 intake paths, camera permission asked in context only (on tap).
// Demo only: no real camera/gallery is opened; the framing overlay is a real-photo preview with a guide.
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
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.backGlyph}>‹</Text>
          </Pressable>
        </View>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
          <View style={styles.successCard} accessibilityRole="alert">
            <View style={styles.successIcon}>
              <Text style={styles.successCheck}>✓</Text>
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
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 10 }}>
              <View style={{ marginTop: 2 }}><Mark name="clock" size={18} color={C.ink} /></View>
              <Text style={[type.body, { flex: 1 }]}>
                Pharmacist reviewing → we’ll tell you if it is approved, or if we need a clearer photo or a substitution.
              </Text>
            </View>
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
      <View style={styles.topBar}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.7 }]}
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
        <View style={styles.stepPill}>
          <Text style={styles.stepPillText}>Step 1 of 2</Text>
        </View>
      </View>

      <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <Text style={type.title1} accessibilityRole="header">Upload prescription</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 6 }]}>
          Choose how to send it. A licensed pharmacist — not an app — will review it.
        </Text>

        <View style={styles.draftNote} accessibilityRole="status">
          <View style={styles.draftCheck}><Text style={styles.draftCheckText}>✓</Text></View>
          <Text style={[type.caption, { flex: 1, color: C.ink, fontWeight: '600' }]}>
            Draft saved on this phone — you can leave and finish later. Nothing is sent until you tap “Send to pharmacist”.
          </Text>
        </View>

        <Text style={[type.bodyStrong, { marginTop: 22, marginBottom: 10 }]}>How do you want to send it?</Text>
        <View style={styles.pathRow} accessibilityLabel="Choose how to send your prescription">
          {PATHS.map((p) => {
            const selected = path === p.id;
            return (
              <Pressable
                key={p.id}
                onPress={() => { setPath(p.id); setCaptured(false); setError(''); }}
                accessibilityRole="radio"
                accessibilityState={{ selected }}
                accessibilityLabel={`${p.title}. ${p.body}`}
                style={({ pressed }) => [styles.pathCard, { backgroundColor: p.tint }, selected && styles.pathCardSelected, pressed && { opacity: 0.9 }]}
              >
                <View style={styles.pathIcon}>
                  <Mark name={p.mark} size={22} color={C.ink} />
                </View>
                <Text style={styles.pathShort}>{p.short}</Text>
                <View style={[styles.radio, selected && styles.radioSelected]}>
                  {selected ? <Text style={styles.radioCheck}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
        <Text style={[type.caption, { marginTop: 10 }]}>
          {PATHS.find((p) => p.id === path).title} — {PATHS.find((p) => p.id === path).body}
        </Text>

        {path === 'camera' ? (
          <View style={styles.frameBox}>
            <Text style={type.bodyStrong}>Camera frame (demo)</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              In the live app, your camera permission is asked only now — when you tap below.
            </Text>
            <View
              style={styles.preview}
              accessibilityLabel={captured ? 'Photo taken. Prescription is inside the frame.' : 'Framing guide. Keep all four corners of the prescription inside the dashed frame.'}
            >
              <Image source={IMG.rx} style={styles.previewImage} resizeMode="cover" accessibilityLabel="Example prescription on a table" />
              <View style={[styles.previewScrim, { backgroundColor: captured ? 'rgba(20,20,20,0.12)' : 'rgba(20,20,20,0.46)' }]} />
              <View style={styles.frameOverlay}>
                <View style={styles.frameCenter}>
                  {captured ? (
                    <View style={styles.capturedPill}>
                      <Text style={styles.capturedCheck}>✓</Text>
                      <Text style={styles.capturedText}>Photo taken (demo)</Text>
                    </View>
                  ) : (
                    <>
                      <Mark name="camera" size={30} color="#FFFFFF" />
                      <Text style={styles.frameTitle}>Place prescription here</Text>
                      <Text style={styles.frameCaption}>Keep all edges inside the frame · Good light · Hold steady</Text>
                    </>
                  )}
                </View>
                <View style={styles.cornerRow}>
                  <Text style={styles.corner}>⌞</Text>
                  <Text style={styles.corner}>⌟</Text>
                </View>
              </View>
            </View>
            <Text style={[type.caption, { marginTop: 10 }]}>
              Tips: move closer if the edges are cut off. Take a retake if it is blurry — you get up to 3 tries,
              then you can talk to a pharmacist instead.
            </Text>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label={captured ? 'Photo taken (demo) — retake' : 'Take photo (demo)'} onPress={() => setCaptured(true)} />
            </View>
            {captured ? (
              <View style={styles.inlineStatus} accessibilityRole="status">
                <Text style={styles.inlineStatusCheck}>✓</Text>
                <Text style={[type.caption, { flex: 1, color: C.ink, fontWeight: '600' }]}>
                  Photo looks clear enough to send (demo check only — the pharmacist makes the final check).
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {path === 'gallery' ? (
          <View style={styles.frameBox}>
            <Text style={type.bodyStrong}>Gallery (demo)</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              In the live app this opens your photo gallery. Pick the clearest photo of the whole prescription.
            </Text>
            <View style={styles.previewSmall}>
              <Image source={IMG.rx} style={styles.previewImage} resizeMode="cover" accessibilityLabel="Example prescription photo" />
              <View style={styles.previewScrimSmall} />
              <View style={styles.previewLabel}>
                <Text style={styles.previewLabelText}>{captured ? 'Photo chosen (demo)' : 'Example: a clear, well-lit page'}</Text>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label={captured ? 'Photo chosen (demo)' : 'Choose photo (demo)'} onPress={() => setCaptured(true)} />
            </View>
            {captured ? (
              <View style={styles.inlineStatus} accessibilityRole="status">
                <Text style={styles.inlineStatusCheck}>✓</Text>
                <Text style={[type.caption, { flex: 1, color: C.ink, fontWeight: '600' }]}>
                  One photo chosen (demo). You can still change it before sending.
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}

        {path === 'pharmacy' ? (
          <View style={styles.frameBox}>
            <Text style={type.bodyStrong}>Green Cross Pharmacy, Ikeja</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              PCN № PCN-LAG-001234 · Licence verified 12 Mar 2026. Only this pharmacy’s pharmacist will see your photo.
            </Text>
            <View style={styles.previewSmall}>
              <Image source={IMG.pharmacy} style={styles.previewImage} resizeMode="cover" accessibilityLabel="Pharmacist in a white coat checking a medicine box" />
              <View style={styles.previewScrimSmall} />
              <View style={styles.previewLabel}>
                <Text style={styles.previewLabelText}>Pharmacist Funmi Okafor · PCN № PCN-LAG-04521</Text>
              </View>
            </View>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label={captured ? 'Prescription ready to send (demo)' : 'Attach prescription (demo)'} onPress={() => setCaptured(true)} />
            </View>
          </View>
        ) : null}

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 10 }]}>Who is this prescription for?</Text>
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
          style={({ pressed }) => [styles.consentRow, consent && styles.consentRowChecked, pressed && { opacity: 0.8 }]}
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
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8 }} accessibilityRole="alert">
            <AlertIcon />
            <Text style={[type.captionDanger, { flex: 1, color: C.ink, fontWeight: '600' }]}>{error}</Text>
          </View>
        ) : null}

        <Text style={[type.caption, { marginTop: 16 }]}>
          Never share prescription photos outside Kemist. If your symptoms feel severe, call 112 — Kemist cannot help in an emergency.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 56 },
  backBtn: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
  },
  backGlyph: { fontFamily: FONT, fontSize: 30, lineHeight: 32, fontWeight: '600', color: C.ink, marginTop: -2 },
  stepPill: {
    backgroundColor: C.ink, borderRadius: 999, minHeight: 32, paddingHorizontal: 12,
    alignItems: 'center', justifyContent: 'center',
  },
  stepPillText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '700', color: '#FFFFFF' },
  draftNote: {
    flexDirection: 'row', gap: 10, marginTop: 16, backgroundColor: C.paper,
    borderWidth: 1, borderColor: C.borderDecor, borderRadius: 18, padding: 12, alignItems: 'center',
  },
  draftCheck: { width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  draftCheckText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '800', color: '#FFFFFF' },
  pathRow: { flexDirection: 'row', gap: 8 },
  pathCard: {
    flex: 1, minHeight: 124, borderRadius: 20, padding: 10, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#E4E4E4', gap: 8, position: 'relative',
  },
  pathCardSelected: { borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper },
  pathIcon: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    alignItems: 'center', justifyContent: 'center',
  },
  pathShort: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '600', color: C.ink, textAlign: 'center' },
  radio: {
    position: 'absolute', top: 8, right: 8, width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  radioSelected: { backgroundColor: C.ink, borderColor: C.ink },
  radioCheck: { fontFamily: FONT, color: '#FFFFFF', fontSize: 12, lineHeight: 15, fontWeight: '800' },
  frameBox: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  preview: {
    marginTop: 14, height: 220, borderRadius: 18, overflow: 'hidden', backgroundColor: C.ink,
    justifyContent: 'center',
  },
  previewSmall: { marginTop: 14, height: 140, borderRadius: 16, overflow: 'hidden', backgroundColor: C.ink, justifyContent: 'flex-end' },
  previewImage: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  previewScrim: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  previewScrimSmall: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(20,20,20,0.2)' },
  frameOverlay: {
    position: 'absolute', top: 14, left: 14, right: 14, bottom: 14, borderWidth: 1.5, borderColor: '#FFFFFF',
    borderStyle: 'dashed', borderRadius: 12, padding: 8, justifyContent: 'space-between',
  },
  cornerRow: { flexDirection: 'row', justifyContent: 'space-between' },
  corner: { fontFamily: FONT, fontSize: 22, lineHeight: 24, color: '#FFFFFF', fontWeight: '700' },
  frameCenter: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  frameTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: '#FFFFFF', marginTop: 8, textAlign: 'center' },
  frameCaption: { fontFamily: FONT, fontSize: 14, lineHeight: 19, color: 'rgba(255,255,255,0.9)', textAlign: 'center', marginTop: 4 },
  capturedPill: {
    flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.paper,
    borderRadius: 999, paddingHorizontal: 14, minHeight: 48,
  },
  capturedCheck: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '800', color: C.ink },
  capturedText: { fontFamily: FONT, fontSize: 15, lineHeight: 20, fontWeight: '700', color: C.ink },
  previewLabel: {
    alignSelf: 'flex-start', margin: 10, backgroundColor: 'rgba(20,20,20,0.78)', borderRadius: 999,
    paddingHorizontal: 12, minHeight: 32, justifyContent: 'center',
  },
  previewLabelText: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: '600', color: '#FFFFFF' },
  inlineStatus: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 10 },
  inlineStatusCheck: { fontFamily: FONT, fontSize: 15, lineHeight: 20, fontWeight: '800', color: C.ink },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  consentRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 22, minHeight: 48,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 18, padding: 14,
  },
  consentRowChecked: { borderColor: C.ink },
  checkbox: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, marginTop: 2,
  },
  checkboxChecked: { backgroundColor: C.ink, borderColor: C.ink },
  checkmark: { color: '#FFFFFF', fontFamily: FONT, fontSize: 16, lineHeight: 20, fontWeight: '800' },
  alertDot: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  alertDotText: { fontFamily: FONT, fontSize: 13, lineHeight: 16, fontWeight: '800', color: '#FFFFFF' },
  successCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24,
    padding: 20, alignItems: 'center', marginTop: 8,
  },
  successIcon: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  successCheck: { fontFamily: FONT, fontSize: 30, lineHeight: 36, fontWeight: '800', color: '#FFFFFF' },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
};
