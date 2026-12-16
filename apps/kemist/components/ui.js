import React from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

// Tokens from design.md §1–3
export const C = {
  ink: '#141414',
  paper: '#FFFFFF',
  canvas: '#F5F5F5',
  text1: '#141414',
  text2: '#595959',
  text3: '#707070',
  borderDecor: '#DBDBDB',
  borderControl: '#595959',
  blue: '#0066FF',
  blueDark: '#0047B3',
  blueTint: '#EAF2FF',
  success: '#0B6E2F',
  successTint: '#E6F4EA',
  amber: '#7A4A00',
  amberTint: '#FFF3D6',
  danger: '#B3261E',
  dangerTint: '#FDECEA',
};

const FONT = 'Instrument Sans, Inter, Roboto, sans-serif';

export const type = {
  display: { fontFamily: FONT, fontSize: 32, lineHeight: 38, fontWeight: '700', letterSpacing: -0.5, color: C.text1 },
  title1: { fontFamily: FONT, fontSize: 24, lineHeight: 30, fontWeight: '700', letterSpacing: -0.3, color: C.text1 },
  title2: { fontFamily: FONT, fontSize: 20, lineHeight: 26, fontWeight: '600', letterSpacing: -0.2, color: C.text1 },
  bodyL: { fontFamily: FONT, fontSize: 18, lineHeight: 26, fontWeight: '400', color: C.text1 },
  body: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '400', color: C.text1 },
  bodyStrong: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text1 },
  caption: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '400', color: C.text2 },
  captionDanger: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '400', color: C.danger },
  microLabel: { fontFamily: FONT, fontSize: 12, lineHeight: 16, fontWeight: '600', letterSpacing: 0.4, color: C.text2 },
};

export function ScreenShell({ children, footer }) {
  return (
    <View style={styles.screen}>
      <View style={styles.inner}>
        <View style={styles.content}>{children}</View>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </View>
    </View>
  );
}

export function HeaderRow({ onBack, rightLabel, onRight }) {
  return (
    <View style={styles.headerRow}>
      {onBack ? (
        <Pressable
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          style={({ pressed }) => [styles.backBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.backGlyph}>‹</Text>
        </Pressable>
      ) : (
        <View style={{ width: 48, height: 48 }} />
      )}
      <View style={{ flex: 1 }} />
      {rightLabel ? (
        <Pressable
          onPress={onRight}
          accessibilityRole="button"
          accessibilityLabel={rightLabel}
          style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.ghostText}>{rightLabel}</Text>
        </Pressable>
      ) : (
        <View style={{ width: 48, height: 48 }} />
      )}
    </View>
  );
}

export function PrimaryButton({ label, onPress, disabled, loading }) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: !!loading }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.primaryBtn,
        isDisabled && styles.primaryBtnDisabled,
        !isDisabled && pressed && styles.primaryBtnPressed,
      ]}
    >
      {loading ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <ActivityIndicator size="small" color="#FFFFFF" />
          <Text style={styles.primaryText}>{label}</Text>
        </View>
      ) : (
        <Text style={[styles.primaryText, isDisabled && { color: C.text3 }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.secondaryBtn, pressed && { opacity: 0.7 }]}
    >
      <Text style={styles.secondaryText}>{label}</Text>
    </Pressable>
  );
}

export function GhostLinkButton({ label, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [styles.ghostBtn, pressed && { opacity: 0.6 }]}
    >
      <Text style={styles.ghostText}>{label}</Text>
    </Pressable>
  );
}

export function EmergencyFooter() {
  return (
    <View style={styles.emergencyRow} accessibilityLabel="Emergency? Call 112">
      <Text style={styles.emergencyText}>Emergency? </Text>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Call 112"
        onPress={() => Linking.openURL('tel:112').catch(() => {})}
        style={({ pressed }) => [pressed && { opacity: 0.6 }]}
      >
        <Text style={styles.emergencyLink}>Call 112</Text>
      </Pressable>
    </View>
  );
}

export function CrossMark({ size = 72 }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        backgroundColor: C.success,
        alignItems: 'center',
        justifyContent: 'center',
      }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text style={{ color: '#FFFFFF', fontSize: size * 0.62, lineHeight: size * 0.66, fontWeight: '800', fontFamily: FONT }}>+</Text>
    </View>
  );
}

export function Chip({ label, selected, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: !!selected }}
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        selected && styles.chipSelected,
        pressed && { opacity: 0.75 },
      ]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.canvas, alignItems: 'center' },
  inner: { flex: 1, width: '100%', maxWidth: 480, paddingHorizontal: 20, paddingTop: 8, paddingBottom: 16 },
  content: { flex: 1 },
  footer: { paddingTop: 12 },
  headerRow: { flexDirection: 'row', alignItems: 'center', height: 56 },
  backBtn: {
    width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center',
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.borderDecor,
  },
  backGlyph: { fontSize: 30, lineHeight: 32, color: C.ink, fontWeight: '600' },
  ghostBtn: { minHeight: 48, minWidth: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 12, borderRadius: 24 },
  ghostText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.blue },
  primaryBtn: {
    height: 52, borderRadius: 999, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center',
    paddingHorizontal: 24, width: '100%',
  },
  primaryBtnPressed: { backgroundColor: '#000000' },
  primaryBtnDisabled: { backgroundColor: '#E8E8E8' },
  primaryText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: '#FFFFFF' },
  secondaryBtn: {
    height: 52, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, width: '100%',
  },
  secondaryText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.ink },
  emergencyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  emergencyText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  emergencyLink: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.blue },
  chip: {
    minHeight: 48, borderRadius: 999, backgroundColor: C.paper, borderWidth: 1.5, borderColor: C.borderControl,
    paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center',
  },
  chipSelected: { backgroundColor: C.ink, borderColor: C.ink },
  chipText: { fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '600', color: C.text1 },
  chipTextSelected: { color: '#FFFFFF' },
});

export { FONT };
