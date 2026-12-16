import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../components/ui';

const ROLE_LABEL = { customer: 'Customer', pharmacy: 'Pharmacy', rider: 'Rider' };

// Demo estimates per city — the live fee/ETA is fixed at checkout before payment (skill rule 7).
const CITY_ESTIMATE = {
  Lagos: { fee: 800, eta: '30–45 min' },
  Abuja: { fee: 750, eta: '35–50 min' },
};

const INITIAL_ADDRESSES = [
  {
    id: 'home',
    label: 'Home',
    street: '14 Allen Avenue, Ikeja',
    city: 'Lagos',
    landmark: 'Near Ikeja City Mall, opposite the pharmacy',
    fee: 800,
    eta: '30–45 min',
  },
  {
    id: 'mums',
    label: "Mum's",
    street: '6B Adeola Odeku Street, Surulere',
    city: 'Lagos',
    landmark: 'Close to National Theatre gate, beside Heritage Bank',
    fee: 950,
    eta: '45–60 min',
  },
];

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Saved addresses — set default, add/edit/delete, all local demo state. Location is asked
// only here, at the delivery-address step — never at splash (skill rule 9).
export default function Addresses() {
  const params = useLocalSearchParams();
  const rawRole = Array.isArray(params.role) ? params.role[0] : params.role;
  const role = ['customer', 'pharmacy', 'rider'].includes(rawRole) ? rawRole : 'customer';

  const [addresses, setAddresses] = useState(INITIAL_ADDRESSES);
  const [defaultId, setDefaultId] = useState('home');
  const [notice, setNotice] = useState('');

  // Add / edit form
  const [editingId, setEditingId] = useState(null);
  const [label, setLabel] = useState('');
  const [city, setCity] = useState(null); // 'Lagos' | 'Abuja'
  const [street, setStreet] = useState('');
  const [landmark, setLandmark] = useState('');
  const [makeDefault, setMakeDefault] = useState(false);
  const [errors, setErrors] = useState({});

  // Delete confirm (inline, never silent)
  const [deletingId, setDeletingId] = useState(null);

  const defaultAddress = addresses.find((a) => a.id === defaultId) || null;
  const estimate = city ? CITY_ESTIMATE[city] : null;

  function clearField(key) {
    if (errors[key]) setErrors({ ...errors, [key]: undefined });
  }

  function resetForm() {
    setEditingId(null);
    setLabel('');
    setCity(null);
    setStreet('');
    setLandmark('');
    setMakeDefault(false);
    setErrors({});
  }

  function startEdit(a) {
    setEditingId(a.id);
    setLabel(a.label);
    setCity(a.city);
    setStreet(a.street);
    setLandmark(a.landmark);
    setMakeDefault(a.id === defaultId);
    setErrors({});
    setDeletingId(null);
    setNotice('');
  }

  function onSave() {
    const e = {};
    if (!label.trim()) e.label = 'Please give this address a label, e.g. Home, Office or Mum’s.';
    if (!city) e.city = 'Please choose Lagos or Abuja.';
    if (!street.trim()) e.street = 'Please enter your house number and street.';
    if (!landmark.trim()) {
      e.landmark = 'Please add a landmark — the rider uses it to find you (for example, “near Ikeja City Mall”). Many streets share names, so a landmark helps your rider reach the exact house.';
    }
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    const est = CITY_ESTIMATE[city];
    const cleanLabel = label.trim();
    if (editingId) {
      setAddresses((prev) =>
        prev.map((a) =>
          a.id === editingId
            ? { ...a, label: cleanLabel, street: street.trim(), city, landmark: landmark.trim(), fee: est.fee, eta: est.eta }
            : a,
        ),
      );
      if (makeDefault) setDefaultId(editingId);
      setNotice(`✓ ${cleanLabel} updated (demo). Delivery estimates updated too.`);
    } else {
      const id = `addr-${Date.now()}`;
      setAddresses((prev) => [
        ...prev,
        { id, label: cleanLabel, street: street.trim(), city, landmark: landmark.trim(), fee: est.fee, eta: est.eta },
      ]);
      if (makeDefault) setDefaultId(id);
      setNotice(`✓ ${cleanLabel} saved (demo). ${money(est.fee)} delivery · ${est.eta} estimate.`);
    }
    resetForm();
  }

  function confirmDelete(a) {
    setAddresses((prev) => prev.filter((x) => x.id !== a.id));
    if (a.id === defaultId) {
      const remaining = addresses.filter((x) => x.id !== a.id);
      setDefaultId(remaining.length > 0 ? remaining[0].id : null);
    }
    if (a.id === editingId) resetForm();
    setDeletingId(null);
    setNotice(`✓ ${a.label} deleted (demo).`);
  }

  return (
    <ScreenShell
      footer={
        <View style={{ gap: 12 }}>
          <PrimaryButton label={editingId ? 'Save changes' : 'Add address'} onPress={onSave} />
          {editingId ? <SecondaryButton label="Cancel edit" onPress={resetForm} /> : null}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Saved addresses</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Where we deliver your medicine. Your default address is picked first at checkout — the delivery fee and time are always shown before you pay.
        </Text>

        {role === 'rider' ? (
          <View style={styles.riderNote} accessibilityRole="alert">
            <Text style={[type.caption, { color: C.amber, fontWeight: '600', flex: 1 }]}>
              ⚠ Rider zone note: these are your home-zone addresses for choosing jobs nearby (demo). Customer drop-off addresses are set per order and never shared here.
            </Text>
          </View>
        ) : null}

        {notice ? (
          <Text style={[type.caption, { marginTop: 12, color: C.success, fontWeight: '600' }]} accessibilityRole="status">
            {notice}
          </Text>
        ) : null}

        {defaultAddress ? (
          <View style={styles.currentBox} accessibilityRole="alert" accessibilityLabel={`Currently delivering to ${defaultAddress.label}, ${defaultAddress.street}, ${defaultAddress.city}. Delivery ${money(defaultAddress.fee)}, estimated ${defaultAddress.eta}.`}>
            <Text style={{ fontSize: 18 }}>📍</Text>
            <Text style={[type.body, { flex: 1 }]}>
              Delivering to <Text style={{ fontWeight: '700' }}>{defaultAddress.label}</Text> — {defaultAddress.street}, {defaultAddress.city}.{' '}
              <Text style={{ fontWeight: '700', fontVariant: ['tabular-nums'] }}>Delivery {money(defaultAddress.fee)} · {defaultAddress.eta}</Text> from nearby pharmacies.
            </Text>
          </View>
        ) : null}

        <Text style={[type.title2, { marginTop: 24 }]}>Your addresses</Text>
        {addresses.length === 0 ? (
          <View style={styles.card}>
            <Text style={type.bodyStrong}>No saved addresses yet</Text>
            <Text style={[type.caption, { marginTop: 4 }]}>
              Add your first address below. A landmark helps your rider find your exact house.
            </Text>
          </View>
        ) : (
          <View style={{ gap: 12, marginTop: 12 }}>
            {addresses.map((a) => {
              const isDefault = a.id === defaultId;
              const isDeleting = deletingId === a.id;
              return (
                <View key={a.id} style={[styles.card, isDefault && styles.cardDefault]}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <Text style={{ fontSize: 20 }}>🏠</Text>
                    <Text style={[type.title2, { flexShrink: 1 }]}>{a.label}</Text>
                    {isDefault ? (
                      <View style={styles.defaultChip} accessibilityLabel="Default delivery address">
                        <Text style={styles.defaultChipText}>✓ Default address</Text>
                      </View>
                    ) : null}
                  </View>
                  <Text style={[type.body, { marginTop: 8 }]}>{a.street}, {a.city}</Text>
                  <Text style={[type.caption, { marginTop: 2 }]}>
                    Landmark: {a.landmark}
                  </Text>
                  <Text style={[type.bodyStrong, { marginTop: 8, fontVariant: ['tabular-nums'] }]}>
                    Delivery {money(a.fee)} · {a.eta}
                  </Text>
                  <Text style={type.caption}>Final fee and time confirmed at checkout, before you pay.</Text>

                  {isDeleting ? (
                    <View style={styles.deleteBox} accessibilityRole="alert">
                      <Text style={[type.bodyStrong, { color: C.danger }]}>Delete {a.label}?</Text>
                      <Text style={[type.caption, { marginTop: 4 }]}>
                        This removes it from your saved addresses (demo). This cannot be undone here.
                      </Text>
                      <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
                        <Pressable
                          onPress={() => setDeletingId(null)}
                          accessibilityRole="button"
                          accessibilityLabel={`Cancel deleting ${a.label}`}
                          style={({ pressed }) => [styles.inlineBtn, pressed && { opacity: 0.7 }]}
                        >
                          <Text style={styles.inlineBtnText}>Cancel</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => confirmDelete(a)}
                          accessibilityRole="button"
                          accessibilityLabel={`Yes, delete ${a.label}`}
                          style={({ pressed }) => [styles.inlineBtnDanger, pressed && { opacity: 0.85 }]}
                        >
                          <Text style={styles.inlineBtnDangerText}>Yes, delete</Text>
                        </Pressable>
                      </View>
                    </View>
                  ) : (
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
                      {!isDefault ? (
                        <Pressable
                          onPress={() => { setDefaultId(a.id); setDeletingId(null); setNotice(`✓ ${a.label} is now your default delivery address (demo). Delivery ${money(a.fee)} · ${a.eta}.`); }}
                          accessibilityRole="button"
                          accessibilityLabel={`Set ${a.label} as default delivery address`}
                          style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
                        >
                          <Text style={styles.actionBtnText}>Set as default</Text>
                        </Pressable>
                      ) : null}
                      <Pressable
                        onPress={() => startEdit(a)}
                        accessibilityRole="button"
                        accessibilityLabel={`Edit ${a.label} address`}
                        style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
                      >
                        <Text style={styles.actionBtnText}>Edit</Text>
                      </Pressable>
                      <Pressable
                        onPress={() => setDeletingId(a.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`Delete ${a.label} address`}
                        style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.7 }]}
                      >
                        <Text style={[styles.actionBtnText, { color: C.danger }]}>Delete</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })}
          </View>
        )}

        <Text style={[type.title2, { marginTop: 24 }]}>
          {editingId ? 'Edit address' : 'Add a new address'}
        </Text>
        <Text style={[type.caption, { marginTop: 4 }]}>
          {editingId ? 'Update the details, then tap Save changes below.' : 'Fill this in, then tap Add address below.'}
        </Text>

        <View style={styles.formCard}>
          <Text style={[type.bodyStrong, { marginBottom: 8 }]}>Label</Text>
          <TextInput
            value={label}
            onChangeText={(t) => { setLabel(t); clearField('label'); }}
            placeholder="e.g. Home, Office, Mum’s"
            placeholderTextColor={C.text3}
            accessibilityLabel="Address label, required, for example Home or Mum's"
            style={[styles.input, errors.label ? styles.inputError : null]}
          />
          {errors.label ? (
            <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.label}</Text>
          ) : (
            <Text style={[type.caption, { marginTop: 6 }]}>A short name so you recognise this address quickly.</Text>
          )}

          <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Area</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} accessibilityLabel="Choose Lagos or Abuja">
            <Chip label="Lagos" selected={city === 'Lagos'} onPress={() => { setCity('Lagos'); clearField('city'); }} />
            <Chip label="Abuja" selected={city === 'Abuja'} onPress={() => { setCity('Abuja'); clearField('city'); }} />
          </View>
          {errors.city ? (
            <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.city}</Text>
          ) : estimate ? (
            <Text style={[type.caption, { marginTop: 8, fontVariant: ['tabular-nums'] }]} accessibilityRole="status">
              ✓ Estimated delivery for {city}: {money(estimate.fee)} · {estimate.eta}. Final fee shown at checkout before you pay.
            </Text>
          ) : (
            <Text style={[type.caption, { marginTop: 8 }]}>We currently deliver in Lagos and Abuja.</Text>
          )}

          <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>House / street address</Text>
          <TextInput
            value={street}
            onChangeText={(t) => { setStreet(t); clearField('street'); }}
            placeholder="e.g. 14 Allen Avenue, Ikeja"
            placeholderTextColor={C.text3}
            autoComplete="street-address"
            accessibilityLabel="House number and street address, required"
            style={[styles.input, errors.street ? styles.inputError : null]}
          />
          {errors.street ? (
            <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.street}</Text>
          ) : (
            <Text style={[type.caption, { marginTop: 6 }]}>House number, street and area.</Text>
          )}

          <Text style={[type.bodyStrong, { marginTop: 20, marginBottom: 8 }]}>Landmark</Text>
          <TextInput
            value={landmark}
            onChangeText={(t) => { setLandmark(t); clearField('landmark'); }}
            placeholder="e.g. Near Ikeja City Mall, opposite the pharmacy"
            placeholderTextColor={C.text3}
            accessibilityLabel="Landmark near your home, required. The rider uses this to find you."
            style={[styles.input, errors.landmark ? styles.inputError : null]}
          />
          {errors.landmark ? (
            <Text style={[type.captionDanger, { marginTop: 6 }]} accessibilityRole="alert">⚠ {errors.landmark}</Text>
          ) : (
            <Text style={[type.caption, { marginTop: 6 }]}>
              A place the rider will know — a shop, church, fuel station or bus stop near you. Many streets share names, so a landmark helps your rider reach the exact house.
            </Text>
          )}

          <Pressable
            onPress={() => setMakeDefault(!makeDefault)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: makeDefault }}
            accessibilityLabel="Set this as my default delivery address"
            style={({ pressed }) => [styles.consentRow, pressed && { opacity: 0.75 }]}
          >
            <View style={[styles.checkbox, makeDefault && styles.checkboxChecked]}>
              {makeDefault ? <Text style={styles.checkmark}>✓</Text> : null}
            </View>
            <Text style={[type.body, { flex: 1 }]}>Set this as my default delivery address</Text>
          </Pressable>
        </View>

        <View style={styles.demoBox} accessibilityRole="alert">
          <Text style={type.caption}>
            <Text style={{ fontWeight: '700', color: C.text1 }}>📍 Location permission is asked only here.</Text>{' '}
            Kemist asks for your location when you save a delivery address — never at splash or sign-up. You can type your address instead; no live map or GPS is used in this demo.
          </Text>
        </View>

        <Text style={[type.caption, { marginTop: 16 }]}>
          Your saved address is shared only with the pharmacy treating your order and your rider, to deliver your order. Riders never see your prescription images.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  riderNote: {
    flexDirection: 'row', gap: 8, marginTop: 12, backgroundColor: C.amberTint,
    borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#E8C86A',
  },
  currentBox: {
    flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 16,
    backgroundColor: C.blueTint, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#CFE0FF',
  },
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  cardDefault: { borderWidth: 2, borderColor: C.ink },
  defaultChip: {
    alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, minHeight: 32,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.successTint,
  },
  defaultChipText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.success },
  actionBtn: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 24 },
  actionBtnText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.blue },
  deleteBox: {
    marginTop: 12, backgroundColor: C.dangerTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#F0B8B2',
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
  formCard: {
    marginTop: 12, backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
  },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1,
  },
  inputError: { borderColor: C.danger },
  consentRow: {
    flexDirection: 'row', gap: 12, alignItems: 'flex-start', marginTop: 20, minHeight: 48,
    backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 16, padding: 12,
  },
  checkbox: {
    width: 28, height: 28, borderRadius: 8, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper, marginTop: 2,
  },
  checkboxChecked: { backgroundColor: C.ink, borderColor: C.ink },
  checkmark: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '800' },
  demoBox: {
    marginTop: 16, backgroundColor: C.blueTint, borderRadius: 12, padding: 12,
    borderWidth: 1, borderColor: '#CFE0FF',
  },
};
