import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const PHARMACIST = { name: 'Pharmacist Funmi Okafor', pcn: 'PCN № PCN-LAG-04521' };
const DECISION_TIME = 'Today, 11:38 am (demo)';

const EXTRACTED = [
  { label: 'Medicine', value: 'Amoxicillin 500 mg · 21 capsules' },
  { label: 'Prescriber', value: 'Dr Chidi Eze (demo)' },
  { label: 'Prescription date', value: 'Today, 10:05 am (demo)' },
  { label: 'Patient', value: 'Adaeze O. (demo)' },
];

const ORIGINAL = { name: 'Amoxicillin', detail: 'Amoxicillin 500 mg · 21 capsules', price: 4500 };
const PROPOSED = { name: 'Emzor Amoxicillin', detail: 'Amoxicillin 500 mg · 21 capsules', price: 3900 };

const REJECT_REASONS = [
  'Photo is blurry or incomplete',
  'Prescription looks expired',
  'Dose or duration is unclear',
  'Prescriber details are missing',
  'Medicine does not match the prescription',
  'Other reason',
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

function GreyedControl({ label, disabledLabel }) {
  return (
    <Pressable
      disabled
      accessibilityRole="button"
      accessibilityState={{ disabled: true }}
      accessibilityLabel={`${label} (${disabledLabel})`}
      style={styles.greyedBtn}
    >
      <Text style={styles.greyedBtnText}>{label}</Text>
    </Pressable>
  );
}

// Prescription review — pharmacist decision is attributed (name + PCN + time). POM is never
// auto-approved; substitution needs customer approval before anything is packed (skill.md §6, §10).
export default function SellerPrescriptionReview() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';
  const orderId = params.orderId || 'KEM-2026-031';

  const [decision, setDecision] = useState(null); // 'approved' | 'substitution' | 'rejected'
  const [showSubstitution, setShowSubstitution] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const delta = PROPOSED.price - ORIGINAL.price; // −₦600

  function confirmReject() {
    if (!rejectReason) {
      setRejectError('⚠ Please choose a reason — the customer needs to know what to fix.');
      return;
    }
    setRejectError('');
    setShowReject(false);
    setDecision('rejected');
  }

  const decisionBanner = {
    approved: { icon: '✓', title: 'Approved (demo)', body: 'The prescription is approved. You can now prepare this order. Quote this decision on the packed order.', bg: C.successTint, border: '#BFE3CC', fg: C.success },
    substitution: { icon: '⇄', title: 'Substitution proposed (demo)', body: 'Nothing will be packed until the customer approves the proposed medicine in the app. If they decline, ask them to upload a new prescription or choose another option.', bg: C.blueTint, border: '#CFE0FF', fg: C.blueDark },
    rejected: { icon: '✕', title: 'Rejected (demo)', body: 'The customer will see the reason and a clear next step (retake a clearer photo or talk to a pharmacist). The order is not packed.', bg: C.dangerTint, border: '#F3B8B2', fg: C.danger },
  }[decision];

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          {decision ? (
            <PrimaryButton
              label="Back to order"
              onPress={() => router.replace({ pathname: '/seller-order', params: { role, orderId, rxReviewed: decision === 'approved' ? 'true' : 'false' } })}
            />
          ) : (
            <SecondaryButton label="Back to order without deciding" onPress={() => router.back()} />
          )}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Queue" onRight={() => router.replace({ pathname: '/seller-dashboard', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Prescription review</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Order {orderId} · Uploaded today, 11:12 am. Seen only by your pharmacy — never by the rider.
        </Text>

        <View style={[styles.slaChip, { alignSelf: 'flex-start' }]} accessibilityRole="alert">
          <Text style={[type.bodyStrong, { color: C.amber, fontVariant: ['tabular-nums'] }]}>
            ⏳ SLA: 42 min left · Review within 60 min of upload (demo)
          </Text>
        </View>

        {decisionBanner ? (
          <View style={[styles.decisionBanner, { backgroundColor: decisionBanner.bg, borderColor: decisionBanner.border }]} accessibilityRole="status">
            <Text style={[type.bodyStrong, { color: decisionBanner.fg }]}>
              {decisionBanner.icon} {decisionBanner.title} — by {PHARMACIST.name}, {PHARMACIST.pcn}, {DECISION_TIME}
            </Text>
            <Text style={[type.body, { marginTop: 6 }]}>{decisionBanner.body}</Text>
            {decision === 'rejected' && rejectReason ? (
              <Text style={[type.caption, { marginTop: 6 }]}>Reason sent to customer: {rejectReason}</Text>
            ) : null}
          </View>
        ) : null}

        {/* Photo placeholder + greyed controls (UI only in demo) */}
        <View style={styles.card}>
          <Text style={type.title2}>Uploaded prescription photo</Text>
          <View style={styles.photoBox} accessibilityLabel="Prescription photo placeholder, demo. Zoom, rotate and retake controls are not functional in this demo.">
            <Text style={{ fontSize: 48 }}>📄</Text>
            <Text style={[type.bodyStrong, { marginTop: 12, textAlign: 'center' }]}>Prescription photo (demo placeholder)</Text>
            <Text style={[type.caption, { marginTop: 4, textAlign: 'center' }]}>1 photo · Uploaded today, 11:12 am</Text>
            <Text style={[type.caption, { marginTop: 8, textAlign: 'center' }]}>
              In the live app: pinch to zoom, rotate, and ask for a retake if the photo is blurry or edges are cut off.
            </Text>
          </View>
          <View style={styles.controlRow}>
            <GreyedControl label="Zoom −" disabledLabel="demo, not functional" />
            <GreyedControl label="Zoom +" disabledLabel="demo, not functional" />
            <GreyedControl label="⟳ Rotate" disabledLabel="demo, not functional" />
            <GreyedControl label="Retake" disabledLabel="demo, not functional" />
          </View>
        </View>

        {/* Extracted fields */}
        <View style={styles.card}>
          <Text style={type.title2}>Extracted from the prescription</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>
            Check these against the photo yourself — never trust extraction alone. Never auto-approve.
          </Text>
          {EXTRACTED.map((f, i) => (
            <View key={f.label} style={[styles.fieldRow, i < EXTRACTED.length - 1 && styles.fieldDivider]}>
              <Text style={type.caption}>{f.label}</Text>
              <Text style={[type.bodyStrong, { textAlign: 'right', flexShrink: 1 }]}>{f.value}</Text>
            </View>
          ))}
        </View>

        {/* Customer note with paediatric caution */}
        <View style={styles.paedsCard} accessibilityRole="alert">
          <Text style={[type.bodyStrong, { color: C.amber }]}>⚠ Customer note — paediatric caution</Text>
          <Text style={[type.body, { color: C.text1, fontStyle: 'italic', marginTop: 8 }]}>
            “Please confirm the dose is right for my 6-year-old daughter — she weighs 21 kg.”
          </Text>
          <Text style={[type.body, { color: C.amber, marginTop: 8 }]}>
            Do not approve on the photo alone. Confirm the child’s age, weight and dose with the customer (or prescriber) first —
            a 500 mg pack may not be the dose for a child. If unsure, query before packing.
          </Text>
        </View>

        {/* Decisions */}
        {!decision ? (
          <View style={{ gap: 12, marginTop: 20 }}>
            <Text style={type.title2} accessibilityRole="header">Your decision</Text>
            <Text style={[type.caption, { marginTop: -4 }]}>
              Recorded as {PHARMACIST.name} · {PHARMACIST.pcn} · {DECISION_TIME}. The customer sees your name on the order.
            </Text>

            <Pressable
              onPress={() => { setDecision('approved'); setShowSubstitution(false); setShowReject(false); }}
              accessibilityRole="button"
              accessibilityLabel="Approve this prescription"
              style={({ pressed }) => [styles.approveBtn, pressed && { opacity: 0.85 }]}
            >
              <Text style={[type.bodyStrong, { color: '#FFFFFF' }]}>✓ Approve prescription</Text>
            </Pressable>
            <Text style={[type.caption, { marginTop: -6 }]}>
              Only if medicine, strength, dose and prescriber all match the photo — including the paediatric caution above.
            </Text>

            {/* Substitution */}
            <View style={styles.card}>
              <Text style={type.title2}>Propose a substitution</Text>
              <Text style={[type.body, { marginTop: 8 }]}>
                Same active medicine, different brand or pack. The customer must approve before anything is packed or charged differently.
              </Text>
              {!showSubstitution ? (
                <View style={{ marginTop: 12 }}>
                  <SecondaryButton label="Propose substitution" onPress={() => { setShowSubstitution(true); setShowReject(false); }} />
                </View>
              ) : (
                <View style={{ marginTop: 16 }}>
                  <SubRow label="Originally prescribed" item={ORIGINAL} highlight={false} />
                  <SubRow label="Proposed instead" item={PROPOSED} highlight />
                  <View style={styles.totalRow}>
                    <Text style={type.body}>Price difference for customer</Text>
                    <Text style={[styles.price, { color: delta < 0 ? C.success : C.text1 }]}>
                      {delta < 0 ? `−${money(Math.abs(delta))} cheaper` : money(delta)}
                    </Text>
                  </View>
                  <Text style={[type.caption, { marginTop: 8 }]}>
                    ⚠ Customer approval required: we message the customer “{PROPOSED.name}, {PROPOSED.detail} at {money(PROPOSED.price)} instead of {ORIGINAL.detail} at {money(ORIGINAL.price)}?”
                    Nothing is packed until they tap Approve.
                  </Text>
                  <View style={{ gap: 12, marginTop: 16 }}>
                    <PrimaryButton label="Send proposal to customer (demo)" onPress={() => setDecision('substitution')} />
                    <SecondaryButton label="Not now" onPress={() => setShowSubstitution(false)} />
                  </View>
                </View>
              )}
            </View>

            {/* Reject */}
            <View style={styles.card}>
              <Text style={type.title2}>Reject with a reason</Text>
              <Text style={[type.body, { marginTop: 8 }]}>
                The customer gets your reason plus a next step — retake a clearer photo, or talk to a pharmacist. Never reject without a reason.
              </Text>
              {!showReject ? (
                <View style={{ marginTop: 12 }}>
                  <Pressable
                    onPress={() => { setShowReject(true); setShowSubstitution(false); }}
                    accessibilityRole="button"
                    accessibilityLabel="Reject this prescription, choose a reason"
                    style={({ pressed }) => [styles.dangerOutlineBtn, pressed && { opacity: 0.75 }]}
                  >
                    <Text style={[type.bodyStrong, { color: C.danger }]}>Reject prescription</Text>
                  </Pressable>
                </View>
              ) : (
                <View style={{ marginTop: 12 }}>
                  <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Why are you rejecting?</Text>
                  <View style={styles.chipWrap}>
                    {REJECT_REASONS.map((reason) => (
                      <Chip
                        key={reason}
                        label={reason}
                        selected={rejectReason === reason}
                        onPress={() => { setRejectReason(reason); setRejectError(''); }}
                      />
                    ))}
                  </View>
                  {rejectError ? (
                    <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">{rejectError}</Text>
                  ) : null}
                  <View style={{ gap: 12, marginTop: 16 }}>
                    <Pressable
                      onPress={confirmReject}
                      accessibilityRole="button"
                      accessibilityLabel="Confirm reject this prescription"
                      style={({ pressed }) => [styles.dangerBtn, pressed && { opacity: 0.85 }]}
                    >
                      <Text style={[type.bodyStrong, { color: '#FFFFFF' }]}>Yes, reject with this reason (demo)</Text>
                    </Pressable>
                    <SecondaryButton label="Keep reviewing" onPress={() => { setShowReject(false); setRejectError(''); }} />
                  </View>
                </View>
              )}
            </View>
          </View>
        ) : (
          <View style={styles.attributionBox}>
            <Text style={type.bodyStrong}>Decision attribution</Text>
            <Text style={[type.body, { marginTop: 8 }]}>
              ✓ {PHARMACIST.name} · {PHARMACIST.pcn}
            </Text>
            <Text style={[type.caption, { marginTop: 2, fontVariant: ['tabular-nums'] }]}>
              Recorded {DECISION_TIME} · Order {orderId} · Green Cross Pharmacy, Ikeja (demo — stored on this phone only)
            </Text>
          </View>
        )}

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          Demo only — approve, propose and reject update this screen only. Nothing is sent to the customer.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

function SubRow({ label, item, highlight }) {
  return (
    <View style={[styles.subRow, highlight && styles.subRowHighlight]}>
      <Text style={type.microLabel}>{label.toUpperCase()}</Text>
      <Text style={[type.bodyStrong, { marginTop: 6 }]}>{item.name}</Text>
      {/* Strength + pack as one unbreakable unit */}
      <Text style={type.caption}>{item.detail}</Text>
      <Text style={[styles.price, { marginTop: 4 }]}>{money(item.price)} · Rx · Prescription needed</Text>
    </View>
  );
}

const styles = {
  slaChip: {
    marginTop: 16, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 999, paddingHorizontal: 14, paddingVertical: 10,
  },
  decisionBanner: { marginTop: 16, borderWidth: 1, borderRadius: 16, padding: 16 },
  card: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  paedsCard: {
    marginTop: 16, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 16, padding: 16,
  },
  attributionBox: {
    marginTop: 16, backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 16, padding: 16,
  },
  photoBox: {
    marginTop: 14, backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 16, padding: 24, alignItems: 'center', minHeight: 180, justifyContent: 'center',
  },
  controlRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  greyedBtn: {
    minHeight: 48, borderRadius: 999, backgroundColor: '#E8E8E8', paddingHorizontal: 16,
    alignItems: 'center', justifyContent: 'center', opacity: 0.65,
  },
  greyedBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text3 },
  fieldRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 12,
  },
  fieldDivider: { borderBottomWidth: 1, borderBottomColor: C.borderDecor },
  approveBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.success,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  subRow: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 14, marginBottom: 12,
  },
  subRowHighlight: { backgroundColor: C.blueTint, borderColor: '#CFE0FF' },
  totalRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12,
    paddingVertical: 12, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  dangerOutlineBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  dangerBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.danger,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24,
  },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
};
