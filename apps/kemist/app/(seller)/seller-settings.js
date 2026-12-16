import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type, FONT } from '../../components/ui';

/**
 * Seller settings (seller branch, rewritten after the original file was
 * corrupted by a cancelled write — all-null bytes).
 * Demo-only: local state, no persistence, no network.
 */

function ToggleRow({ label, caption, value, onToggle, danger }) {
  return (
    <View style={styles.toggleRow}>
      <View style={{ flex: 1 }}>
        <Text style={[type.bodyStrong, danger ? { color: C.danger } : null]}>{label}</Text>
        {caption ? <Text style={[type.caption, { marginTop: 2 }]}>{caption}</Text> : null}
      </View>
      <Pressable
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
        accessibilityLabel={label}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.switchTrack,
          value ? styles.switchOn : styles.switchOff,
          pressed && { opacity: 0.75 },
        ]}
      >
        <View style={[styles.switchKnob, value ? styles.knobOn : styles.knobOff]} />
      </Pressable>
    </View>
  );
}

export default function SellerSettings() {
  const params = useLocalSearchParams();
  const role = params.role || 'pharmacy';

  const [paused, setPaused] = useState(false);
  const [radius, setRadius] = useState('3 km');
  const [notifyOrders, setNotifyOrders] = useState(true);
  const [notifyRx, setNotifyRx] = useState(true);
  const [notifyPayouts, setNotifyPayouts] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  const [saved, setSaved] = useState(false);

  const touch = () => setSaved(false);

  return (
    <ScreenShell
      footer={
        <View>
          {saved ? (
            <Text style={[type.caption, { color: C.success, fontWeight: '600', marginBottom: 8 }]} accessibilityRole="alert">
              ✓ Settings saved (demo) — customers will see the updated hours and availability.
            </Text>
          ) : null}
          <PrimaryButton label="Save settings" onPress={() => setSaved(true)} />
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.back()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <Text style={type.title1} accessibilityRole="header">Store settings</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Green Cross Pharmacy · Ikeja, Lagos. Changes apply to your storefront immediately.
        </Text>

        <View style={styles.card}>
          <Text style={type.title2}>Availability</Text>
          <ToggleRow
            label="Pause new orders"
            caption={paused ? 'Customers see your store as temporarily closed. Existing orders are unaffected.' : 'Accepting new orders now.'}
            value={paused}
            onToggle={() => { setPaused(!paused); touch(); }}
          />
          <Text style={[type.caption, { marginTop: 8 }]}>
            {paused ? '✕ Paused — new orders are held back until you switch this off.' : '✓ Open — orders will arrive in your inbox.'}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Opening hours</Text>
          <View style={styles.hoursRow}><Text style={type.body}>Monday – Saturday</Text><Text style={[type.bodyStrong, styles.num]}>8:00am – 10:00pm</Text></View>
          <View style={styles.hoursRow}><Text style={type.body}>Sunday</Text><Text style={[type.bodyStrong, styles.num]}>12:00pm – 8:00pm</Text></View>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Orders placed outside these hours are queued and shown when you open. Edit hours later in the full dashboard.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Delivery radius</Text>
          <Text style={[type.caption, { marginTop: 4 }]}>How far your riders will deliver from this pharmacy.</Text>
          <View style={styles.chipRow}>
            {['2 km', '3 km', '5 km'].map((r) => {
              const selected = radius === r;
              return (
                <Pressable
                  key={r} accessibilityRole="radio" accessibilityState={{ selected }}
                  accessibilityLabel={`Delivery radius ${r}`}
                  onPress={() => { setRadius(r); touch(); }}
                  style={({ pressed }) => [styles.chip, selected ? styles.chipSelected : null, pressed && { opacity: 0.75 }]}
                >
                  <Text style={[type.label, selected ? styles.chipTextOn : styles.chipText]}>{r}</Text>
                </Pressable>
              );
            })}
          </View>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Currently serving Ikeja, Allen Avenue, Oregun, Ogba and Berger areas.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Licence &amp; verification</Text>
          <View style={styles.hoursRow}><Text style={type.caption}>PCN premises №</Text><Text style={[type.bodyStrong, styles.num]}>PCN-LAG-001234</Text></View>
          <View style={styles.hoursRow}><Text style={type.caption}>Superintendent pharmacist</Text><Text style={type.bodyStrong}>Funmi Okafor</Text></View>
          <View style={styles.hoursRow}><Text style={type.caption}>Licence expires</Text><Text style={[type.bodyStrong, styles.num]}>30 Nov 2026</Text></View>
          <View style={[styles.warnBox]} accessibilityRole="alert">
            <Text style={[type.caption, { color: C.amber, fontWeight: '600' }]}>
              ⚠ Expires within 90 days — renew on the PCN portal so selling is not interrupted.
            </Text>
          </View>
          <Text style={[type.caption, { marginTop: 8 }]}>
            Kemist checks your premises licence against PCN records. Products are shown as “Licensed” only while the licence is current.
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={type.title2}>Notifications</Text>
          <ToggleRow label="New orders" caption="Alert sound + push when an order arrives." value={notifyOrders}
            onToggle={() => { setNotifyOrders(!notifyOrders); touch(); }} />
          <ToggleRow label="Prescription review needed" caption="When a customer uploads a prescription to your pharmacy." value={notifyRx}
            onToggle={() => { setNotifyRx(!notifyRx); touch(); }} />
          <ToggleRow label="Payouts" caption="When a settlement is paid to your bank." value={notifyPayouts}
            onToggle={() => { setNotifyPayouts(!notifyPayouts); touch(); }} />
        </View>

        <View style={[styles.card, styles.dangerCard]}>
          <Text style={[type.title2, { color: C.danger }]}>Danger zone</Text>
          {confirmClose ? (
            <View>
              <Text style={[type.body, { marginTop: 8 }]}>
                Close your storefront? Customers will no longer see your pharmacy and you will stop receiving orders. Existing orders still need fulfilling.
              </Text>
              <View style={{ flexDirection: 'row', gap: 12, marginTop: 12 }}>
                <Pressable accessibilityRole="button" onPress={() => setConfirmClose(false)}
                  style={({ pressed }) => [styles.smallBtn, pressed && { opacity: 0.75 }]}>
                  <Text style={type.label}>Keep store open</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => { setPaused(true); setConfirmClose(false); touch(); }}
                  style={({ pressed }) => [styles.smallBtnDanger, pressed && { opacity: 0.75 }]}>
                  <Text style={[type.label, { color: '#FFFFFF' }]}>Pause selling (demo)</Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <Pressable accessibilityRole="button" onPress={() => setConfirmClose(true)}
              style={({ pressed }) => [styles.dangerLink, pressed && { opacity: 0.75 }]}>
              <Text style={[type.label, { color: C.danger }]}>Close storefront…</Text>
            </Pressable>
          )}
        </View>

        <EmergencyFooter />
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  card: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
    borderRadius: 24, padding: 16, marginTop: 16,
  },
  dangerCard: { borderColor: '#F3C2BC' },
  toggleRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  switchTrack: {
    width: 56, height: 32, borderRadius: 999, justifyContent: 'center', paddingHorizontal: 4,
  },
  switchOn: { backgroundColor: C.ink },
  switchOff: { backgroundColor: C.canvas, borderWidth: 1.5, borderColor: C.borderControl },
  switchKnob: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF' },
  knobOn: { alignSelf: 'flex-end' },
  knobOff: { alignSelf: 'flex-start' },
  hoursRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: C.borderDecor,
  },
  num: { fontVariantNumeric: 'tabular-nums' },
  chipRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  chip: {
    minHeight: 48, paddingHorizontal: 18, justifyContent: 'center',
    borderRadius: 999, borderWidth: 1.5, borderColor: C.borderControl, backgroundColor: C.paper,
  },
  chipSelected: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { color: C.text1 },
  chipTextOn: { color: '#FFFFFF' },
  warnBox: {
    backgroundColor: C.amberTint || '#FFF3D6', borderRadius: 12,
    paddingHorizontal: 12, paddingVertical: 10, marginTop: 12,
  },
  dangerLink: { minHeight: 48, justifyContent: 'center', marginTop: 4 },
  smallBtn: {
    minHeight: 48, paddingHorizontal: 16, justifyContent: 'center',
    borderRadius: 999, borderWidth: 1.5, borderColor: C.borderControl, backgroundColor: C.paper,
  },
  smallBtnDanger: {
    minHeight: 48, paddingHorizontal: 16, justifyContent: 'center',
    borderRadius: 999, backgroundColor: C.danger,
  },
};
