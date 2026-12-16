import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const JOBS_BY_ID = {
  'job-1': {
    id: 'job-1',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    pickupArea: 'Ikeja GRA',
    dropoffArea: 'Allen Avenue, Ikeja',
    items: 3,
    rxHandleCare: true,
    coldChain: false,
    fare: 1450,
  },
  'job-2': {
    id: 'job-2',
    pharmacy: "St. Mary's Pharmacy — Ikeja",
    pickupArea: 'Ikeja',
    dropoffArea: 'Oregun Road, Ikeja',
    items: 1,
    rxHandleCare: false,
    coldChain: false,
    fare: 1250,
  },
  'job-3': {
    id: 'job-3',
    pharmacy: 'Green Cross Pharmacy — Ikeja',
    pickupArea: 'Ikeja GRA',
    dropoffArea: 'Ogba, Berger',
    items: 2,
    rxHandleCare: false,
    coldChain: true,
    fare: 1800,
  },
  'job-4': {
    id: 'job-4',
    pharmacy: 'CarePoint Pharmacy — Maryland',
    pickupArea: 'Maryland',
    dropoffArea: 'Anthony Village, Maryland',
    items: 4,
    rxHandleCare: true,
    coldChain: false,
    fare: 1650,
  },
};

const DEMO_HANDOVER_CODE = '4821';

function formatNaira(n) {
  return `₦${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

function CheckRow({ label, desc, checked, onToggle, accessibilityHint }) {
  return (
    <Pressable
      onPress={onToggle}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => [styles.checkRow, pressed && { opacity: 0.8 }]}
    >
      <View style={[styles.checkbox, checked && styles.checkboxChecked]}>
        {checked ? <Text style={styles.checkmark}>✓</Text> : null}
      </View>
      <View style={{ flex: 1 }}>
        <Text style={type.bodyStrong}>{label}</Text>
        {desc ? <Text style={[type.caption, { marginTop: 2 }]}>{desc}</Text> : null}
      </View>
      <Text style={[type.caption, { fontWeight: '600', color: checked ? C.success : C.text2 }]}>
        {checked ? '✓ Done' : 'Tap to confirm'}
      </Text>
    </Pressable>
  );
}

// Pickup confirmation — 3-step checklist + pharmacy handover (photo/OTP placeholder, demo) + “pharmacy not ready” escape.
export default function Pickup() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const jobId = params.jobId || 'job-1';
  const job = JOBS_BY_ID[jobId] || JOBS_BY_ID['job-1'];

  const [sealed, setSealed] = useState(false);
  const [countOk, setCountOk] = useState(false);
  const [coldOk, setColdOk] = useState(false);
  const [photoAdded, setPhotoAdded] = useState(false);
  const [handoverOtp, setHandoverOtp] = useState('');
  const [notReadyOpen, setNotReadyOpen] = useState(false);
  const [notice, setNotice] = useState('');

  const allChecks = sealed && countOk && (!job.coldChain || coldOk);
  const otpOk = handoverOtp === DEMO_HANDOVER_CODE;
  const handoverDone = photoAdded || otpOk;
  const canContinue = allChecks && handoverDone;

  const helper = !allChecks
    ? 'Tick every check above to continue.'
    : !handoverDone
      ? 'Confirm handover with the pharmacy to continue.'
      : 'All done — you can continue to delivery.';

  function onContinue() {
    if (!canContinue) return;
    router.push({ pathname: '/(rider)/deliver', params: { role, jobId: job.id } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <Text
            style={[type.caption, { textAlign: 'center', marginBottom: 8, minHeight: 20, color: canContinue ? C.success : C.text2, fontWeight: canContinue ? '600' : '400' }]}
            accessibilityRole="status"
          >
            {canContinue ? '✓ ' : ''}{helper}
          </Text>
          <PrimaryButton label="Continue to delivery" onPress={onContinue} disabled={!canContinue} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace({ pathname: '/(rider)/job-detail', params: { role, jobId: job.id } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Pickup at pharmacy</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Check the bag with the pharmacist before you leave.
        </Text>

        {/* Job summary */}
        <View style={styles.card}>
          <Text style={type.bodyStrong}>{job.pharmacy}</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>
            Pickup area: {job.pickupArea} · Dropoff area: {job.dropoffArea}
          </Text>
          <Text style={[type.caption, { marginTop: 4, fontVariant: ['tabular-nums'] }]}>
            {job.items} {job.items === 1 ? 'item' : 'items'} · Fare {formatNaira(job.fare)}
          </Text>
          {job.rxHandleCare ? (
            <Text style={[type.caption, { marginTop: 6, color: C.amber, fontWeight: '700' }]}>
              ⚠ Rx — handle with care. Keep the bag sealed.
            </Text>
          ) : null}
          {job.coldChain ? (
            <Text style={[type.caption, { marginTop: 6, color: C.blueDark, fontWeight: '700' }]}>
              ❄ Cold-chain items on this job.
            </Text>
          ) : null}
        </View>

        {/* 3-step checklist */}
        <Text style={[type.title2, { marginTop: 24 }]}>Check with the pharmacist</Text>
        <View style={{ gap: 12, marginTop: 12 }}>
          <CheckRow
            label="1. Sealed bag received"
            desc="Pharmacist handed you the sealed bag. The seal is not broken."
            checked={sealed}
            onToggle={() => setSealed(!sealed)}
            accessibilityHint="Tick when you have the sealed bag"
          />
          <CheckRow
            label={`2. Item count matches — ${job.items} ${job.items === 1 ? 'item' : 'items'}`}
            desc="Count the items on the bag label against this job."
            checked={countOk}
            onToggle={() => setCountOk(!countOk)}
            accessibilityHint="Tick when the item count matches"
          />
          {job.coldChain ? (
            <CheckRow
              label="3. Cold-chain bag kept cool"
              desc="Cold bag is sealed, upright and out of the sun."
              checked={coldOk}
              onToggle={() => setColdOk(!coldOk)}
              accessibilityHint="Tick when the cold-chain bag is sealed and cool"
            />
          ) : (
            <View style={styles.noColdRow} accessibilityLabel="No cold-chain items on this job">
              <Text style={{ fontSize: 18, color: C.success, fontWeight: '800' }}>✓</Text>
              <View style={{ flex: 1 }}>
                <Text style={type.bodyStrong}>3. No cold-chain items</Text>
                <Text style={[type.caption, { marginTop: 2 }]}>Nothing extra to keep cool on this job.</Text>
              </View>
            </View>
          )}
        </View>

        {/* Pharmacy handover confirmation */}
        <View style={styles.card}>
          <Text style={type.title2}>Pharmacy handover</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>
            Confirm the pharmacy handed this sealed bag to you — photo or code (demo placeholders).
          </Text>
          <Pressable
            onPress={() => setPhotoAdded(!photoAdded)}
            accessibilityRole="button"
            accessibilityState={{ selected: photoAdded }}
            accessibilityLabel={photoAdded ? 'Photo of sealed bag added (demo). Tap to remove.' : 'Add photo of sealed bag (demo)'}
            style={({ pressed }) => [
              styles.handoverBtn,
              photoAdded && styles.handoverBtnDone,
              pressed && { opacity: 0.7 },
            ]}
          >
            <Text style={[styles.handoverBtnText, photoAdded && { color: C.success }]}>
              {photoAdded ? '✓ Photo of sealed bag added (demo)' : 'Add photo of sealed bag (demo)'}
            </Text>
          </Pressable>

          <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Or enter pharmacy handover code</Text>
          <TextInput
            value={handoverOtp}
            onChangeText={(t) => setHandoverOtp(t.replace(/\D/g, '').slice(0, 4))}
            placeholder="4-digit code from pharmacy"
            placeholderTextColor={C.text3}
            keyboardType="number-pad"
            accessibilityLabel="Pharmacy handover code, 4 digits (demo)"
            style={[
              styles.input,
              handoverOtp.length === 4 ? (otpOk ? styles.inputOk : styles.inputError) : null,
            ]}
          />
          {handoverOtp.length === 4 && !otpOk ? (
            <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">
              ⚠ That code doesn’t match. Ask the pharmacy for the handover code.
            </Text>
          ) : otpOk ? (
            <Text style={[type.caption, { marginTop: 6, color: C.success, fontWeight: '600' }]} accessibilityRole="alert">
              ✓ Handover code accepted.
            </Text>
          ) : null}
          <View style={styles.demoBox}>
            <Text style={type.caption}>
              <Text style={{ fontWeight: '700', color: C.text1 }}>Demo code:</Text>{' '}
              <Text style={{ fontVariant: ['tabular-nums'], fontWeight: '700' }}>{DEMO_HANDOVER_CODE}</Text>
              {' '}— or add the demo photo above. In the live app the pharmacy confirms in their app / camera.
            </Text>
          </View>
        </View>

        {/* Pharmacy not ready escape */}
        <View style={{ alignItems: 'flex-start', marginTop: 12 }}>
          <GhostLinkButton label="Pharmacy not ready?" onPress={() => setNotReadyOpen(!notReadyOpen)} />
        </View>
        {notReadyOpen ? (
          <View style={styles.notReadyBox} accessibilityRole="alert">
            <Text style={[type.bodyStrong, { color: C.amber }]}>Pharmacy not ready yet?</Text>
            <Text style={[type.caption, { color: C.amber, marginTop: 4 }]}>
              Tell dispatch — we will message the pharmacy and hold your job so you do not lose the fare. You can also keep waiting here.
            </Text>
            <Pressable
              onPress={() => setNotice('Dispatch notified (demo). Job held for 10 minutes — we will update you here. Keep checking with the pharmacy.')}
              accessibilityRole="button"
              accessibilityLabel="Tell dispatch the pharmacy is not ready (demo)"
              style={({ pressed }) => [styles.noticeBtn, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.noticeBtnText}>Tell dispatch — pharmacy not ready (demo)</Text>
            </Pressable>
            <View style={{ alignItems: 'flex-start', marginTop: 4 }}>
              <GhostLinkButton label="Keep waiting here" onPress={() => setNotReadyOpen(false)} />
            </View>
          </View>
        ) : null}
        {notice ? (
          <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="alert">
            ✓ {notice}
          </Text>
        ) : null}

        <Text style={[type.caption, { marginTop: 16 }]}>
          If connection drops at pickup, your confirmation is saved on this phone and sent when you are back online (demo).
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  checkRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64,
    backgroundColor: C.paper, borderRadius: 16, borderWidth: 1, borderColor: C.borderDecor, padding: 14,
  },
  noColdRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64,
    backgroundColor: C.canvas, borderRadius: 16, borderWidth: 1, borderColor: C.borderDecor, padding: 14,
  },
  checkbox: {
    width: 32, height: 32, borderRadius: 10, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  checkboxChecked: { backgroundColor: C.ink, borderColor: C.ink },
  checkmark: { color: '#FFFFFF', fontSize: 18, lineHeight: 22, fontWeight: '800' },
  handoverBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12,
  },
  handoverBtnDone: { backgroundColor: C.successTint, borderColor: C.success },
  handoverBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textAlign: 'center' },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 18, lineHeight: 24, color: C.text1,
    fontVariant: ['tabular-nums'],
  },
  inputOk: { borderColor: C.success },
  inputError: { borderColor: C.danger },
  demoBox: {
    marginTop: 12, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
  notReadyBox: {
    marginTop: 12, backgroundColor: C.amberTint, borderRadius: 16, padding: 14,
  },
  noticeBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12,
  },
  noticeBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textAlign: 'center' },
};
