import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const LAGOS_AREAS = ['Ikeja', 'Allen Avenue', 'Oregun', 'Maryland', 'Ogba', 'Surulere', 'Yaba', 'Lekki / Ajah'];
const RADII = ['3 km', '5 km', '8 km', '10 km'];

// Seller onboarding — PCN premises licence + superintendent pharmacist verified before selling
// (skill.md §10). Demo only: no real upload/verification; submit previews the dashboard while
// PCN verification is "pending", which the live app must block selling on.
export default function SellerOnboarding() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';

  const [pharmacyName, setPharmacyName] = useState('Green Cross Pharmacy');
  const [pcnLicence, setPcnLicence] = useState('PCN-LAG-001234');
  const [pcnExpiry, setPcnExpiry] = useState('28 Feb 2027');
  const [superintendent, setSuperintendent] = useState('Funmi Okafor');
  const [superintendentPcn, setSuperintendentPcn] = useState('PCN-LAG-04521');
  const [bankName, setBankName] = useState('Green Cross Pharmacy Ltd');
  const [accountNumber, setAccountNumber] = useState('0123454821');
  const [areas, setAreas] = useState(['Ikeja']);
  const [radius, setRadius] = useState('5 km');
  const [openTime, setOpenTime] = useState('8:00 am');
  const [closeTime, setCloseTime] = useState('10:00 pm');
  const [uploads, setUploads] = useState({ premises: false, superintendentCert: false });
  const [errors, setErrors] = useState({});

  const accountDigits = accountNumber.replace(/\D/g, '');

  function toggleArea(a) {
    setAreas((prev) => (prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]));
    setErrors((e) => ({ ...e, areas: undefined }));
  }

  function toggleUpload(key) {
    setUploads((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function validate() {
    const e = {};
    if (pharmacyName.trim().length < 3) e.pharmacyName = 'Please enter your pharmacy name, e.g. Green Cross Pharmacy.';
    if (!pcnLicence.trim()) e.pcnLicence = 'Please enter your PCN premises licence number, e.g. PCN-LAG-001234.';
    else if (!/pcn/i.test(pcnLicence) || !/\d{4,}/.test(pcnLicence)) e.pcnLicence = 'That licence number looks incomplete — enter it as printed on your PCN certificate.';
    if (!pcnExpiry.trim()) e.pcnExpiry = 'Please enter the expiry date on your PCN premises licence.';
    if (superintendent.trim().split(/\s+/).filter(Boolean).length < 2) e.superintendent = 'Please enter the superintendent pharmacist’s full name.';
    if (!superintendentPcn.trim()) e.superintendentPcn = 'Please enter the superintendent pharmacist’s PCN number.';
    else if (!/\d{4,}/.test(superintendentPcn)) e.superintendentPcn = 'That PCN number looks incomplete — enter it as printed on the pharmacist’s certificate.';
    if (!bankName.trim()) e.bankName = 'Please enter the bank account name for payouts.';
    if (accountDigits.length !== 10) e.accountNumber = 'Please enter the 10-digit bank account number for payouts.';
    if (areas.length === 0) e.areas = 'Please choose at least one delivery area.';
    if (!radius) e.radius = 'Please choose your delivery radius.';
    if (!openTime.trim() || !closeTime.trim()) e.hours = 'Please enter your opening and closing times.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onSubmit() {
    if (!validate()) return;
    router.replace({ pathname: '/seller-dashboard', params: { role } });
  }

  const pendingUploads = !uploads.premises || !uploads.superintendentCert;

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Submit business details" onPress={onSubmit} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Set up your pharmacy</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Tell customers who you are and where you deliver. Demo only — details stay on this phone.
        </Text>

        <View style={styles.noticeBox} accessibilityRole="alert">
          <Text style={[type.bodyStrong, { color: C.blueDark }]}>🛡️ Your PCN licence is verified before you can sell</Text>
          <Text style={[type.caption, { marginTop: 6, color: C.text1 }]}>
            Kemist checks your premises licence and superintendent pharmacist with the Pharmacists Council of Nigeria (PCN)
            before your pharmacy can open for orders. You can submit now while documents are pending — collected orders stay
            blocked until verification passes. Prescription-only medicines can only be dispensed after pharmacist review.
          </Text>
        </View>

        {/* Business */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Business</Text>
        <Field label="Pharmacy name" hint="The name customers see, e.g. Green Cross Pharmacy." error={errors.pharmacyName}>
          <TextInput
            value={pharmacyName}
            onChangeText={(t) => { setPharmacyName(t); clearError('pharmacyName'); }}
            placeholder="e.g. Green Cross Pharmacy"
            placeholderTextColor={C.text3}
            accessibilityLabel="Pharmacy name, required"
            style={[styles.input, errors.pharmacyName ? styles.inputError : null]}
          />
        </Field>

        {/* PCN premises licence */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">PCN premises licence</Text>
        <Field label="PCN premises licence №" hint="Printed on your premises licence certificate." error={errors.pcnLicence}>
          <TextInput
            value={pcnLicence}
            onChangeText={(t) => { setPcnLicence(t.toUpperCase()); clearError('pcnLicence'); }}
            placeholder="e.g. PCN-LAG-001234"
            placeholderTextColor={C.text3}
            accessibilityLabel="PCN premises licence number, required"
            style={[styles.input, errors.pcnLicence ? styles.inputError : null]}
          />
        </Field>
        <Field label="Licence expiry date" hint="The date printed on the licence. We warn you before it expires." error={errors.pcnExpiry}>
          <TextInput
            value={pcnExpiry}
            onChangeText={(t) => { setPcnExpiry(t); clearError('pcnExpiry'); }}
            placeholder="e.g. 28 Feb 2027"
            placeholderTextColor={C.text3}
            accessibilityLabel="PCN premises licence expiry date, required"
            style={[styles.input, errors.pcnExpiry ? styles.inputError : null]}
          />
        </Field>

        <UploadRow
          title="Premises licence photo"
          hint="Photo of your PCN premises licence certificate (demo placeholder — no real photo is taken)."
          uploaded={uploads.premises}
          label="Add premises licence photo (demo)"
          onToggle={() => toggleUpload('premises')}
        />

        {/* Superintendent pharmacist */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Superintendent pharmacist</Text>
        <Field label="Superintendent pharmacist name" error={errors.superintendent}>
          <TextInput
            value={superintendent}
            onChangeText={(t) => { setSuperintendent(t); clearError('superintendent'); }}
            placeholder="e.g. Funmi Okafor"
            placeholderTextColor={C.text3}
            autoComplete="name"
            accessibilityLabel="Superintendent pharmacist full name, required"
            style={[styles.input, errors.superintendent ? styles.inputError : null]}
          />
        </Field>
        <Field label="Superintendent pharmacist PCN №" error={errors.superintendentPcn}>
          <TextInput
            value={superintendentPcn}
            onChangeText={(t) => { setSuperintendentPcn(t.toUpperCase()); clearError('superintendentPcn'); }}
            placeholder="e.g. PCN-LAG-04521"
            placeholderTextColor={C.text3}
            accessibilityLabel="Superintendent pharmacist PCN number, required"
            style={[styles.input, errors.superintendentPcn ? styles.inputError : null]}
          />
        </Field>

        <UploadRow
          title="Superintendent PCN certificate"
          hint="Photo of the pharmacist’s PCN certificate (demo placeholder)."
          uploaded={uploads.superintendentCert}
          label="Add superintendent certificate photo (demo)"
          onToggle={() => toggleUpload('superintendentCert')}
        />

        {pendingUploads ? (
          <View style={styles.pendingBox} accessibilityRole="alert">
            <Text style={[type.caption, { color: C.amber, fontWeight: '600' }]}>
              ◷ Documents pending (demo) — acceptable to submit now. In the live app your store stays closed to orders until PCN verification passes.
            </Text>
          </View>
        ) : (
          <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
            ✓ All documents added (demo) — PCN verification happens before selling.
          </Text>
        )}

        {/* Bank */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Business bank details</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Payouts go here every Monday. The account name should match the registered business.
        </Text>
        <Field label="Bank account name" error={errors.bankName}>
          <TextInput
            value={bankName}
            onChangeText={(t) => { setBankName(t); clearError('bankName'); }}
            placeholder="e.g. Green Cross Pharmacy Ltd"
            placeholderTextColor={C.text3}
            accessibilityLabel="Bank account name for payouts"
            style={[styles.input, errors.bankName ? styles.inputError : null]}
          />
        </Field>
        <Field label="Bank account number" hint="10 digits. Shown masked after you enter it." error={errors.accountNumber}>
          <TextInput
            value={accountNumber}
            onChangeText={(t) => { setAccountNumber(t.replace(/\D/g, '').slice(0, 10)); clearError('accountNumber'); }}
            placeholder="10-digit account number"
            placeholderTextColor={C.text3}
            keyboardType="number-pad"
            accessibilityLabel="Bank account number, 10 digits"
            style={[styles.input, { fontVariant: ['tabular-nums'] }, errors.accountNumber ? styles.inputError : null]}
          />
        </Field>
        {accountDigits.length >= 4 ? (
          <Text style={[type.caption, { marginTop: 6, fontVariant: ['tabular-nums'] }]}>
            Saved as •••• {accountDigits.slice(-4)} (demo mask).
          </Text>
        ) : null}

        {/* Service area */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Service area + delivery radius</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          Choose every area you deliver to. Customers outside these areas will not see your pharmacy.
        </Text>
        <View style={styles.chipWrap}>
          {LAGOS_AREAS.map((a) => (
            <Chip key={a} label={a} selected={areas.includes(a)} onPress={() => toggleArea(a)} />
          ))}
        </View>
        {errors.areas ? <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">⚠ {errors.areas}</Text> : null}

        <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Delivery radius from your pharmacy</Text>
        <View style={styles.chipWrap}>
          {RADII.map((r) => (
            <Chip key={r} label={r} selected={radius === r} onPress={() => { setRadius(r); clearError('radius'); }} />
          ))}
        </View>
        {errors.radius ? <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">⚠ {errors.radius}</Text> : null}
        <Text style={[type.caption, { marginTop: 8 }]}>
          You deliver within {radius} of Green Cross Pharmacy in {areas.join(', ') || 'your chosen areas'} (demo).
        </Text>

        {/* Opening hours */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Opening hours</Text>
        <Text style={[type.caption, { marginTop: 4 }]}>Monday–Saturday hours. You can change Sunday hours in Settings later.</Text>
        <View style={styles.hoursRow}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Opens</Text>
            <TextInput
              value={openTime}
              onChangeText={(t) => { setOpenTime(t); clearError('hours'); }}
              placeholder="e.g. 8:00 am"
              placeholderTextColor={C.text3}
              accessibilityLabel="Opening time, Monday to Saturday"
              style={[styles.input, errors.hours ? styles.inputError : null]}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Closes</Text>
            <TextInput
              value={closeTime}
              onChangeText={(t) => { setCloseTime(t); clearError('hours'); }}
              placeholder="e.g. 10:00 pm"
              placeholderTextColor={C.text3}
              accessibilityLabel="Closing time, Monday to Saturday"
              style={[styles.input, errors.hours ? styles.inputError : null]}
            />
          </View>
        </View>
        {errors.hours ? <Text style={[type.captionDanger, { marginTop: 8 }]} accessibilityRole="alert">⚠ {errors.hours}</Text> : null}

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Poor connection?</Text>{' '}
            Your entries stay on this phone and submit when connection returns. Demo only — no real PCN check or bank transfer happens here.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );

  function clearError(key) {
    setErrors((e) => ({ ...e, [key]: undefined }));
  }
}

function Field({ label, hint, error, children }) {
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[type.bodyStrong, { marginBottom: 8 }]}>{label}</Text>
      {children}
      {hint ? <Text style={[type.caption, { marginTop: 6 }]}>{hint}</Text> : null}
      {error ? <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {error}</Text> : null}
    </View>
  );
}

function UploadRow({ title, hint, uploaded, label, onToggle }) {
  return (
    <View style={styles.uploadCard}>
      <Text style={type.bodyStrong}>{title}</Text>
      <Text style={[type.caption, { marginTop: 4 }]}>{hint}</Text>
      <View
        accessibilityLabel={uploaded ? 'Status: Uploaded (demo)' : 'Status: Not uploaded yet'}
        style={[styles.statusChip, uploaded ? styles.statusChipUploaded : styles.statusChipPending]}
      >
        <Text style={[type.caption, { fontWeight: '600', color: uploaded ? C.success : C.amber }]}>
          {uploaded ? '✓ Uploaded (demo)' : '◷ Not uploaded yet'}
        </Text>
      </View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="button"
        accessibilityLabel={uploaded ? `${title}: photo added. Tap to remove (demo)` : label}
        style={({ pressed }) => [styles.uploadBtn, uploaded && styles.uploadBtnDone, pressed && { opacity: 0.7 }]}
      >
        <Text style={[styles.uploadBtnText, uploaded && { color: C.success }]}>
          {uploaded ? '✓ Photo added — tap to remove (demo)' : label}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = {
  noticeBox: {
    marginTop: 20, backgroundColor: C.blueTint, borderWidth: 1, borderColor: '#CFE0FF',
    borderRadius: 16, padding: 16,
  },
  pendingBox: {
    marginTop: 12, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 12, padding: 12,
  },
  uploadCard: {
    marginTop: 16, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  statusChip: {
    alignSelf: 'flex-start', marginTop: 12, borderRadius: 999, paddingHorizontal: 12,
    minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  statusChipUploaded: { backgroundColor: C.successTint },
  statusChipPending: { backgroundColor: C.amberTint },
  uploadBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12,
  },
  uploadBtnDone: { backgroundColor: C.successTint, borderColor: C.success },
  uploadBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textAlign: 'center' },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1,
  },
  inputError: { borderColor: C.danger },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  hoursRow: { flexDirection: 'row', gap: 12, marginTop: 4 },
  demoBox: {
    marginTop: 20, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
