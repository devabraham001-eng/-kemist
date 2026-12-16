import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type, FONT } from '../../components/ui';

const INITIAL_PRODUCTS = [
  {
    id: 'panadol',
    brand: 'Panadol',
    generic: 'Paracetamol',
    detail: 'Paracetamol 500 mg · 24 tablets',
    price: 1200,
    stock: 18,
    onSale: true,
    rx: false,
    nafdac: 'NAFDAC Reg. № A4-12045',
    updatedDays: 0,
  },
  {
    id: 'amoxicillin',
    brand: 'Amoxicillin',
    generic: 'Amoxicillin',
    detail: 'Amoxicillin 500 mg · 21 capsules',
    price: 4500,
    stock: 9,
    onSale: true,
    rx: true,
    nafdac: 'NAFDAC Reg. № A4-05231',
    updatedDays: 2,
  },
  {
    id: 'brufen',
    brand: 'Brufen',
    generic: 'Ibuprofen',
    detail: 'Ibuprofen 400 mg · 20 tablets',
    price: 1800,
    stock: 14,
    onSale: true,
    rx: false,
    nafdac: 'NAFDAC Reg. № A4-07712',
    updatedDays: 9,
  },
  {
    id: 'allergex',
    brand: 'Allergex',
    generic: 'Cetirizine',
    detail: 'Cetirizine 10 mg · 10 tablets',
    price: 1500,
    stock: 22,
    onSale: true,
    rx: false,
    nafdac: 'NAFDAC Reg. № A4-06398',
    updatedDays: 11,
  },
  {
    id: 'vitamin-c',
    brand: 'Vitamin C',
    generic: 'Ascorbic acid',
    detail: 'Vitamin C 1000 mg · 20 effervescent tablets',
    price: 2500,
    stock: 3,
    onSale: true,
    rx: false,
    nafdac: 'NAFDAC Reg. № A4-04120',
    updatedDays: 1,
  },
  {
    id: 'artemether',
    brand: 'Artemether / Lumefantrine',
    generic: 'Artemether + Lumefantrine',
    detail: 'Artemether + Lumefantrine 20 mg / 120 mg · 24 tablets',
    price: 4200,
    stock: 2,
    onSale: true,
    rx: false,
    nafdac: 'NAFDAC Reg. № A4-09187',
    updatedDays: 8,
  },
  {
    id: 'emzor-paracetamol',
    brand: 'Emzor Paracetamol',
    generic: 'Paracetamol',
    detail: 'Paracetamol 500 mg · 24 tablets',
    price: 900,
    stock: 0,
    onSale: false,
    rx: false,
    nafdac: 'NAFDAC Reg. № A4-09871',
    updatedDays: 0,
  },
];

const LOW_STOCK_THRESHOLD = 3;

function money(n) {
  return `₦${Number(n).toLocaleString('en-NG')}`;
}

// Catalogue — stock toggles are functional local state (demo). Stale = not updated in 7+ days.
export default function SellerCatalogue() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';
  const [products, setProducts] = useState(INITIAL_PRODUCTS);
  const [csvState, setCsvState] = useState(null); // null | 'checked'

  const staleCount = products.filter((p) => p.updatedDays >= 7).length;
  const lowCount = products.filter((p) => p.onSale && p.stock <= LOW_STOCK_THRESHOLD).length;

  function toggleSale(id) {
    setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, onSale: !p.onSale } : p)));
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Add product" onPress={() => router.push({ pathname: '/seller-product', params: { role, mode: 'add' } })} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} rightLabel="Settings" onRight={() => router.push({ pathname: '/seller-settings', params: { role } })} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Catalogue</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Green Cross Pharmacy, Ikeja · {products.filter((p) => p.onSale).length} on sale (demo list)
        </Text>

        {staleCount > 0 ? (
          <View style={styles.staleBanner} accessibilityRole="alert">
            <Text style={{ fontSize: 18 }}>⚠</Text>
            <Text style={[type.caption, { color: C.amber, fontWeight: '600', flex: 1 }]}>
              {staleCount} items not updated in 7 days — check price and stock, then tap the item to update it. Stale prices lose customer trust.
            </Text>
          </View>
        ) : null}
        {lowCount > 0 ? (
          <View style={styles.lowBanner} accessibilityRole="alert">
            <Text style={{ fontSize: 18 }}>⚠</Text>
            <Text style={[type.caption, { color: C.amber, fontWeight: '600', flex: 1 }]}>
              Low stock: {lowCount} item{lowCount === 1 ? '' : 's'} at {LOW_STOCK_THRESHOLD} packs or fewer. Reorder before they run out mid-order.
            </Text>
          </View>
        ) : null}

        <View style={{ gap: 12, marginTop: 16 }}>
          {products.map((p) => {
            const isStale = p.updatedDays >= 7;
            const isLow = p.onSale && p.stock <= LOW_STOCK_THRESHOLD;
            return (
              <View key={p.id} style={[styles.productCard, !p.onSale && styles.productCardOff]}>
                <Pressable
                  onPress={() => router.push({ pathname: '/seller-product', params: { role, productId: p.id } })}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${p.brand}, generic ${p.generic}, ${p.detail}, ${money(p.price)} per pack, ${p.stock} packs in stock, ${p.onSale ? 'on sale' : 'off sale'}.${p.rx ? ' Prescription needed.' : ''} ${p.nafdac}.${isStale ? ` Not updated in ${p.updatedDays} days.` : ''}${isLow ? ' Low stock.' : ''}`}
                  style={({ pressed }) => [styles.productMain, pressed && { opacity: 0.8 }]}
                >
                  <View style={styles.productIcon}>
                    <Text style={{ fontSize: 24 }}>💊</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={type.bodyStrong}>{p.brand}</Text>
                    <Text style={type.caption}>Generic: {p.generic}</Text>
                    {/* Strength + pack as one unbreakable unit */}
                    <Text style={type.caption}>{p.detail}</Text>
                    <Text style={styles.price}>{money(p.price)} per pack</Text>
                    <Text style={type.caption}>{p.nafdac} (demo)</Text>
                  </View>
                </Pressable>

                <View style={styles.flagRow}>
                  {p.rx ? (
                    <View style={[styles.flagChip, styles.rxChip]}>
                      <Text style={[type.caption, { fontWeight: '700', color: C.amber }]}>⚠ Rx · Prescription needed</Text>
                    </View>
                  ) : null}
                  <View style={[styles.flagChip, p.onSale ? styles.stockChipOn : styles.stockChipOff]}>
                    <Text style={[type.caption, { fontWeight: '700', color: p.onSale ? C.success : C.text2, fontVariant: ['tabular-nums'] }]}>
                      {p.onSale ? `✓ In stock · ${p.stock} packs` : '○ Off sale'}
                    </Text>
                  </View>
                  {isLow ? (
                    <View style={[styles.flagChip, styles.lowChip]}>
                      <Text style={[type.caption, { fontWeight: '700', color: C.amber, fontVariant: ['tabular-nums'] }]}>
                        ⚠ Low stock · {p.stock} left
                      </Text>
                    </View>
                  ) : null}
                  {isStale ? (
                    <View style={[styles.flagChip, styles.staleChip]}>
                      <Text style={[type.caption, { fontWeight: '700', color: C.amber, fontVariant: ['tabular-nums'] }]}>
                        ◷ Not updated in {p.updatedDays} days
                      </Text>
                    </View>
                  ) : null}
                </View>

                <View style={styles.toggleRow}>
                  <Text style={[type.caption, { flex: 1 }]}>
                    {p.onSale ? 'On sale — customers can buy this.' : 'Off sale — hidden from customers.'}
                  </Text>
                  <Pressable
                    onPress={() => toggleSale(p.id)}
                    accessibilityRole="switch"
                    accessibilityState={{ checked: p.onSale }}
                    accessibilityLabel={`${p.brand} on sale switch. Currently ${p.onSale ? 'on sale' : 'off sale'}. Tap to turn ${p.onSale ? 'off sale' : 'on sale'}.`}
                    style={({ pressed }) => [styles.togglePill, p.onSale && styles.togglePillOn, pressed && { opacity: 0.8 }]}
                  >
                    <Text style={[styles.togglePillText, p.onSale && styles.togglePillTextOn]}>
                      {p.onSale ? 'ON SALE' : 'OFF'}
                    </Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </View>

        <View style={{ marginTop: 12 }}>
          <GhostLinkButton label="Back to orders queue" onPress={() => router.replace({ pathname: '/seller-dashboard', params: { role } })} />
        </View>

        {/* CSV import — demo section only (no separate import page, no file picker) */}
        <View style={styles.csvCard}>
          <Text style={type.title2}>Import from CSV</Text>
          <Text style={[type.body, { marginTop: 8 }]}>
            Already keep stock in a spreadsheet? Import a CSV with brand, generic, strength, pack, price, stock and NAFDAC Reg. № columns.
          </Text>
          {csvState === 'checked' ? (
            <View style={styles.csvDone} accessibilityRole="status">
              <Text style={[type.body, { color: C.success, fontWeight: '600' }]}>
                ✓ Demo check complete — no file was read. In the live app, 12 rows would be checked: 10 ready, 2 need a NAFDAC Reg. № before they can go on sale.
              </Text>
            </View>
          ) : (
            <View style={{ marginTop: 12 }}>
              <SecondaryButton label="Import products from CSV (demo)" onPress={() => setCsvState('checked')} />
            </View>
          )}
        </View>

        <Text style={[type.caption, { marginTop: 16, textAlign: 'center' }]}>
          Stock toggles update this screen only (demo). Tap a product to edit price, stock and prescription settings.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  staleBanner: {
    flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 16,
    backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A', borderRadius: 12, padding: 12,
  },
  lowBanner: {
    flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 12,
    backgroundColor: C.amberTint, borderRadius: 12, padding: 12,
  },
  productCard: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor, borderRadius: 24, padding: 16,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  productCardOff: { opacity: 0.72 },
  productMain: { flexDirection: 'row', gap: 12, minHeight: 48, alignItems: 'flex-start' },
  productIcon: {
    width: 52, height: 52, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  price: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '700',
    color: C.text1, fontVariant: ['tabular-nums'], marginTop: 2,
  },
  flagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  flagChip: {
    borderRadius: 999, paddingHorizontal: 10, minHeight: 32, alignItems: 'center', justifyContent: 'center',
  },
  rxChip: { backgroundColor: C.amberTint, borderWidth: 1, borderColor: '#E8C86A' },
  stockChipOn: { backgroundColor: C.successTint },
  stockChipOff: { backgroundColor: C.canvas },
  lowChip: { backgroundColor: C.amberTint },
  staleChip: { backgroundColor: C.canvas, borderWidth: 1, borderColor: C.borderDecor },
  toggleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12,
    paddingTop: 12, borderTopWidth: 1, borderTopColor: C.borderDecor,
  },
  togglePill: {
    minWidth: 88, minHeight: 48, borderRadius: 999, backgroundColor: C.canvas,
    borderWidth: 1.5, borderColor: C.borderControl, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12,
  },
  togglePillOn: { backgroundColor: C.ink, borderColor: C.ink },
  togglePillText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.text1, fontVariant: ['tabular-nums'] },
  togglePillTextOn: { color: '#FFFFFF' },
  csvCard: {
    marginTop: 20, backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16,
  },
  csvDone: {
    marginTop: 12, backgroundColor: C.successTint, borderWidth: 1, borderColor: '#BFE3CC',
    borderRadius: 16, padding: 14,
  },
};
