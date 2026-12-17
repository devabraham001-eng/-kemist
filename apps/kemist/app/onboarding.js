import React, { useRef, useState } from 'react';
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, Chip, FONT, ScreenShell } from '../components/ui';

const SLIDES = [
  {
    key: 'delivery',
    step: 'Step 1 of 3',
    eyebrow: 'Delivery in Lagos & Abuja',
    photo: require('../assets/images/delivery.jpg'),
    photoLabel: 'A rider on a motorcycle out for delivery',
    before: 'Medicine delivered to ',
    accent: 'your door',
    title: 'Medicine delivered to your door',
    body: 'Order from real, licensed pharmacies in Lagos and Abuja, and get your medicine delivered to your door.',
  },
  {
    key: 'pharmacist',
    step: 'Step 2 of 3',
    eyebrow: 'Pharmacist checked',
    photo: require('../assets/images/healthcare.jpg'),
    photoLabel: 'A pharmacist in a white coat checking a prescription on a phone',
    before: 'Real pharmacists check every ',
    accent: 'prescription',
    title: 'Real pharmacists check every prescription',
    body: 'A licensed pharmacist reviews every prescription before your medicine is packed and sent to you.',
  },
  {
    key: 'payment',
    step: 'Step 3 of 3',
    eyebrow: 'Pay your way',
    photo: require('../assets/images/medicines.jpg'),
    photoLabel: 'Blister packs of medicine',
    before: 'Pay by transfer, card or ',
    accent: 'USSD',
    title: 'Pay by transfer, card or USSD',
    body: 'Pay the way that works for you — bank transfer, card or USSD. The full total, including delivery, is shown before you pay.',
  },
];

// Monochrome emergency footer — ink link, never colour-only.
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

// Inline error: icon + words, monochrome.
function ErrorNote({ text, style }) {
  return (
    <View style={[styles.noteRow, style]} accessibilityRole="alert">
      <View style={styles.noteDot}>
        <Text style={styles.noteMark}>!</Text>
      </View>
      <Text style={styles.errorText}>{text}</Text>
    </View>
  );
}

// S2 Onboarding — 3 cards, skippable. Area-eligibility check on card 1, before any role/account ask (skill.md §2).
export default function Onboarding() {
  const [index, setIndex] = useState(0);
  const [area, setArea] = useState(null); // 'Lagos' | 'Abuja' | 'Other'
  const [areaError, setAreaError] = useState('');
  const [notified, setNotified] = useState(false);
  const scrollRef = useRef(null);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;
  const otherSelected = area === 'Other';

  function goTo(i) {
    setIndex(i);
    if (scrollRef.current && scrollRef.current.scrollTo) {
      scrollRef.current.scrollTo({ y: 0, animated: false });
    }
  }

  function goNext() {
    if (index === 0) {
      if (!area) {
        setAreaError('Choose Lagos, Abuja or “Other” to check coverage.');
        return;
      }
      if (area === 'Other') {
        // Waitlist path: the "I understand — continue" action moves on.
        goTo(1);
        return;
      }
    }
    if (isLast) {
      router.replace('/role');
    } else {
      goTo(index + 1);
    }
  }

  function pickArea(v) {
    setArea(v);
    setAreaError('');
    setNotified(false);
  }

  const nextLabel = isLast ? 'Get started' : index === 0 && otherSelected ? 'I understand — continue' : 'Continue';

  return (
    <ScreenShell
      footer={
        <View>
          <View style={styles.navRow}>
            <View style={styles.dots} accessibilityLabel={`Page ${index + 1} of 3`}>
              {SLIDES.map((s, i) => (
                <Pressable
                  key={s.key}
                  onPress={() => goTo(i)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: i === index }}
                  accessibilityLabel={`Go to page ${i + 1}: ${s.title}`}
                  style={styles.dotHit}
                >
                  <View style={[styles.dot, i === index && styles.dotActive]} />
                </Pressable>
              ))}
            </View>
            <View style={styles.navButtons}>
              {index > 0 ? (
                <Pressable
                  onPress={() => goTo(index - 1)}
                  accessibilityRole="button"
                  accessibilityLabel="Previous slide"
                  style={({ pressed }) => [styles.backCircle, pressed && { opacity: 0.6 }]}
                >
                  <Text style={styles.backGlyph}>‹</Text>
                </Pressable>
              ) : null}
              <Pressable
                onPress={goNext}
                accessibilityRole="button"
                accessibilityLabel={nextLabel}
                accessibilityHint={
                  index === 0 && !area
                    ? 'Choose Lagos, Abuja or Other area first'
                    : isLast
                      ? 'Go to role selection'
                      : 'Go to the next slide'
                }
                style={({ pressed }) => [styles.nextCircle, pressed && styles.nextCirclePressed]}
              >
                <Text style={styles.nextGlyph}>→</Text>
              </Pressable>
            </View>
          </View>
          <Text style={styles.navHint}>Use the arrow to continue — swiping is optional.</Text>
          <EmergencyFooter />
        </View>
      }
    >
      <View style={styles.topBar}>
        <View style={styles.brandRow} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={styles.brandMark}>
            <Text style={styles.brandPlus}>+</Text>
          </View>
          <Text style={styles.brandName}>Kemist</Text>
        </View>
        <Pressable
          onPress={() => router.replace('/role')}
          accessibilityRole="button"
          accessibilityLabel="Skip onboarding and choose a role"
          style={({ pressed }) => [styles.skipBtn, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.skipText}>Skip</Text>
        </Pressable>
      </View>

      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 8 }}
      >
        <View style={styles.photoFrame}>
          <Image
            source={slide.photo}
            style={styles.photo}
            resizeMode="cover"
            accessibilityRole="image"
            accessibilityLabel={slide.photoLabel}
          />
          <View style={styles.stepPill}>
            <Text style={styles.stepPillText}>{slide.step}</Text>
          </View>
        </View>

        <View style={styles.sheet}>
          <Text style={styles.eyebrow}>{slide.eyebrow}</Text>
          <Text style={styles.headline} accessibilityRole="header">
            {slide.before}
            <Text style={styles.accent}>{slide.accent}</Text>
          </Text>
          <Text style={styles.body}>{slide.body}</Text>

          {index === 0 ? (
            <View style={styles.areaBox}>
              <Text style={styles.areaTitle}>Where will you get medicine delivered?</Text>
              <Text style={styles.areaCaption}>
                Check your area — we currently deliver in Lagos and Abuja.
              </Text>
              <View style={styles.chipRow}>
                <Chip label="Lagos" selected={area === 'Lagos'} onPress={() => pickArea('Lagos')} />
                <Chip label="Abuja" selected={area === 'Abuja'} onPress={() => pickArea('Abuja')} />
                <Chip label="Other area" selected={area === 'Other'} onPress={() => pickArea('Other')} />
              </View>

              {areaError ? <ErrorNote text={areaError} /> : null}

              {otherSelected ? (
                <View style={styles.waitlistBox}>
                  <View style={styles.waitlistIcon}>
                    <Text style={styles.waitlistIconText}>i</Text>
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.waitlistTitle}>We’re not in your area yet</Text>
                    <Text style={styles.waitlistBody}>
                      Kemist opens in more cities soon. Join the waitlist and we’ll message you — no account needed yet.
                    </Text>
                    {notified ? (
                      <View style={styles.okRow} accessibilityRole="status">
                        <View style={styles.checkDot}>
                          <Text style={styles.checkMark}>✓</Text>
                        </View>
                        <Text style={styles.okText}>
                          You’re on the waitlist (demo). We’ll notify you when we launch near you.
                        </Text>
                      </View>
                    ) : (
                      <Pressable
                        onPress={() => setNotified(true)}
                        accessibilityRole="button"
                        accessibilityLabel="Notify me when you launch near me"
                        style={({ pressed }) => [styles.waitlistBtn, pressed && { backgroundColor: C.canvas }]}
                      >
                        <Text style={styles.waitlistBtnText}>Notify me when you launch near me</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
              ) : area && area !== 'Other' ? (
                <View style={styles.okRow} accessibilityRole="status">
                  <View style={styles.checkDot}>
                    <Text style={styles.checkMark}>✓</Text>
                  </View>
                  <Text style={styles.okText}>Good news — we deliver in {area}.</Text>
                </View>
              ) : null}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    height: 56, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  brandMark: {
    width: 32, height: 32, borderRadius: 10, backgroundColor: C.ink,
    alignItems: 'center', justifyContent: 'center',
  },
  brandPlus: { fontFamily: FONT, color: '#FFFFFF', fontSize: 22, lineHeight: 24, fontWeight: '800', marginTop: -1 },
  brandName: { fontFamily: FONT, fontSize: 18, lineHeight: 24, fontWeight: '700', letterSpacing: -0.2, color: C.ink },
  skipBtn: { minHeight: 48, minWidth: 48, paddingHorizontal: 8, alignItems: 'center', justifyContent: 'center' },
  skipText: {
    fontFamily: FONT, fontSize: 16, lineHeight: 24, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },

  photoFrame: {
    height: 272, backgroundColor: '#E8E8E8', overflow: 'hidden',
    borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  photo: { width: '100%', height: '100%' },
  stepPill: {
    position: 'absolute', top: 14, left: 14, backgroundColor: C.paper, borderRadius: 999,
    paddingHorizontal: 12, minHeight: 32, justifyContent: 'center',
  },
  stepPillText: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink,
    fontVariant: ['tabular-nums'], letterSpacing: 0.2,
  },

  sheet: {
    backgroundColor: C.paper, marginTop: -28, paddingHorizontal: 20, paddingTop: 22, paddingBottom: 22,
    borderTopLeftRadius: 28, borderTopRightRadius: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
    borderWidth: 1, borderColor: '#E8E8E8',
    shadowColor: '#141414', shadowOpacity: 0.06, shadowRadius: 14, shadowOffset: { width: 0, height: 4 }, elevation: 2,
  },
  eyebrow: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 0.8,
    color: C.text2, textTransform: 'uppercase',
  },
  headline: {
    fontFamily: FONT, fontSize: 28, lineHeight: 34, fontWeight: '700', letterSpacing: -0.6,
    color: C.ink, marginTop: 8,
  },
  accent: { textDecorationLine: 'underline', fontWeight: '800' },
  body: { fontFamily: FONT, fontSize: 17, lineHeight: 26, color: C.text2, marginTop: 10 },

  areaBox: {
    marginTop: 18, backgroundColor: C.canvas, borderRadius: 20, padding: 16,
    borderWidth: 1, borderColor: '#E8E8E8',
  },
  areaTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.ink },
  areaCaption: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },

  noteRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 10 },
  noteDot: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  noteMark: { fontFamily: FONT, color: '#FFFFFF', fontSize: 13, lineHeight: 16, fontWeight: '800' },
  errorText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, flex: 1 },

  checkDot: {
    width: 18, height: 18, borderRadius: 9, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  checkMark: { fontFamily: FONT, color: '#FFFFFF', fontSize: 12, lineHeight: 16, fontWeight: '800' },
  okRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 12 },
  okText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '600', color: C.ink, flex: 1 },

  waitlistBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10, marginTop: 12,
    backgroundColor: '#EDEDED', borderRadius: 16, padding: 14,
  },
  waitlistIcon: {
    width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center', marginTop: 1,
  },
  waitlistIconText: { fontFamily: FONT, color: '#FFFFFF', fontSize: 14, lineHeight: 18, fontWeight: '800' },
  waitlistTitle: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: '700', color: C.ink },
  waitlistBody: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: '#4A4A4A', marginTop: 2 },
  waitlistBtn: {
    alignSelf: 'flex-start', marginTop: 10, minHeight: 48, borderRadius: 999, borderWidth: 1.5,
    borderColor: C.ink, backgroundColor: C.paper, paddingHorizontal: 16, paddingVertical: 10,
    alignItems: 'center', justifyContent: 'center',
  },
  waitlistBtnText: { fontFamily: FONT, fontSize: 15, lineHeight: 20, fontWeight: '600', color: C.ink, textAlign: 'center' },

  navRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 56 },
  dots: { flexDirection: 'row', alignItems: 'center', marginLeft: -12 },
  dotHit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#CFCFCF' },
  dotActive: { backgroundColor: C.ink, width: 26, borderRadius: 4 },
  navButtons: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  backCircle: {
    width: 52, height: 52, borderRadius: 26, backgroundColor: C.paper, borderWidth: 1.5,
    borderColor: C.ink, alignItems: 'center', justifyContent: 'center',
  },
  backGlyph: { fontFamily: FONT, fontSize: 28, lineHeight: 30, fontWeight: '700', color: C.ink, marginTop: -3 },
  nextCircle: {
    width: 56, height: 56, borderRadius: 28, backgroundColor: C.ink, alignItems: 'center',
    justifyContent: 'center',
  },
  nextCirclePressed: { backgroundColor: '#000000', opacity: 0.9 },
  nextGlyph: { fontFamily: FONT, fontSize: 24, lineHeight: 28, fontWeight: '700', color: '#FFFFFF' },
  navHint: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2, textAlign: 'center', marginBottom: 2 },

  emRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 48 },
  emText: { fontFamily: FONT, fontSize: 14, lineHeight: 20, color: C.text2 },
  emLinkHit: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 4 },
  emLink: {
    fontFamily: FONT, fontSize: 14, lineHeight: 20, fontWeight: '700', color: C.ink,
    textDecorationLine: 'underline',
  },
});
