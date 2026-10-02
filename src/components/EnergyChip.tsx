/**
 * The energy chip: the learner's balance, always in view on the path, the lesson start,
 * and the question header (`DQ-STATE-195`). Replaces `EnergyMeter` (Polish Pass 01).
 *
 * Authority: `DQ-DEC-015`; `DQ-DEC-018` (D4 low ≤ 5, D7 explainer); `09_DESIGN_SYSTEM.md`
 * v0.7 sections 2.1.1 (energy roles), 5.1 (`motion.energy.*`), 5.2 (signatures);
 * `POLISH_PASS_01_PROPOSAL.md` section 4.2.
 *
 * WHAT IT SHOWS. A pill with the energy icon and the number in bold, in three tones:
 * normal (energy amber), low (≤ 5: orange, plus the words "Poca energía"), and empty
 * (0: the neutral palette — a calm state, never styled as an error). Meaning is in the
 * words and the number, not the colour (`DQ-STATE-191`).
 *
 * WHAT IT NEVER DOES. It never computes a balance. Every number it shows is one the
 * server returned; when a new one arrives it animates from the previous server value to
 * the new one — the number counts, a "−n" (or "+n") rises into the chip, and the chip
 * pulses — and the screen-reader label is the new server value throughout. Under Reduce
 * Motion the new number is simply shown.
 *
 * SIGNATURES. A change in the server's balance plays its signatures (`energyEvents`):
 * spent (only when the balance actually went down — a repeat that spent nothing plays
 * nothing), low on crossing into ≤ 5 (also announced once), empty, refilled. The path
 * stays mounted under the lesson, so two chips can see the same change; signatures
 * are keyed by the change and play once.
 *
 * Tapping it opens the "How Energy works" sheet (D7).
 */

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

import { EnergyInfoSheet } from './EnergyInfoSheet';
import { Icon } from './Icon';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { announce } from '@/lib/a11y';
import { energyEvents, playSignature } from '@/lib/feedbackSignatures';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { LOW_ENERGY_THRESHOLD, MIN_TOUCH_TARGET, motion, radius, space } from '@/theme/tokens';

type EnergyChipProps = {
  balance: number;
  max: number;
  /** The server's time with this balance; part of the key that plays a change once. */
  serverNow: string;
  /** Minutes to the next unit, for the explainer, when one is due. */
  minutesToNext: number | null;
  testID?: string;
};

export function EnergyChip({ balance, max, serverNow, minutesToNext, testID }: EnergyChipProps): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const [infoOpen, setInfoOpen] = useState(false);

  const low = balance > 0 && balance <= LOW_ENERGY_THRESHOLD;
  const empty = balance === 0;
  const tone = empty
    ? { surface: colors.energyEmptySurface, ink: colors.energyEmpty }
    : low
      ? { surface: colors.energyLowSurface, ink: colors.energyLow }
      : { surface: colors.energySurface, ink: colors.energyAccent };

  // The number on screen: the server's value, or — for `motion.energyDelta` after a
  // change — a count from the previous server value to it.
  const [shown, setShown] = useState(balance);
  const [delta, setDelta] = useState<number | null>(null);
  const previous = useRef<number | null>(null);
  const count = useRef(new Animated.Value(balance)).current;
  const pulse = useRef(new Animated.Value(1)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const before = previous.current;
    previous.current = balance;
    if (before === null || before === balance) {
      setShown(balance);
      return;
    }

    // Signatures and the low announcement, once per change across every mounted chip.
    const key = `${before}->${balance}@${serverNow}`;
    for (const event of energyEvents(before, balance)) {
      const played = playSignature(event, key);
      if (played && event === 'energyLow') announce(fillCopy(t('energy.lowAnnounce'), { n: balance }));
    }

    if (reduceMotion) {
      setShown(balance);
      setDelta(null);
      return;
    }
    setDelta(balance - before);
    count.setValue(before);
    float.setValue(0);
    const listener = count.addListener(({ value }) => setShown(Math.round(value)));
    const animation = Animated.parallel([
      Animated.timing(count, { toValue: balance, duration: motion.energyDelta, useNativeDriver: false }),
      Animated.timing(float, { toValue: 1, duration: motion.energyDelta, useNativeDriver: true }),
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: motion.energyPulse / 2, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: motion.energyPulse / 2, useNativeDriver: true }),
      ]),
    ]);
    animation.start(() => {
      setShown(balance);
      setDelta(null);
    });
    return () => {
      animation.stop();
      count.removeListener(listener);
      setShown(balance);
    };
  }, [balance, count, float, pulse, reduceMotion, serverNow, t]);

  const label = fillCopy(t('energy.a11y'), { n: balance, max });

  return (
    <>
      <Pressable
        testID={testID}
        onPress={() => setInfoOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={low ? `${label}. ${t('energy.lowLabel')}` : label}
        accessibilityHint={t('energyInfo.chipHint')}
        accessibilityValue={{ min: 0, max, now: balance }}
        hitSlop={4}
        style={styles.target}
      >
        <Animated.View
          style={[
            styles.pill,
            { backgroundColor: tone.surface, borderColor: tone.ink, transform: [{ scale: pulse }] },
          ]}
        >
          <Icon name="bolt" size={20} color={tone.ink} />
          <AppText
            variant="h3"
            style={{ color: empty ? tone.ink : colors.textPrimary }}
            accessibilityElementsHidden
            importantForAccessibility="no"
            testID={testID === undefined ? undefined : `${testID}-value`}
          >
            {String(shown)}
          </AppText>
          {low ? (
            <AppText variant="label" style={{ color: tone.ink }} accessibilityElementsHidden importantForAccessibility="no">
              {t('energy.lowLabel')}
            </AppText>
          ) : null}
        </Animated.View>
        {delta !== null ? (
          <Animated.View
            pointerEvents="none"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={[
              styles.delta,
              {
                opacity: float.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [36, 0] }) }],
              },
            ]}
          >
            <AppText variant="bodyStrong" style={{ color: delta < 0 ? colors.energyLow : colors.successText }}>
              {delta < 0 ? `−${String(-delta)}` : `+${String(delta)}`}
            </AppText>
          </Animated.View>
        ) : null}
      </Pressable>
      <EnergyInfoSheet
        visible={infoOpen}
        balance={balance}
        max={max}
        minutesToNext={minutesToNext}
        onClose={() => setInfoOpen(false)}
        testID={testID === undefined ? undefined : `${testID}-info`}
      />
    </>
  );
}

const styles = StyleSheet.create({
  target: { minHeight: MIN_TOUCH_TARGET, minWidth: MIN_TOUCH_TARGET, justifyContent: 'center', alignItems: 'flex-end' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: space.xs,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
    borderRadius: radius.pill,
    borderWidth: 2,
  },
  delta: { position: 'absolute', right: space.sm, bottom: -space.lg },
});
