import React, { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { C, CrossMark, EmergencyFooter, ScreenShell, type } from '../components/ui';

// S1 Splash — design.md §5. Auto-advances ≤1.2s. Dev aid: ?hold=1 stays on splash (screenshot capture).
export default function Splash() {
  const params = useLocalSearchParams();
  const hold = params.hold === '1' || params.hold === 'true';

  useEffect(() => {
    if (hold) return undefined;
    const t = setTimeout(() => {
      router.replace('/onboarding');
    }, 1200);
    return () => clearTimeout(t);
  }, [hold]);

  return (
    <ScreenShell
      footer={
        <View>
          <EmergencyFooter />
        </View>
      }
    >
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 40 }}>
        <CrossMark size={72} />
        <Text style={[type.display, { marginTop: 20, fontSize: 36, lineHeight: 42 }]} accessibilityRole="header">
          Kemist
        </Text>
        <Text style={[type.body, { color: C.text2, marginTop: 8, textAlign: 'center' }]}>
          Medicine, delivered by real pharmacies
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 32, minHeight: 48 }}>
          <ActivityIndicator size="small" color={C.ink} accessibilityLabel="Loading" />
          <Text style={type.caption}>Loading…</Text>
        </View>
        <Text style={[type.caption, { marginTop: 16, textAlign: 'center', maxWidth: 300 }]}>
          Lagos &amp; Abuja first — more cities soon.
        </Text>
      </View>
    </ScreenShell>
  );
}
