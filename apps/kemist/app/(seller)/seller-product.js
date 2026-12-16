import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, Chip, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

const FORMS = ['Tablets', 'Capsules', 'Syrup', 'Effervescent tablets', 'Cream / Ointment'];

// Pre-filled demo products keyed to catalogue ids. Add mode starts blank.
const PRODUCTS = {
  panadol: { brand: 'Panadol', generic: 'Paracetamol', strength: '500 mg', packSize: '24 tablets', form: 'Tablets', price: '1200', stockQty: '18', onSale: true, batch: 'PNC24-118', expiry: 'Aug 2027', nafdac: 'A4-12045', rx: false },
  amoxicillin: { brand: 'Amoxicillin', generic: 'Amoxicillin', strength: '500 mg', packSize: '21 capsules', form: 'Capsules', price: '4500', stockQty: '9', onSale: true, batch: 'AMX24-077', expiry: 'Mar 2027', nafdac: 'A4-05231', rx: true },
  brufen: { brand: 'Brufen', generic: 'Ibuprofen', strength: '400 mg', packSize: '20 tablets', form: 'Tablets', price: '1800', stockQty: '14', onSale: true, batch: 'BRU24-301', expiry: 'Nov 2027', nafdac: 'A4-07712', rx: false },
  allergex: { brand: 'Allergex', generic: 'Cetirizine', strength: '10 mg', packSize: '10 tablets', form: 'Tablets', price: '1500', stockQty: '22', onSale: true, batch: 'ALL24-054', expiry: 'Jan 2028', nafdac: 'A4-06398', rx: false },
  'vitamin-c': { brand: 'Vitamin C', generic: 'Ascorbic acid', strength: '1000 mg', packSize: '20 effervescent tablets', form: 'Effervescent tablets', price: '2500', stockQty: '3', onSale: true, batch: 'VTC24-912', expiry: 'Jun 2027', nafdac: 'A4-04120', rx: false },
  artemether: { brand: 'Artemether / Lumefantrine', generic: 'Artemether + Lumefantrine', strength: '20 mg / 120 mg', packSize: '24 tablets', form: 'Tablets', price: '4200', stockQty: '2', onSale: true, batch: 'ART24-640', expiry: 'Oct 2027', nafdac: 'A4-09187', rx: false },
  'emzor-paracetamol': { brand: 'Emzor Paracetamol', generic: 'Paracetamol', strength: '500 mg', packSize: '24 tablets', form: 'Tablets', price: '900', stockQty: '0', onSale: false, batch: 'EMZ24-200', expiry: 'Sep 2027', nafdac: 'A4-09871', rx: false },
};

const BLANK = { brand: '', generic: '', strength: '', packSize: '', form: 'Tablets', price: '', stockQty: '', onSale: true, batch: '', expiry: '', nafdac: '', rx: false };

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Add/edit product — POM toggle enforces prescription-only structurally in copy + preview:
// customers can never self-checkout an Rx item; they must upload for pharmacist review.
export default function SellerProduct() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';
  const isAdd = params.mode === 'add' || !PRODUCTS[params.productId];
  const initial = isAdd ? BLANK : PRODUCTS[params.productId];

  const [brand, setBrand] = useState(initial.brand);
  const [generic, setGeneric] = useState(initial.generic);
  const [strength, setStrength] = useState(initial.strength);
  const [packSize, setPackSize] = useState(initial.packSize);
  const [form, setForm] = useState(initial.form);
  const [price, setPrice] = useState(initial.price);
  const [stockQty, setStockQty] = useState(initial.stockQty);
  const [onSale, setOnSale] = useState(initial.onSale);
  const [batch, setBatch] = useState(initial.batch);
  const [expiry, setExpiry] = useState(initial.expiry);
  const [nafdac, setNafdac] = useState(initial.nafdac);
  const [rx, setRx] = useState(initial.rx);
  const [errors, setErrors] = useState({});

  function clearError(key) {
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate() {
    const e = {};
    if (!brand.trim()) e.brand = 'Please enter the brand name customers search for, e.g. Panadol.';
    if (!generic.trim()) e.generic = 'Please enter the generic (active ingredient) name, e.g. Paracetamol.';
    if (!strength.trim()) e.strength = 'Please enter the strength as one unit with the pack, e.g. 500 mg.';
    if (!packSize.trim()) e.packSize = 'Please enter the pack size, e.g. 24 tablets.';
    const priceNum = Number(price.replace(/[^\d.]/g, ''));
    if (!price.trim()) e.price = 'Please enter the price in naira, e.g. 1200.';
    else if (!Number.isFinite(priceNum) || priceNum <= 0) e.price = 'Price must be more than ₦0 — check the amount and try again.';
    if (stockQty.trim() === '') e.stockQty = 'Please enter how many packs you have in stock (0 if none).';
    else if (!/^\d+$/.test(stockQty.trim())) e.stockQty = 'Stock must be a whole number of packs, e.g. 18.';
    if (!batch.trim()) e.batch = 'Please enter the batch number (demo) so expired stock can be traced.';
    if (!expiry.trim()) e.expiry = 'Please enter the expiry date on this batch, e.g. Aug 2027.';
    if (!nafdac.trim()) e.nafdac = 'Please enter the NAFDAC Reg. № — only registered products can be sold.';
    else if (!/^[A-Za-z0-9][A-Za-z0-9\-]{3,}$/.test(nafdac.trim())) e.nafdac = 'That NAFDAC number looks incomplete — enter it as printed, e.g. A4-12045.';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function onSave() {
    if (!validate()) return;
    router.replace({ pathname: '/seller-catalogue', params: { role } });
  }

  const priceNum = Number(price.replace(/[^\d.]/g, '')) || 0;
  const previewDetail = [generic.trim(), [strength.trim(), packSize.trim()].filter(Boolean).join(' · ')].filter(Boolean).join(' ');

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label={isAdd ? 'Add product (demo)' : 'Save changes (demo)'} onPress={onSave} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Catalogue" onRight={() => router.replace({ pathname: '/seller-catalogue', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">{isAdd ? 'Add product' : 'Edit product'}</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Green Cross Pharmacy, Ikeja. Demo only — saving returns to the catalogue and stores nothing on a server.
        </Text>

        {/* Live preview — strength + pack as one unit, never truncated into chips */}
        <View style={styles.previewCard} accessibilityLabel={`Preview: ${brand || 'Brand name'}, ${previewDetail || 'strength and pack'}, ${priceNum ? `${money(priceNum)} per pack` : 'no price yet'}${rx ? ', prescription needed' : ', over the counter'}`}>
          <Text style={type.microLabel}>CUSTOMERS WILL SEE</Text>
          <Text style={[type.bodyStrong, { marginTop: 8 }]}>{brand.trim() || 'Brand name'}</Text>
          {previewDetail ? <Text style={type.caption}>{previewDetail}</Text> : null}
          <Text style={type.caption}>{form}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 4 }}>
            <Text style={styles.price}>{priceNum > 0 ? money(priceNum) : '₦—'} per pack</Text>
            {rx ? (
              <View style={styles.rxChip}>
                <Text style={[type.caption, { fontWeight: '700', color: C.amber }]}>⚠ Rx · Prescription needed</Text>
              </View>
            ) : (
              <View style={styles.otcChip}>
                <Text style={[type.caption, { fontWeight: '700', color: C.success }]}>✓ Over the counter</Text>
              </View>
            )}
          </View>
          <Text style={[type.caption, { marginTop: 4 }]}>
            {nafdac.trim() ? `NAFDAC Reg. № ${nafdac.trim()} (demo)` : 'NAFDAC Reg. № not entered yet'}
          </Text>
        </View>

        <Field label="Brand name" hint="What customers search for, e.g. Panadol." error={errors.brand}>
          <TextInput value={brand} onChangeText={(t) => { setBrand(t); clearError('brand'); }} placeholder="e.g. Panadol" placeholderTextColor={C.text3} accessibilityLabel="Brand name, required" style={[styles.input, errors.brand ? styles.inputError : null]} />
        </Field>
        <Field label="Generic name (active ingredient)" hint="e.g. Paracetamol. Helps customers compare." error={errors.generic}>
          <TextInput value={generic} onChangeText={(t) => { setGeneric(t); clearError('generic'); }} placeholder="e.g. Paracetamol" placeholderTextColor={C.text3} accessibilityLabel="Generic name, required" style={[styles.input, errors.generic ? styles.inputError : null]} />
        </Field>

        <View style={styles.halfRow}>
          <View style={{ flex: 1 }}>
            <Field label="Strength (one unit with pack)" error={errors.strength}>
              <TextInput value={strength} onChangeText={(t) => { setStrength(t); clearError('strength'); }} placeholder="e.g. 500 mg" placeholderTextColor={C.text3} accessibilityLabel="Strength, required. Shown together with pack size as one unit." style={[styles.input, errors.strength ? styles.inputError : null]} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Pack size" error={errors.packSize}>
              <TextInput value={packSize} onChangeText={(t) => { setPackSize(t); clearError('packSize'); }} placeholder="e.g. 24 tablets" placeholderTextColor={C.text3} accessibilityLabel="Pack size, required. Shown together with strength as one unit." style={[styles.input, errors.packSize ? styles.inputError : null]} />
            </Field>
          </View>
        </View>
        <Text style={[type.caption, { marginTop: 6 }]}>
          Customers see strength + pack as one line: “{strength.trim() || '500 mg'} · {packSize.trim() || '24 tablets'}” — it is never split or shortened.
        </Text>

        <Text style={[type.bodyStrong, { marginTop: 24, marginBottom: 8 }]}>Form</Text>
        <View style={styles.chipWrap}>
          {FORMS.map((f) => (
            <Chip key={f} label={f} selected={form === f} onPress={() => setForm(f)} />
          ))}
        </View>

        <View style={styles.halfRow}>
          <View style={{ flex: 1 }}>
            <Field label="Price per pack (₦)" error={errors.price}>
              <TextInput value={price} onChangeText={(t) => { setPrice(t.replace(/[^\d.]/g, '')); clearError('price'); }} placeholder="e.g. 1200" placeholderTextColor={C.text3} keyboardType="decimal-pad" accessibilityLabel="Price per pack in naira, required" style={[styles.input, { fontVariant: ['tabular-nums'] }, errors.price ? styles.inputError : null]} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Stock (packs)" error={errors.stockQty}>
              <TextInput value={stockQty} onChangeText={(t) => { setStockQty(t.replace(/\D/g, '').slice(0, 6)); clearError('stockQty'); }} placeholder="e.g. 18" placeholderTextColor={C.text3} keyboardType="number-pad" accessibilityLabel="Stock quantity in packs, required" style={[styles.input, { fontVariant: ['tabular-nums'] }, errors.stockQty ? styles.inputError : null]} />
            </Field>
          </View>
        </View>
        {priceNum > 0 ? (
          <Text style={[type.caption, { marginTop: 6, fontVariant: ['tabular-nums'] }]}>
            ₦{priceNum.toLocaleString('en-NG')} per pack · ₦{(priceNum * (Number(stockQty) || 0)).toLocaleString('en-NG')} worth in stock (demo)
          </Text>
        ) : null}

        {/* On-sale toggle */}
        <Pressable
          onPress={() => setOnSale(!onSale)}
          accessibilityRole="switch"
          accessibilityState={{ checked: onSale }}
          accessibilityLabel={onSale ? 'On sale. Tap to turn off sale.' : 'Off sale. Tap to put on sale.'}
          style={({ pressed }) => [styles.toggleCard, pressed && { opacity: 0.85 }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>{onSale ? '✓ On sale' : '○ Off sale'}</Text>
            <Text style={type.caption}>{onSale ? 'Customers can see and buy this product.' : 'Hidden from customers until you turn it on.'}</Text>
          </View>
          <View style={[styles.togglePill, onSale && styles.togglePillOn]}>
            <Text style={[styles.togglePillText, onSale && styles.togglePillTextOn]}>{onSale ? 'ON' : 'OFF'}</Text>
          </View>
        </Pressable>

        {/* Batch / expiry (demo) */}
        <Text style={[type.title2, { marginTop: 24 }]} accessibilityRole="header">Batch (demo)</Text>
        <View style={styles.halfRow}>
          <View style={{ flex: 1 }}>
            <Field label="Batch №" error={errors.batch}>
              <TextInput value={batch} onChangeText={(t) => { setBatch(t); clearError('batch'); }} placeholder="e.g. PNC24-118" placeholderTextColor={C.text3} accessibilityLabel="Batch number (demo)" style={[styles.input, errors.batch ? styles.inputError : null]} />
            </Field>
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Batch expiry" error={errors.expiry}>
              <TextInput value={expiry} onChangeText={(t) => { setExpiry(t); clearError('expiry'); }} placeholder="e.g. Aug 2027" placeholderTextColor={C.text3} accessibilityLabel="Batch expiry date (demo)" style={[styles.input, errors.expiry ? styles.inputError : null]} />
            </Field>
          </View>
        </View>

        <Field label="NAFDAC Reg. №" hint="Only NAFDAC-registered products can be sold. Enter as printed, e.g. A4-12045." error={errors.nafdac}>
          <TextInput value={nafdac} onChangeText={(t) => { setNafdac(t.toUpperCase()); clearError('nafdac'); }} placeholder="e.g. A4-12045" placeholderTextColor={C.text3} accessibilityLabel="NAFDAC registration number, required" style={[styles.input, errors.nafdac ? styles.inputError : null]} />
        </Field>

        {/* Rx-required toggle with structural warning */}
        <Pressable
          onPress={() => setRx(!rx)}
          accessibilityRole="switch"
          accessibilityState={{ checked: rx}
          }
          accessibilityLabel={rx ? 'Prescription required. This is a prescription-only medicine. Tap to mark over the counter.' : 'No prescription required. Tap to mark prescription-only.'}
          style={({ pressed }) => [styles.toggleCard, rx && styles.toggleCardRx, pressed && { opacity: 0.85 }]}
        >
          <View style={{ flex: 1 }}>
            <Text style={type.bodyStrong}>{rx ? '⚠ Prescription required (Rx)' : '✓ No prescription required'}</Text>
            <Text style={type.caption}>
              {rx ? 'Pharmacist must validate a prescription before packing.' : 'Customers can buy this straight away.'}
            </Text>
          </View>
          <View style={[styles.togglePill, rx && styles.togglePillRx]}>
            <Text style={[styles.togglePillText, rx && styles.togglePillTextOn]}>{rx ? 'Rx ON' : 'OTC'}</Text>
          </View>
        </Pressable>

        {rx ? (
          <View style={styles.rxWarning} accessibilityRole="alert">
            <Text style={[type.bodyStrong, { color: C.amber }]}>⚠ Prescription-only — no self-checkout</Text>
            <Text style={[type.body, { color: C.amber, marginTop: 6 }]}>
              Customers cannot buy this without a pharmacist-validated prescription. There is no Add-to-cart for this item:
              the customer must upload a prescription, and your pharmacist (Pharmacist Funmi Okafor, PCN № PCN-LAG-04521) reviews it before anything is packed.
            </Text>
          </View>
        ) : (
          <Text style={[type.caption, { marginTop: 8 }]}>
            Over-the-counter: customers add it to cart and pay normally. Only turn this off if the medicine is genuinely not prescription-only.
          </Text>
        )}

        <Text style={[type.caption, { marginTop: 20, textAlign: 'center' }]}>
          Demo only — Save returns to the catalogue on this phone. No price, stock or licence data leaves the device.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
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

const styles = {
  previewCard: {
    marginTop: 20, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  price: {
    fontFamily: FONT, fontSize: 18, lineHeight: 24, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'],
  },
  rxChip: {
    backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 999, paddingHorizontal: 10, minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  otcChip: {
    backgroundColor: C.successTint, borderRadius: 999, paddingHorizontal: 10,
    minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  input: {
    height: 56, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    borderRadius: 16, paddingHorizontal: 16, fontFamily: FONT, fontSize: 16, lineHeight: 24, color: C.text1,
  },
  inputError: { borderColor: C.danger },
  halfRow: { flexDirection: 'row', gap: 12 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 68,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16, marginTop: 20,
  },
  toggleCardRx: { backgroundColor: C.amberTint, borderColor: '#E8C86A' },
  togglePill: {
    minWidth: 72, minHeight: 48, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  togglePillOn: { backgroundColor: C.ink, borderColor: C.ink },
  togglePillRx: { backgroundColor: C.amber, borderColor: C.amber },
  togglePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] },
  togglePillTextOn: { color: '#FFFFFF' },
  rxWarning: {
    marginTop: 12, backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A',
    borderRadius: 16, padding: 16,
  },
};
