/**
 * Zero energy as a designed product state (`DQ-STATE-196`), and energy coming back
 * (`DQ-STATE-197`). Replaces `EnergyNotice` (Polish Pass 01).
 *
 * Authority: `DQ-DEC-015`; `DQ-DEC-018`; Charter v0.4 energy principle (never shames,
 * never urges, never withdraws earned progress); `09_DESIGN_SYSTEM.md` v0.7 sections
 * 2.1.1, 5 (the one countdown exception), 5.1; `COPY_DECK.md` v1.1.
 *
 * EMPTY. Not an error and not a disabled screen: the energy surface, a ring showing how
 * much of the current 30-minute interval has passed (from the server's clock, through
 * `useEnergy`), the minutes to the next unit (the existing `energy.next` wording, the
 * only countdown in the product), "Tu energía se está recargando", the reassurance that
 * progress is saved, and one calm action. The title and body are announced once; the
 * minutes are not re-announced as they change.
 *
 * Polish Pass 02 (`DQ-DEC-020`): the full form is a centred moment on a tinted surface
 * with no border, the ring as its one focal point (the resting mark beside it is gone);
 * the compact form on the path is the same tint, also without a border.
 *
 * Polish Pass 03 (`DQ-DEC-021` D1, copy checkpoint C1): only the situation and the next
 * step. "Sin energía por ahora", then "Podrás seguir en [minutes] min" (spoken in full
 * words), then the action. How energy refills, and that progress is saved, live in the
 * energy explainer the chip opens. Announced once: the title and the time.
 *
 * REFILLED. A positive moment: the success surface, the energy icon, "¡Ya tienes
 * energía!", and — where the learner was stopped — "Seguir". Announced once, in the same
 * words as on screen (the earlier announcement told the learner to continue a lesson
 * even on a path where it was finished).
 *
 * Polish Pass 03 (`motion.bannerEnter`): the banner rises a little as it fades in, then
 * its bolt pops once, so the refill reads as a change of state. Under Reduce Motion it is
 * simply there.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Button } from './Button';
import { Icon } from './Icon';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { announce } from '@/lib/a11y';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { motion, radius, space } from '@/theme/tokens';

const RING = 88;
/** The ring of the full, centred form: the focal point of the state. */
const RING_FULL = 132;
const STROKE = 8;

type EnergyEmptyStateProps = {
  minutesToNext: number | null;
  /** 0–1 of the current interval already waited; null when unknown. */
  intervalElapsed: number | null;
  /** `compact` on the path: no mark, no action. */
  variant?: 'full' | 'compact';
  action?: { label: string; onPress: () => void; testID?: string };
  testID?: string;
};

export function EnergyEmptyState({
  minutesToNext,
  intervalElapsed,
  variant = 'full',
  action,
  testID,
}: EnergyEmptyStateProps): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const title = t('energy.emptyTitle');
  // Announced once with the minutes known when the state appeared; not as they change.
  const spokenNext = minutesToNext === null ? null : fillCopy(t('energy.emptyNextA11y'), { minutes: minutesToNext });
  const announced = useRef(false);

  useEffect(() => {
    if (announced.current) return;
    announced.current = true;
    announce(spokenNext === null ? title : `${title}. ${spokenNext}.`);
  }, [title, spokenNext]);

  const full = variant === 'full';
  const size = full ? RING_FULL : RING;
  const radiusRing = (size - STROKE) / 2;
  const circumference = 2 * Math.PI * radiusRing;
  const elapsed = intervalElapsed ?? 0;

  return (
    <View
      testID={testID}
      style={[full ? styles.moment : styles.compact, { backgroundColor: colors.energySurface }]}
    >
      <View style={full ? styles.ringCentred : styles.ringRow}>
        <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={size} height={size} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Circle cx={size / 2} cy={size / 2} r={radiusRing} stroke={colors.surfaceSubtle} strokeWidth={STROKE} fill="none" />
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radiusRing}
              stroke={colors.energyAccent}
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - elapsed)}
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          </Svg>
          <View style={styles.ringCentre} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Icon name="bolt" size={full ? 40 : 28} color={colors.energyAccent} />
          </View>
        </View>
      </View>
      <AppText variant="h2" accessibilityRole="header" style={[styles.title, full ? styles.centred : null]}>
        {title}
      </AppText>
      {minutesToNext !== null ? (
        // The visible line carries the full-word label for screen readers, so the time is
        // read in words ("minutos" / "minutes") rather than the abbreviation.
        <AppText
          variant="bodyStrong"
          style={[full ? styles.centred : null, { color: colors.energyText }]}
          accessibilityLabel={fillCopy(t('energy.emptyNextA11y'), { minutes: minutesToNext })}
          testID={testID === undefined ? undefined : `${testID}-next`}
        >
          {fillCopy(t('energy.emptyNext'), { minutes: minutesToNext })}
        </AppText>
      ) : null}
      {action !== undefined ? (
        <View style={[styles.action, styles.fullWidth]}>
          <Button label={action.label} onPress={action.onPress} variant="secondary" testID={action.testID} />
        </View>
      ) : null}
    </View>
  );
}

type EnergyRefillBannerProps = {
  action?: { label: string; onPress: () => void; testID?: string };
  testID?: string;
};

export function EnergyRefillBanner({ action, testID }: EnergyRefillBannerProps): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const enter = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const bolt = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    announce(t('energy.refilledMessage'));
  }, [t]);

  useEffect(() => {
    if (reduceMotion) {
      enter.setValue(1);
      bolt.setValue(1);
      return;
    }
    enter.setValue(0);
    bolt.setValue(0.6);
    const animation = Animated.sequence([
      Animated.timing(enter, { toValue: 1, duration: motion.bannerEnter, useNativeDriver: true }),
      Animated.spring(bolt, { toValue: 1, damping: 8, stiffness: 240, mass: 0.7, useNativeDriver: true }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [bolt, enter, reduceMotion]);

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.banner,
        {
          backgroundColor: colors.successSurface,
          opacity: enter,
          transform: [{ translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [motion.sheetOffset / 2, 0] }) }],
        },
      ]}
    >
      <View style={styles.bannerRow}>
        <Animated.View style={[styles.bannerIcon, { backgroundColor: colors.energySurface, transform: [{ scale: bolt }] }]}>
          <Icon name="bolt" size={22} color={colors.energyAccent} />
        </Animated.View>
        <AppText variant="bodyStrong" style={[styles.bannerText, { color: colors.successText }]}>
          {t('energy.refilledMessage')}
        </AppText>
      </View>
      {action !== undefined ? (
        <View style={styles.action}>
          <Button label={action.label} onPress={action.onPress} testID={action.testID} />
        </View>
      ) : null}
    </Animated.View>
  );
}

/** For tests and documentation: the motion budget this file uses. */
export const ENERGY_STATE_MOTION = motion.bannerEnter;

const styles = StyleSheet.create({
  moment: { alignItems: 'center', borderRadius: radius.lg, paddingVertical: space.xxl, paddingHorizontal: space.xl, marginBottom: space.lg },
  compact: { borderRadius: radius.lg, padding: space.lg, marginBottom: space.lg },
  ringRow: { flexDirection: 'row', alignItems: 'center', marginBottom: space.md },
  ringCentred: { alignItems: 'center', marginBottom: space.lg },
  centred: { textAlign: 'center' },
  fullWidth: { alignSelf: 'stretch' },
  ringCentre: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  title: { marginBottom: space.xs },
  action: { marginTop: space.lg },
  banner: { borderRadius: radius.lg, padding: space.lg, marginBottom: space.lg },
  bannerRow: { flexDirection: 'row', alignItems: 'center', columnGap: space.md },
  bannerIcon: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  bannerText: { flex: 1 },
});
