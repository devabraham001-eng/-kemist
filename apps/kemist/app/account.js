import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, ScreenShell, SecondaryButton, type, FONT } from '../components/ui';

const ROLE_LABEL = { customer: 'Customer', pharmacy: 'Pharmacy', rider: 'Rider' };

const PERSONA_NAME = 'Adaeze Obi';
const PERSONA_AREA = 'Ikeja, Lagos';

// Per-role verification (demo constants). Key: verified | pending | notstarted.
const ROLES = [
  {
    id: 'customer',
    icon: '🛒',
    name: 'Customer',
    promise: 'Buy medicine from nearby licensed pharmacies.',
    need: 'No documents needed to buy.',
    status: 'verified',
    statusLabel: '✓ Verified',
    statusNote: 'Verified — no documents needed to buy.',
    gateTitle: '',
  },
  {
    id: 'pharmacy',
    icon: '🏪',
    name: 'Pharmacy',
    promise: 'Sell medicine as a pharmacy.',
    need: 'You’ll need: PCN licence and premises details.',
    status: 'pending',
    statusLabel: '◷ Pending documents',
    statusNote: 'Verification needed before you can sell.',
    gateTitle: 'Verification needed first',
    gateBody: 'You cannot switch to Pharmacy yet. Selling medicine needs your PCN licence and premises details verified first. Finish verification, then you can switch here. (Demo: switching stays blocked on this screen until verification is complete.)',
    gateButton: 'Continue pharmacy verification',
    gatePathname: '/seller-onboarding',
  },
  {
    id: 'rider',
    icon: '🏍️',
    name: 'Rider',
    promise: 'Deliver orders to customers nearby.',
    need: 'You’ll need: ID, a phone and means of transport.',
    status: 'notstarted',
    statusLabel: '○ Not started',
    statusNote: 'Verification needed before you can deliver.',
    gateTitle: 'Verification needed first',
    gateBody: 'You cannot switch to Rider yet. Delivering orders needs your ID, selfie, bike and bank details verified first. Start verification, then you can switch here. (Demo: switching stays blocked on this screen until verification is complete.)',
    gateButton: 'Start rider verification',
    gatePathname: '/documents',
  },
];

const NOTIFICATIONS = [
  { id: 'orders', title: 'Order updates', helper: 'Confirmed, packed and delivered messages.' },
  { id: 'rx', title: 'Prescription reviewed', helper: 'When the pharmacist approves or queries your prescription.' },
  { id: 'arriving', title: 'Rider arriving', helper: 'When your rider is close to your door.' },
];

function maskPhone(phone) {
  const p = String(phone || '08031234567').replace(/\D/g, '');
  if (p.length >= 7) return `${p.slice(0, 4)} ••• ${p.slice(-4)}`;
  return p || '0803 ••• 4567';
}

function StatusChip({ status, label }) {
  const style =
    status === 'verified' ? styles.chipVerified : status === 'pending' ? styles.chipPending : styles.chipNotStarted;
  const textStyle =
    status === 'verified' ? styles.chipTextVerified : status === 'pending' ? styles.chipTextPending : styles.chipTextNotStarted;
  return (
    <View style={[styles.statusChip, style]} accessibilityLabel={`Verification status: ${label}`}>
      <Text style={[styles.statusChipText, textStyle]}>{label}</Text>
    </View>
  );
}

// Account & settings hub — shared by all roles. Role switching is local demo state and is
// gated on verification (skill rule 12); health-data consent is granular and withdrawable (§10).
export default function Account() {
  const params = useLocalSearchParams();
  const rawRole = Array.isArray(params.role) ? params.role[0] : params.role;
  const initialRole = ['customer', 'pharmacy', 'rider'].includes(rawRole) ? rawRole : 'customer';
  const maskedPhone = maskPhone(Array.isArray(params.phone) ? params.phone[0] : params.phone);

  const [currentRole, setCurrentRole] = useState(initialRole);
  const [pendingRole, setPendingRole] = useState(null); // role id blocked by verification gate
  const [roleNotice, setRoleNotice] = useState('');

  const [notifs, setNotifs] = useState({ orders: true, rx: true, arriving: false });

  const [consentGiven, setConsentGiven] = useState(true);
  const [consentConfirm, setConsentConfirm] = useState(false);
  const [consentNotice, setConsentNotice] = useState('');

  const [showPrivacy, setShowPrivacy] = useState(false);
  const [exportMsg, setExportMsg] = useState('');
  const [deleteState, setDeleteState] = useState('idle'); // idle | confirm | done

  function onSelectRole(r) {
    if (r.id === currentRole) {
      setPendingRole(null);
      setRoleNotice(`You are already using ${r.name} (demo).`);
      return;
    }
    if (r.id === 'customer') {
      setCurrentRole('customer');
      setPendingRole(null);
      setRoleNotice('✓ Switched to Customer (demo). No documents are needed to buy medicine.');
      return;
    }
    // Pharmacy / rider: verification required first — do not switch silently.
    setPendingRole(r.id);
    setRoleNotice('');
  }

  const gateRole = ROLES.find((r) => r.id === pendingRole) || null;

  return (
    <ScreenShell footer={<EmergencyFooter />}>
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Account &amp; settings</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Your profile, role, notifications and privacy choices — all in one place.
        </Text>

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Demo account.</Text>{' '}
            Changes here stay on this phone only — nothing is saved or sent.
          </Text>
        </View>

        {/* Profile summary */}
        <View style={styles.profileCard} accessibilityLabel={`${PERSONA_NAME}, phone ${maskedPhone}, current role ${ROLE_LABEL[currentRole]}`}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>AO</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={type.title2}>{PERSONA_NAME}</Text>
            <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
              {maskedPhone} · {PERSONA_AREA}
            </Text>
            <View style={styles.rolePill}>
              <Text style={styles.rolePillText}>{ROLE_LABEL[currentRole]} · current role</Text>
            </View>
          </View>
        </View>

        {/* Shortcuts */}
        <View style={styles.card}>
          <Pressable
            onPress={() => router.push({ pathname: '/addresses', params: { role: currentRole } })}
            accessibilityRole="button"
            accessibilityLabel="Saved addresses. Home, Mum's and more, with delivery fee and time per address."
            style={({ pressed }) => [styles.navRow, pressed && { opacity: 0.75 }]}
          >
            <Text style={{ fontSize: 22 }}>📍</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Saved addresses</Text>
              <Text style={type.caption}>Home, Mum’s and more — delivery fee and time per address.</Text>
            </View>
            <Text style={[type.bodyStrong, { color: C.blue }]}>›</Text>
          </Pressable>
          <Pressable
            onPress={() => router.push({ pathname: '/help', params: { role: currentRole } })}
            accessibilityRole="button"
            accessibilityLabel="Help and support. Answers, contact options and emergencies."
            style={({ pressed }) => [styles.navRow, styles.navRowDivider, pressed && { opacity: 0.75 }]}
          >
            <Text style={{ fontSize: 22 }}>💬</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Help &amp; support</Text>
              <Text style={type.caption}>Answers, contact options and who to call in an emergency.</Text>
            </View>
            <Text style={[type.bodyStrong, { color: C.blue }]}>›</Text>
          </Pressable>
        </View>

        {/* Switch role */}
        <Text style={[type.title2, { marginTop: 24 }]}>Switch role</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          One Kemist account, three ways to use it. Pharmacy selling and rider delivering need verification first — switching here is demo-only.
        </Text>
        <View style={{ gap: 12, marginTop: 12 }} accessibilityLabel="Choose a role to switch to">
          {ROLES.map((r) => {
            const isCurrent = currentRole === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => onSelectRole(r)}
                accessibilityRole="radio"
                accessibilityState={{ selected: isCurrent }}
                accessibilityLabel={`${r.name}. ${r.promise} ${r.need} Verification status: ${r.statusLabel}. ${r.statusNote}${isCurrent ? ' This is your current role.' : ''}`}
                style={({ pressed }) => [styles.roleCard, isCurrent && styles.roleCardCurrent, pressed && { opacity: 0.85 }]}
              >
                <View style={styles.roleIcon}>
                  <Text style={{ fontSize: 28, lineHeight: 34 }}>{r.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.title2}>{r.name}</Text>
                  <Text style={[type.caption, { marginTop: 2 }]}>{r.promise}</Text>
                  <Text style={[type.caption, { marginTop: 2, color: C.text1, fontWeight: '600' }]}>{r.need}</Text>
                  <View style={{ marginTop: 8 }}>
                    <StatusChip status={r.status} label={r.statusLabel} />
                  </View>
                  <Text style={[type.caption, { marginTop: 6 }]}>{r.statusNote}</Text>
                </View>
                <View style={[styles.radio, isCurrent && styles.radioSelected]}>
                  {isCurrent ? <Text style={styles.check}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        {roleNotice ? (
          <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
            {roleNotice}
          </Text>
        ) : null}

        {gateRole ? (
          <View style={styles.gateBox} accessibilityRole="alert">
            <Text style={[type.bodyStrong, { color: C.amber }]}>⚠ {gateRole.gateTitle} — {gateRole.name}</Text>
            <Text style={[type.caption, { marginTop: 6, color: C.amber }]}>{gateRole.gateBody}</Text>
            <View style={{ marginTop: 12 }}>
              <SecondaryButton
                label={gateRole.gateButton}
                onPress={() => router.push({ pathname: gateRole.gatePathname, params: { role: gateRole.id } })}
              />
            </View>
            <View style={{ alignItems: 'flex-start', marginTop: 4 }}>
              <GhostLinkButton label="Not now" onPress={() => setPendingRole(null)} />
            </View>
          </View>
        ) : null}

        {/* Notifications */}
        <Text style={[type.title2, { marginTop: 24 }]}>Notifications</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Kemist asks for notification permission after your first order — these switches choose what you get here (demo).
        </Text>
        <View style={styles.card}>
          {NOTIFICATIONS.map((n, i) => {
            const on = !!notifs[n.id];
            return (
              <Pressable
                key={n.id}
                onPress={() => setNotifs({ ...notifs, [n.id]: !on })}
                accessibilityRole="switch"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`${n.title} notifications, ${on ? 'on' : 'off'}. ${n.helper} Tap to turn ${on ? 'off' : 'on'}.`}
                style={({ pressed }) => [styles.toggleRow, i > 0 && styles.toggleDivider, pressed && { opacity: 0.8 }]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={type.bodyStrong}>{n.title}</Text>
                  <Text style={type.caption}>{n.helper}</Text>
                  <Text style={[type.caption, { marginTop: 2, color: on ? C.success : C.text2, fontWeight: '600' }]}>
                    {on ? '✓ On' : '○ Off'}
                  </Text>
                </View>
                <View style={[styles.togglePill, on && styles.togglePillOn]}>
                  <Text style={[styles.togglePillText, on && styles.togglePillTextOn]}>{on ? 'ON' : 'OFF'}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {/* Health-data consent */}
        <Text style={[type.title2, { marginTop: 24 }]}>Your health-data consent</Text>
        <View style={styles.card}>
          {consentGiven ? (
            <View style={[styles.statusChip, styles.chipVerified]} accessibilityLabel="Consent status: given">
              <Text style={[styles.statusChipText, styles.chipTextVerified]}>✓ Consent given</Text>
            </View>
          ) : (
            <View style={[styles.statusChip, styles.chipPending]} accessibilityLabel="Consent status: withdrawn">
              <Text style={[styles.statusChipText, styles.chipTextPending]}>◷ Consent withdrawn</Text>
            </View>
          )}
          <Text style={[type.body, { marginTop: 12 }]}>
            {consentGiven
              ? 'Kemist may use your phone number and health information — including your prescriptions — only to fulfil your orders. Your prescription is seen only by the pharmacy treating your order; riders never see prescription images.'
              : 'Kemist is not processing your health information while consent is withdrawn. Prescription ordering is paused until you give consent again.'}
          </Text>
          <Text style={[type.caption, { marginTop: 8 }]}>
            This consent is separate from marketing messages, was not pre-ticked at sign-up, and you can withdraw it any time here. Withdrawing does not delete your account or past order records kept as required by law (demo).
          </Text>

          {consentConfirm ? (
            <View style={styles.dangerBox} accessibilityRole="alert">
              <Text style={[type.bodyStrong, { color: C.danger }]}>Withdraw health-data consent?</Text>
              <Text style={[type.caption, { marginTop: 6 }]}>
                If you withdraw: we stop using your prescription and health information to fulfil orders, and you cannot order prescription-only medicine until you give consent again. Your account stays open, and you can give consent again below. Demo only — nothing changes outside this phone.
              </Text>
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                <Pressable
                  onPress={() => setConsentConfirm(false)}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel withdrawing health-data consent"
                  style={({ pressed }) => [styles.inlineBtn, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.inlineBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => { setConsentGiven(false); setConsentConfirm(false); setConsentNotice('✓ Health-data consent withdrawn (demo). Prescription ordering is paused.'); }}
                  accessibilityRole="button"
                  accessibilityLabel="Yes, withdraw health-data consent"
                  style={({ pressed }) => [styles.inlineBtnDanger, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.inlineBtnDangerText}>Yes, withdraw consent</Text>
                </Pressable>
              </View>
            </View>
          ) : consentGiven ? (
            <Pressable
              onPress={() => setConsentConfirm(true)}
              accessibilityRole="button"
              accessibilityLabel="Withdraw health-data consent. You will be asked to confirm first."
              style={({ pressed }) => [styles.dangerOutlineBtn, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.dangerOutlineText}>Withdraw health-data consent</Text>
            </Pressable>
          ) : (
            <View style={{ marginTop: 12 }}>
              <SecondaryButton
                label="Give health-data consent again"
                onPress={() => { setConsentGiven(true); setConsentNotice('✓ Health-data consent given again (demo).'); }}
              />
            </View>
          )}

          {consentNotice ? (
            <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
              {consentNotice}
            </Text>
          ) : null}
        </View>

        {/* Privacy Notice */}
        <View style={{ alignItems: 'flex-start', marginTop: 8 }}>
          <GhostLinkButton
            label={showPrivacy ? 'Hide Privacy Notice summary' : 'Read the Privacy Notice (summary)'}
            onPress={() => setShowPrivacy(!showPrivacy)}
          />
        </View>
        {showPrivacy ? (
          <View style={styles.privacyBox} accessibilityRole="alert">
            <Text style={type.bodyStrong}>Privacy Notice (summary)</Text>
            <Text style={[type.caption, { marginTop: 6 }]}>
              Kemist collects the minimum needed to fulfil your order. Your prescription is seen only by the pharmacy treating your order — never by your rider. Your phone number is used for sign-in, delivery and order updates.
            </Text>
            <Text style={[type.caption, { marginTop: 8 }]}>
              Under the Nigeria Data Protection Act you can ask for a copy of your data (Export my data below), ask us to delete your account, and withdraw health-data consent any time above. For privacy questions, use Help &amp; support. (Demo text — full notice comes with legal review, not legal advice.)
            </Text>
          </View>
        ) : null}

        {/* Export my data */}
        <Text style={[type.title2, { marginTop: 24 }]}>Your data</Text>
        <Pressable
          onPress={() => setExportMsg('Export requested (demo). In the live app we would send you a secure download link with your profile, addresses and order history. Nothing was downloaded from this screen.')}
          accessibilityRole="button"
          accessibilityLabel="Export my data. Download a copy of your profile, addresses and order history. Demo only, nothing is downloaded."
          style={({ pressed }) => [styles.card, { marginTop: 12 }, pressed && { opacity: 0.8 }]}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <Text style={{ fontSize: 22 }}>📥</Text>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Export my data</Text>
              <Text style={type.caption}>A copy of your profile, addresses and order history (demo — nothing is downloaded here).</Text>
            </View>
            <Text style={[type.bodyStrong, { color: C.blue }]}>›</Text>
          </View>
        </Pressable>
        {exportMsg ? (
          <Text style={[type.caption, { marginTop: 8, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
            ✓ {exportMsg}
          </Text>
        ) : null}

        {/* Delete account */}
        <Text style={[type.title2, { marginTop: 24, color: C.danger }]}>Delete account</Text>
        <View style={styles.deleteCard}>
          <Text style={[type.body, { color: C.text1 }]}>
            Deleting your account in the live app would permanently remove your profile and saved addresses. Orders already placed may be kept as required by law.
          </Text>
          <Text style={[type.caption, { marginTop: 6 }]}>
            Demo only — this screen never deletes anything and never does it silently. You must confirm first.
          </Text>

          {deleteState === 'done' ? (
            <View style={styles.doneBox} accessibilityRole="alert">
              <Text style={[type.bodyStrong, { color: C.success }]}>✓ Deletion confirmed (demo)</Text>
              <Text style={[type.caption, { marginTop: 4 }]}>
                Nothing was deleted and you are still signed in as {PERSONA_NAME}. This was a preview — in the live app, deletion would be final.
              </Text>
            </View>
          ) : deleteState === 'confirm' ? (
            <View style={styles.dangerBox} accessibilityRole="alert">
              <Text style={[type.bodyStrong, { color: C.danger }]}>Delete your account for good?</Text>
              <Text style={[type.caption, { marginTop: 6 }]}>
                In the live app this permanently deletes your account and saved addresses. Demo only: nothing will actually be deleted — you will stay signed in.
              </Text>
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12, flexWrap: 'wrap' }}>
                <Pressable
                  onPress={() => setDeleteState('idle')}
                  accessibilityRole="button"
                  accessibilityLabel="Cancel deleting my account"
                  style={({ pressed }) => [styles.inlineBtn, pressed && { opacity: 0.7 }]}
                >
                  <Text style={styles.inlineBtnText}>Cancel</Text>
                </Pressable>
                <Pressable
                  onPress={() => setDeleteState('done')}
                  accessibilityRole="button"
                  accessibilityLabel="Yes, delete my account. Demo only, nothing will be deleted."
                  style={({ pressed }) => [styles.inlineBtnDanger, pressed && { opacity: 0.85 }]}
                >
                  <Text style={styles.inlineBtnDangerText}>Yes, delete my account (demo)</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable
              onPress={() => setDeleteState('confirm')}
              accessibilityRole="button"
              accessibilityLabel="Delete my account. You will be asked to confirm first. Demo only."
              style={({ pressed }) => [styles.dangerOutlineBtn, pressed && { opacity: 0.8 }]}
            >
              <Text style={styles.dangerOutlineText}>Delete my account</Text>
            </Pressable>
          )}
        </View>

        <Text style={[type.caption, { marginTop: 24, textAlign: 'center', fontVariant: ['tabular-nums'] }]}>
          Kemist · Version 1.0.0 (demo)
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
  profileCard: {
    flexDirection: 'row', gap: 14, alignItems: 'center', marginTop: 16,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, minHeight: 72,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  avatar: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontFamily: FONT, fontSize: 20, lineHeight: 26, fontWeight: '700', color: '#FFFFFF' },
  rolePill: {
    alignSelf: 'flex-start', marginTop: 8, backgroundColor: C.blueTint, borderRadius: 999,
    paddingHorizontal: 12, minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  rolePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.blueDark },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  navRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64, paddingVertical: 6 },
  navRowDivider: { borderTopWidth: 1, borderTopColor: C.borderDecor, marginTop: 8, paddingTop: 14 },
  roleCard: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 14, minHeight: 96,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
  },
  roleCardCurrent: { borderWidth: 2, borderColor: C.ink },
  roleIcon: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  radio: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, marginTop: 4,
  },
  radioSelected: { backgroundColor: C.blue, borderColor: C.blue },
  check: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '700' },
  statusChip: {
    alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12,
    minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  chipVerified: { backgroundColor: C.successTint },
  chipPending: { backgroundColor: C.amberTint },
  chipNotStarted: { backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor },
  statusChipText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  chipTextVerified: { color: C.success },
  chipTextPending: { color: C.amber },
  chipTextNotStarted: { color: C.text2 },
  gateBox: {
    marginTop: 12, backgroundColor: C.amberTint, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: '#E8C86A',
  },
  toggleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, paddingVertical: 10 },
  toggleDivider: { borderTopWidth: 1, borderTopColor: C.borderDecor },
  togglePill: {
    minWidth: 64, minHeight: 40, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  togglePillOn: { backgroundColor: C.ink, borderColor: C.ink },
  togglePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] },
  togglePillTextOn: { color: '#FFFFFF' },
  dangerBox: {
    marginTop: 12, backgroundColor: C.dangerTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#F0B8B2',
  },
  doneBox: {
    marginTop: 12, backgroundColor: C.successTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#BFE3CC',
  },
  inlineBtn: {
    minHeight: 48, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
  },
  inlineBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink },
  inlineBtnDanger: {
    minHeight: 48, borderRadius: 999, backgroundColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
  },
  inlineBtnDangerText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: '#FFFFFF' },
  dangerOutlineBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12,
  },
  dangerOutlineText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.danger, textAlign: 'center' },
  privacyBox: {
    backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 16, marginTop: 8,
  },
  deleteCard: {
    marginTop: 12, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1.5, borderColor: C.danger,
    padding: 16,
  },
};
