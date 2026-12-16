import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const RIDER_NAME = 'Tunde Adebayo';

function StatusChip({ uploaded }) {
  return (
    <View
      accessibilityLabel={uploaded ? 'Uploaded (demo)' : 'Not uploaded yet'}
      style={[
        styles.statusChip,
        uploaded ? styles.statusChipUploaded : styles.statusChipPending,
      ]}
    >
      <Text
        style={[
          styles.statusChipText,
          uploaded ? styles.statusChipTextUploaded : styles.statusChipTextPending,
        ]}
      >
        {uploaded ? '✓ Uploaded (demo)' : '◷ Not uploaded yet'}
      </Text>
    </View>
  );
}

function UploadButton({ uploaded, label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.uploadBtn,
        uploaded && styles.uploadBtnDone,
        pressed && { opacity: 0.7 },
      ]}
    >
      <Text style={[styles.uploadBtnText, uploaded && styles.uploadBtnTextDone]}>
        {uploaded ? '✓ Photo added — tap to replace (demo)' : label}
      </Text>
    </Pressable>
  );
}

// Rider KYC documents — spec task 1. Demo only: no real camera/upload; taps mark items uploaded.
export default function Documents() {
  const params = useLocalSearchParams();
  const role = params.role || 'rider';
  const [uploaded, setUploaded] = useState({ id: true, selfie: false, vehicle: false, bank: false });
  const [plate, setPlate] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [error, setError] = useState('');

  const bankNameMatches =
    bankName.trim().toLowerCase() === RIDER_NAME.toLowerCase();
  const accountDigits = accountNumber.replace(/\D/g, '');
  const allUploaded = uploaded.id && uploaded.selfie && uploaded.vehicle && uploaded.bank;

  function toggle(key) {
    setUploaded((prev) => ({ ...prev, [key]: !prev[key] }));
    setError('');
  }

  function onSubmit() {
    const missing = [];
    if (!uploaded.id) missing.push('government ID');
    if (!uploaded.selfie) missing.push('selfie');
    if (!uploaded.vehicle) missing.push('vehicle photo');
    if (!uploaded.bank) missing.push('bank account');
    if (uploaded.vehicle && plate.trim().length < 4) missing.push('vehicle plate number');
    if (uploaded.bank && !bankNameMatches) missing.push('bank account name that matches your ID');
    if (uploaded.bank && accountDigits.length < 10) missing.push('full bank account number');
    if (missing.length > 0) {
      setError(`Still needed: ${missing.join(', ')}. Add these, then submit.`);
      return;
    }
    router.push({ pathname: '/(rider)/pending', params: { role } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Submit documents for verification" onPress={onSubmit} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Verify your documents</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Tunde, we need these before you can deliver. Demo only — no real photo is uploaded from this screen.
        </Text>

        {/* Government ID */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.iconTile}><Text style={{ fontSize: 20, lineHeight: 26, fontWeight: '800', color: C.text1 }}>ID</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Government ID</Text>
              <Text style={type.caption}>National ID, driver’s licence or voter’s card. Photo must be clear and not expired.</Text>
            </View>
          </View>
          <StatusChip uploaded={uploaded.id} />
          <UploadButton
            uploaded={uploaded.id}
            label="Add photo of ID (demo)"
            onPress={() => toggle('id')}
          />
        </View>

        {/* Selfie */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.iconTile}><Text style={{ fontSize: 28, lineHeight: 34, color: C.text1 }}>◉</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Selfie</Text>
              <Text style={type.caption}>Clear photo of your face, in good light. This must match your ID photo.</Text>
            </View>
          </View>
          <StatusChip uploaded={uploaded.selfie} />
          <UploadButton
            uploaded={uploaded.selfie}
            label="Add selfie (demo)"
            onPress={() => toggle('selfie')}
          />
        </View>

        {/* Vehicle */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.iconTile}><Text style={{ fontSize: 24, lineHeight: 30 }}>🏍️</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Vehicle — motorbike</Text>
              <Text style={type.caption}>Photo of your bike and its plate number.</Text>
            </View>
          </View>
          <StatusChip uploaded={uploaded.vehicle} />
          <Text style={[type.bodyStrong, { marginTop: 12, marginBottom: 8 }]}>Plate number</Text>
          <TextInput
            value={plate}
            onChangeText={(t) => { setPlate(t.toUpperCase()); setError(''); }}
            placeholder="e.g. KJA 482 AB"
            placeholderTextColor={C.text3}
            accessibilityLabel="Vehicle plate number"
            style={styles.input}
          />
          <UploadButton
            uploaded={uploaded.vehicle}
            label="Add photo of bike (demo)"
            onPress={() => toggle('vehicle')}
          />
        </View>

        {/* Bank account */}
        <View style={styles.card}>
          <View style={styles.cardHead}>
            <View style={styles.iconTile}><Text style={{ fontSize: 24, lineHeight: 30 }}>🏦</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={type.bodyStrong}>Bank account</Text>
              <Text style={type.caption}>For your payouts. The account name must match the name on your ID.</Text>
            </View>
          </View>
          <StatusChip uploaded={uploaded.bank} />
          <Text style={[type.bodyStrong, { marginTop: 12, marginBottom: 8 }]}>Account name</Text>
          <TextInput
            value={bankName}
            onChangeText={(t) => { setBankName(t); setError(''); }}
            placeholder="e.g. Tunde Adebayo"
            placeholderTextColor={C.text3}
            autoComplete="name"
            accessibilityLabel="Bank account name. Must match the name on your government ID."
            style={[styles.input, bankName.trim() ? (bankNameMatches ? styles.inputOk : styles.inputError) : null]}
          />
          {bankName.trim() && bankNameMatches ? (
            <Text style={[type.caption, { marginTop: 6, color: C.success, fontWeight: '600' }]} accessibilityRole="alert">
              ✓ This name matches your ID.
            </Text>
          ) : bankName.trim() ? (
            <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">
              ⚠ Account name must match your ID exactly: “{RIDER_NAME}”.
            </Text>
          ) : (
            <Text style={[type.caption, { marginTop: 6 }]}>
              Demo tip: enter “{RIDER_NAME}” to match your ID.
            </Text>
          )}
          <Text style={[type.bodyStrong, { marginTop: 16, marginBottom: 8 }]}>Account number</Text>
          <TextInput
            value={accountNumber}
            onChangeText={(t) => { setAccountNumber(t.replace(/\D/g, '').slice(0, 10)); setError(''); }}
            placeholder="10-digit account number"
            placeholderTextColor={C.text3}
            keyboardType="number-pad"
            accessibilityLabel="Bank account number, 10 digits"
            style={[styles.input, { fontVariant: ['tabular-nums'] }]}
          />
          {accountDigits.length >= 4 ? (
            <Text style={[type.caption, { marginTop: 6, fontVariant: ['tabular-nums'] }]}>
              Saved as •••• {accountDigits.slice(-4)} (demo mask).
            </Text>
          ) : null}
          <UploadButton
            uploaded={uploaded.bank}
            label="Confirm bank details (demo)"
            onPress={() => toggle('bank')}
          />
        </View>

        {error ? (
          <Text style={[type.captionDanger, { marginTop: 12 }]} accessibilityRole="alert">
            ⚠ {error}
          </Text>
        ) : null}
        {!error && !allUploaded ? (
          <Text style={[type.caption, { marginTop: 12, textAlign: 'center' }]}>
            Add all 4 items, then submit.
          </Text>
        ) : null}

        <View style={styles.demoBox}>
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>Poor connection?</Text>{' '}
            Your photos stay on this phone and upload when connection returns, so you will not lose them. Demo only — nothing leaves this device here.
          </Text>
        </View>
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
  cardHead: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconTile: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  statusChip: {
    alignSelf: 'flex-start', marginTop: 12, borderRadius: 999, paddingHorizontal: 12,
    minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  statusChipUploaded: { backgroundColor: C.successTint },
  statusChipPending: { backgroundColor: C.amberTint },
  statusChipText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600' },
  statusChipTextUploaded: { color: C.success },
  statusChipTextPending: { color: C.amber },
  uploadBtn: {
    minHeight: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16, marginTop: 12,
  },
  uploadBtnDone: { backgroundColor: C.successTint, borderColor: C.success },
  uploadBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink, textAlign: 'center' },
  uploadBtnTextDone: { color: C.success },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1,
  },
  inputOk: { borderColor: C.success },
  inputError: { borderColor: C.danger },
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
