/**
 * The review-start card (`DQ-STATE-198`): shown once when the lesson moves from the first
 * pass to questions the learner missed, so a returning question reads as intended, not
 * as a repeat or a navigation glitch.
 *
 * Authority: `DQ-DEC-015`; `DQ-DEC-018` (D1, D8); `COPY_DECK.md` v1.1 (`review.*`);
 * `09_DESIGN_SYSTEM.md` v0.7 (`color.review.*`, `motion.review.enter`);
 * `POLISH_PASS_01_PROPOSAL.md` section 4.4.
 *
 * Derived only from the server's `next` item (its round), never from any queue the
 * client keeps, and it uses no internal queue terms. The review accent is blue so it
 * cannot be mistaken for an energy or an error state. It slides in over
 * `motion.reviewEnter` (none under Reduce Motion); its action works from the first
 * frame. Title and body are announced once; focus moves to the title.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { FeedbackMark } from './FeedbackMark';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { announce, moveAccessibilityFocus } from '@/lib/a11y';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { motion, radius, space } from '@/theme/tokens';

export function ReviewCard({ onStart, testID }: { onStart: () => void; testID?: string }): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const enter = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const titleRef = useRef<View | null>(null);

  useEffect(() => {
    announce(`${t('review.title')}. ${t('review.body')}`);
    moveAccessibilityFocus(titleRef.current);
  }, [t]);

  useEffect(() => {
    if (reduceMotion) {
      enter.setValue(1);
      return;
    }
    const animation = Animated.timing(enter, { toValue: 1, duration: motion.reviewEnter, useNativeDriver: true });
    animation.start();
    return () => animation.stop();
  }, [enter, reduceMotion]);

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.card,
        {
          backgroundColor: colors.reviewSurface,
          borderColor: colors.reviewAccent,
          opacity: enter,
          transform: [{ translateX: enter.interpolate({ inputRange: [0, 1], outputRange: [motion.sheetOffset, 0] }) }],
        },
      ]}
    >
      <FeedbackMark state="review" size={64} />
      <View ref={titleRef} accessible accessibilityRole="header" style={styles.title}>
        <AppText variant="h1" style={{ color: colors.reviewAccent }}>
          {t('review.title')}
        </AppText>
      </View>
      <AppText variant="body" style={styles.body}>
        {t('review.body')}
      </AppText>
      <Button label={t('review.start')} onPress={onStart} testID={testID === undefined ? undefined : `${testID}-start`} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 2, borderRadius: radius.lg, padding: space.xl, rowGap: space.md, marginTop: space.lg },
  title: {},
  body: { marginBottom: space.sm },
});
