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
 * progress is saved, the resting feedback mark, and one calm action. The title and body
 * are announced once; the minutes are not re-announced as they change.
 *
 * REFILLED. A positive moment: the success surface, the energy icon, "¡Tu energía
 * volvió!…", and — where the learner was stopped — "Seguir". The chip's "+1" happens at
 * the same time. Announced once with the existing `energy.refilled` line.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Button } from './Button';
import { FeedbackMark } from './FeedbackMark';
import { Icon } from './Icon';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { announce } from '@/lib/a11y';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { motion, radius, space } from '@/theme/tokens';

const RING = 88;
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
  const body = t('energy.emptyBody');

  useEffect(() => {
    announce(`${title}. ${body}`);
  }, [title, body]);

  const radiusRing = (RING - STROKE) / 2;
  const circumference = 2 * Math.PI * radiusRing;
  const elapsed = intervalElapsed ?? 0;

  return (
    <View
      testID={testID}
      style={[
        styles.card,
        variant === 'compact' ? styles.compact : null,
        { backgroundColor: colors.energySurface, borderColor: colors.energyAccent },
      ]}
    >
      <View style={styles.ringRow}>
        <View style={styles.ring} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <Svg width={RING} height={RING} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Circle cx={RING / 2} cy={RING / 2} r={radiusRing} stroke={colors.surfaceSubtle} strokeWidth={STROKE} fill="none" />
            <Circle
              cx={RING / 2}
              cy={RING / 2}
              r={radiusRing}
              stroke={colors.energyAccent}
              strokeWidth={STROKE}
              strokeLinecap="round"
              fill="none"
              strokeDasharray={`${circumference} ${circumference}`}
              strokeDashoffset={circumference * (1 - elapsed)}
              transform={`rotate(-90 ${RING / 2} ${RING / 2})`}
            />
          </Svg>
          <View style={styles.ringCentre} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Icon name="bolt" size={28} color={colors.energyAccent} />
          </View>
        </View>
        {variant === 'full' ? <FeedbackMark state="resting" size={56} /> : null}
      </View>
      {minutesToNext !== null ? (
        // The visible caption carries the full-word label for screen readers, so the time is
        // read once, in words ("minutos" / "minutes") rather than the abbreviation.
        <AppText
          variant="bodyStrong"
          style={[styles.next, { color: colors.energyText }]}
          accessibilityLabel={fillCopy(t('energy.nextA11y'), { minutes: minutesToNext })}
          testID={testID === undefined ? undefined : `${testID}-next`}
        >
          {fillCopy(t('energy.next'), { minutes: minutesToNext })}
        </AppText>
      ) : null}
      <AppText variant="h2" accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      <AppText variant="body">{body}</AppText>
      {action !== undefined ? (
        <View style={styles.action}>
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

  useEffect(() => {
    announce(t('energy.refilled'));
  }, [t]);

  useEffect(() => {
    if (reduceMotion) {
      enter.setValue(1);
      return;
    }
    const animation = Animated.spring(enter, { toValue: 1, damping: 14, stiffness: 180, mass: 1, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [enter, reduceMotion]);

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.banner,
        {
          backgroundColor: colors.successSurface,
          borderColor: colors.feedbackSuccess,
          opacity: enter,
          transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }],
        },
      ]}
    >
      <View style={styles.bannerRow}>
        <View style={[styles.bannerIcon, { backgroundColor: colors.energySurface }]}>
          <Icon name="bolt" size={22} color={colors.energyAccent} />
        </View>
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
export const ENERGY_STATE_MOTION = motion.energyRefill;

const styles = StyleSheet.create({
  card: { borderWidth: 2, borderRadius: radius.lg, padding: space.xl, marginBottom: space.lg },
  compact: { padding: space.lg },
  ringRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: space.md },
  ring: { width: RING, height: RING },
  ringCentre: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  next: { marginBottom: space.sm },
  title: { marginBottom: space.xs },
  action: { marginTop: space.lg },
  banner: { borderWidth: 2, borderRadius: radius.lg, padding: space.lg, marginBottom: space.lg },
  bannerRow: { flexDirection: 'row', alignItems: 'center', columnGap: space.md },
  bannerIcon: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  bannerText: { flex: 1 },
});
