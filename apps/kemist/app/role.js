import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { C, EmergencyFooter, HeaderRow, PrimaryButton, ScreenShell, type } from '../components/ui';

const ROLES = [
  {
    id: 'customer',
    icon: '🛒',
    name: 'Customer',
    promise: 'Buy medicines — order everyday and prescription medicine from nearby pharmacies.',
    need: 'You’ll need: a phone number. That’s it to start.',
  },
  {
    id: 'pharmacy',
    icon: '🏪',
    name: 'Pharmacy',
    promise: 'Sell medicines — list your medicines and reach customers near your pharmacy.',
    need: 'You’ll need: your PCN licence and pharmacy premises details for verification.',
  },
  {
    id: 'rider',
    icon: '🏍️',
    name: 'Rider',
    promise: 'Deliver — pick up packed orders and deliver them to customers nearby.',
    need: 'You’ll need: ID, a phone and means of transport for verification.',
  },
];

// S3 Role selection — design.md §5 / skill.md §3. One app; role chosen before login.
export default function Role() {
  const params = useLocalSearchParams();
  const [selected, setSelected] = useState(params.role || null);
  const [helper, setHelper] = useState('');

  function onContinue() {
    if (!selected) {
      setHelper('Select an option to continue');
      return;
    }
    router.push({ pathname: '/login', params: { role: selected } });
  }

  return (
    <ScreenShell
      footer={
        <View>
          <PrimaryButton label="Continue" onPress={onContinue} />
          <Text style={[type.caption, { textAlign: 'center', marginTop: 8, minHeight: 20 }]}>
            {helper || 'Select an option to continue'}
          </Text>
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow onBack={() => router.replace('/onboarding')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 8 }}>
        <Text style={type.title1} accessibilityRole="header">How will you use Kemist?</Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8 }]}>
          Choose one — you can switch later in Account after verification.
        </Text>

        <View style={{ gap: 12, marginTop: 24 }} accessibilityLabel="Choose your role">
          {ROLES.map((r) => {
            const isSel = selected === r.id;
            return (
              <Pressable
                key={r.id}
                onPress={() => { setSelected(r.id); setHelper(''); }}
                accessibilityRole="radio"
                accessibilityState={{ selected: isSel }}
                accessibilityLabel={`${r.name}. ${r.promise} ${r.need}`}
                style={({ pressed }) => [
                  styles.roleCard,
                  isSel && styles.roleCardSelected,
                  pressed && { opacity: 0.85 },
                ]}
              >
                <View style={styles.roleIcon}>
                  <Text style={{ fontSize: 28, lineHeight: 34 }}>{r.icon}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={type.title2}>{r.name}</Text>
                  <Text style={[type.caption, { marginTop: 2 }]}>{r.promise}</Text>
                  <Text style={[type.caption, { marginTop: 4, color: C.text1, fontWeight: '600' }]}>{r.need}</Text>
                </View>
                <View style={[styles.radio, isSel && styles.radioSelected]}>
                  {isSel ? <Text style={styles.check}>✓</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>

        <Text style={[type.caption, { marginTop: 16 }]}>
          One Kemist app for everyone — your home screen changes after you sign in.
        </Text>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  roleCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 88,
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 16,
  },
  roleCardSelected: { borderWidth: 2, borderColor: C.ink },
  roleIcon: {
    width: 56, height: 56, borderRadius: 16, backgroundColor: C.canvas,
    alignItems: 'center', justifyContent: 'center',
  },
  radio: {
    width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper,
  },
  radioSelected: { backgroundColor: C.blue, borderColor: C.blue },
  check: { color: '#FFFFFF', fontSize: 16, lineHeight: 20, fontWeight: '700' },
};
