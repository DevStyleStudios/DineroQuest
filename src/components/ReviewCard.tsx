/**
 * The review introduction (`DQ-STATE-198`): shown once when the lesson moves from the
 * first pass to questions the learner missed, so a returning question reads as intended,
 * not as a repeat or a navigation glitch.
 *
 * Authority: `DQ-DEC-015`; `DQ-DEC-018` (D1, D8); `DQ-DEC-019` (3); `DQ-DEC-020`;
 * `COPY_DECK.md` (`review.*`); `09_DESIGN_SYSTEM.md` (`color.review.*`,
 * `motion.review.enter`).
 *
 * A MOMENT, NOT A CARD (Polish Pass 02). It replaces the lesson body with one centred
 * composition — the review mark as the focal point, the title, one short line — with no
 * border or panel around it. Its action, "Empezar repaso", is the screen's primary
 * action in the fixed footer, where every lesson action sits; the question screen
 * renders it. The header meanwhile shows the review label instead of the question
 * counter.
 *
 * Derived only from the server's `next` item (its round), never from any queue the
 * client keeps, and it uses no internal queue terms. The review accent is blue so it
 * cannot be mistaken for an energy or an error state. It fades in over
 * `motion.reviewEnter` (none under Reduce Motion). Title and body are announced once;
 * focus moves to the title.
 *
 * Polish Pass 03 (`DQ-DEC-021`): entering Review is a change of mode. The mark springs in
 * first; the title and line follow `motion.reviewStagger` later, rising into place. Under
 * Reduce Motion everything is simply there.
 */

import { useEffect, useRef, type ReactNode } from 'react';
import { Animated, StyleSheet, View } from 'react-native';

import { FeedbackMark } from './FeedbackMark';
import { AppText } from './Text';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { announce, moveAccessibilityFocus } from '@/lib/a11y';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { motion, space } from '@/theme/tokens';

export function ReviewCard({ testID }: { testID?: string }): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();
  const reduceMotion = useReducedMotion();
  const enter = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const words = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;
  const titleRef = useRef<View | null>(null);

  useEffect(() => {
    announce(`${t('review.title')}. ${t('review.body')}`);
    moveAccessibilityFocus(titleRef.current);
  }, [t]);

  useEffect(() => {
    if (reduceMotion) {
      enter.setValue(1);
      words.setValue(1);
      return;
    }
    const animation = Animated.parallel([
      Animated.timing(enter, { toValue: 1, duration: motion.reviewEnter, useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(motion.reviewStagger),
        Animated.timing(words, { toValue: 1, duration: motion.reviewEnter, useNativeDriver: true }),
      ]),
    ]);
    animation.start();
    return () => animation.stop();
  }, [enter, reduceMotion, words]);

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.moment,
        {
          opacity: enter,
          transform: [{ scale: enter.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) }],
        },
      ]}
    >
      <FeedbackMark state="review" size={112} />
      <Animated.View
        style={[
          styles.words,
          {
            opacity: words,
            transform: [{ translateY: words.interpolate({ inputRange: [0, 1], outputRange: [motion.sheetOffset / 2, 0] }) }],
          },
        ]}
      >
        <View ref={titleRef} accessible accessibilityRole="header">
          <AppText variant="display" style={[styles.centred, { color: colors.reviewAccent }]}>
            {t('review.title')}
          </AppText>
        </View>
        <AppText variant="body" style={styles.centred}>
          {t('review.body')}
        </AppText>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  moment: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', rowGap: space.lg, paddingVertical: space.xxl },
  centred: { textAlign: 'center' },
  words: { alignItems: 'center', rowGap: space.lg },
});
