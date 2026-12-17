import React, { useEffect } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { C, FONT } from '../components/ui';

// Monochrome emergency footer for the dark splash (white/grey, never colour-only).
function EmergencyFooter() {
  return (
    <View style={styles.emRow} accessibilityLabel="Emergency? Call 112">
      <Text style={styles.emText}>Emergency? </Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Call 112"
        onPress={() => Linking.openURL('tel:112').catch(() => {})}
        hitSlop={8}
        style={({ pressed }) => [styles.emLinkHit, pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.emLink}>Call 112</Text>
      </Pressable>
    </View>
  );
}

// S1 Splash — full-bleed ink screen, zero chrome. Auto-advances ≤1.2s.
// Dev aid: ?hold=1 (or hold=true) stays on splash for screenshot capture.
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
    <View style={styles.root}>
      <View
        style={styles.ghost}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <View style={styles.ghostBarH} />
        <View style={styles.ghostBarV} />
      </View>

      <View style={styles.column}>
        <View style={styles.center}>
          <View
            style={styles.mark}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
          >
            <Text style={styles.markPlus}>+</Text>
          </View>
          <Text style={styles.wordmark} accessibilityRole="header">
            Kemist
          </Text>
          <Text style={styles.tagline}>Medicine, delivered by real pharmacies</Text>
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color="#FFFFFF" accessibilityLabel="Loading" />
            <Text style={styles.loadingText}>Loading…</Text>
          </View>
        </View>

        <View style={styles.bottom}>
          <Text style={styles.coverage}>Lagos &amp; Abuja first — more cities soon.</Text>
          <EmergencyFooter />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.ink, alignItems: 'center', overflow: 'hidden' },
  ghost: { position: 'absolute', width: 360, height: 360, right: -76, bottom: -118 },
  ghostBarH: {
    position: 'absolute', left: 0, right: 0, top: 138, height: 84, borderRadius: 42,
    backgroundColor: '#1F1F1F',
  },
  ghostBarV: {
    position: 'absolute', top: 0, bottom: 0, left: 138, width: 84, borderRadius: 42,
    backgroundColor: '#1F1F1F',
  },
  column: {
    flex: 1, width: '100%', maxWidth: 480, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: 24 },
  mark: {
    width: 76, height: 76, borderRadius: 24, backgroundColor: '#FFFFFF',
    alignItems: 'center', justifyContent: 'center',
  },
  markPlus: {
    fontFamily: FONT, color: C.ink, fontSize: 54, lineHeight: 58, fontWeight: '800', marginTop: -3,
  },
  wordmark: {
    fontFamily: FONT, color: '#FFFFFF', fontSize: 46, lineHeight: 52, fontWeight: '800',
    letterSpacing: -1.6, marginTop: 22,
  },
  tagline: {
    fontFamily: FONT, color: '#C9C9C9', fontSize: 17, lineHeight: 26, marginTop: 10,
    textAlign: 'center', paddingHorizontal: 16,
  },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 44, minHeight: 48 },
  loadingText: {
    fontFamily: FONT, color: '#A8A8A8', fontSize: 14, lineHeight: 20, letterSpacing: 0.3,
    fontWeight: '600',
  },
  bottom: { alignItems: 'center' },
  coverage: {
    fontFamily: FONT, color: '#8F8F8F', fontSize: 14, lineHeight: 20, textAlign: 'center',
    marginBottom: 2,
  },
  emRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  emText: { fontFamily: FONT, color: '#B3B3B3', fontSize: 14, lineHeight: 20 },
  emLinkHit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  emLink: {
    fontFamily: FONT, color: '#FFFFFF', fontSize: 14, lineHeight: 20, fontWeight: '700',
    textDecorationLine: 'underline',
  },
});
