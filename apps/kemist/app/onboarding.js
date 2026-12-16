import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { router } from 'expo-router';
import { C, Chip, EmergencyFooter, GhostLinkButton, HeaderRow, PrimaryButton, ScreenShell, SecondaryButton, type } from '../components/ui';

const SLIDES = [
  {
    icon: '💊',
    title: 'Medicine delivered to your door',
    body: 'Order from real, licensed pharmacies in Lagos and Abuja, and get your medicine delivered to your door.',
  },
  {
    icon: '🛡️',
    title: 'Real pharmacists check every prescription',
    body: 'A licensed pharmacist reviews every prescription before your medicine is packed and sent to you.',
  },
  {
    icon: '💳',
    title: 'Pay by transfer, card or USSD',
    body: 'Pay the way that works for you — bank transfer, card or USSD. The full total, including delivery, is shown before you pay.',
  },
];

// S2 Onboarding — 3 cards, skippable. Area-eligibility check on card 1, before any role/account ask (skill.md §2).
export default function Onboarding() {
  const [index, setIndex] = useState(0);
  const [area, setArea] = useState(null); // 'Lagos' | 'Abuja' | 'Other'
  const [areaError, setAreaError] = useState('');
  const [notified, setNotified] = useState(false);
  const slide = SLIDES[index];
  const isLast = index === SLIDES.length - 1;

  function goNext() {
    if (index === 0) {
      if (!area) {
        setAreaError('Choose Lagos, Abuja or “Other” to check coverage.');
        return;
      }
      if (area === 'Other') return; // waitlist path below; Continue blocked
    }
    if (isLast) {
      router.replace('/role');
    } else {
      setIndex(index + 1);
    }
  }

  function pickArea(v) {
    setArea(v);
    setAreaError('');
    setNotified(false);
  }

  const otherSelected = area === 'Other';

  return (
    <ScreenShell
      footer={
        <View>
          {index === 0 && otherSelected ? (
            <View style={{ gap: 12 }}>
              <GhostLinkButton label="Notify me when you launch near me" onPress={() => setNotified(true)} />
              <PrimaryButton label="I understand — continue" onPress={() => setIndex(1)} />
            </View>
          ) : (
            <PrimaryButton label={isLast ? 'Get started' : 'Continue'} onPress={goNext} />
          )}
          <EmergencyFooter />
        </View>
      }
    >
      <HeaderRow rightLabel="Skip" onRight={() => router.replace('/role')} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={styles.card} accessibilityLabel={`${slide.title}. ${slide.body}`}>
          <View style={styles.iconTile}>
            <Text style={{ fontSize: 44, lineHeight: 52 }}>{slide.icon}</Text>
          </View>
          <Text style={[type.title1, { marginTop: 24 }]} accessibilityRole="header">
            {slide.title}
          </Text>
          <Text style={[type.bodyL, { marginTop: 12, color: C.text1 }]}>{slide.body}</Text>

          {index === 0 ? (
            <View style={styles.areaBox}>
              <Text style={type.bodyStrong}>Where will you get medicine delivered?</Text>
              <Text style={[type.caption, { marginTop: 4 }]}>Check your area — we currently deliver in Lagos and Abuja.</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
                <Chip label="Lagos" selected={area === 'Lagos'} onPress={() => pickArea('Lagos')} />
                <Chip label="Abuja" selected={area === 'Abuja'} onPress={() => pickArea('Abuja')} />
                <Chip label="Other area" selected={area === 'Other'} onPress={() => pickArea('Other')} />
              </View>
              {areaError ? (
                <Text style={[type.captionDanger, { marginTop: 10 }]} accessibilityRole="alert">⚠ {areaError}</Text>
              ) : null}
              {otherSelected ? (
                <View style={styles.waitlistBox} accessibilityRole="alert">
                  <Text style={{ fontSize: 16 }}>⏳ </Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[type.bodyStrong, { color: C.amber }]}>We’re not in your area yet</Text>
                    <Text style={[type.caption, { color: C.amber, marginTop: 2 }]}>
                      Kemist opens in more cities soon. Join the waitlist and we’ll message you — no account needed yet.
                    </Text>
                    {notified ? (
                      <Text style={[type.caption, { color: C.success, marginTop: 8, fontWeight: '600' }]}>
                        ✓ You’re on the waitlist (demo). We’ll notify you when we launch near you.
                      </Text>
                    ) : null}
                  </View>
                </View>
              ) : area && area !== 'Other' ? (
                <Text style={[type.caption, { color: C.success, marginTop: 10, fontWeight: '600' }]}>
                  ✓ Good news — we deliver in {area}.
                </Text>
              ) : null}
            </View>
          ) : null}

          <View style={styles.dots} accessibilityLabel={`Page ${index + 1} of 3`}>
            {SLIDES.map((s, i) => (
              <Pressable
                key={s.title}
                onPress={() => setIndex(i)}
                accessibilityRole="button"
                accessibilityLabel={`Go to page ${i + 1}: ${s.title}`}
                style={styles.dotHit}
              >
                <View style={[styles.dot, i === index && styles.dotActive]} />
              </Pressable>
            ))}
          </View>
          <Text style={[type.caption, { textAlign: 'center', marginTop: 4 }]}>
            Use Continue below — swiping is optional.
          </Text>
        </View>
      </ScrollView>
    </ScreenShell>
  );
}

const styles = {
  card: {
    backgroundColor: C.paper, borderRadius: 24, borderWidth: 1, borderColor: C.borderDecor,
    padding: 20, marginTop: 8,
    shadowColor: '#141414', shadowOpacity: 0.08, shadowRadius: 12, shadowOffset: { width: 0, height: 2 }, elevation: 2,
  },
  iconTile: {
    width: 96, height: 96, borderRadius: 24, backgroundColor: C.blueTint,
    alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 8,
  },
  areaBox: { marginTop: 24, backgroundColor: C.canvas, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: C.borderDecor },
  waitlistBox: {
    flexDirection: 'row', gap: 8, marginTop: 14, backgroundColor: C.amberTint, borderRadius: 12, padding: 12,
  },
  dots: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginTop: 24, gap: 4 },
  dotHit: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.borderDecor },
  dotActive: { backgroundColor: C.ink, width: 28 },
};
