/**
 * The top bar of the path, the lesson start, and the question (Polish Pass 02,
 * `DQ-DEC-019` (4), `DQ-DEC-020`): one row with a leading slot (the ✕, or nothing), a
 * centre slot (the progress bar, or nothing), and a trailing slot that always holds the
 * energy chip.
 *
 * WHY. In Polish Pass 01 the chip had three positions — in a wrapping title row on the
 * path, in the body after the description on the lesson start, and centred on a
 * two-line column in the question header — so it jumped as the learner moved between
 * them (iPhone QA 9.2). Here the row is the same on every screen: it is the first thing
 * in the screen's fixed header, at least one touch target tall, and the chip is at its
 * trailing edge, vertically centred in the row. Text that belongs under the row (the
 * question counter, or the review label) goes in `below`, so it can never move the row.
 *
 * At the largest text sizes the row grows with the text and, like every header, joins
 * the scroll content when the chrome would take more than half the screen
 * (`DQ-DEC-010`); the chip is still the trailing item of the first row.
 */

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { MIN_TOUCH_TARGET, space } from '@/theme/tokens';

type AppBarProps = {
  leading?: ReactNode;
  center?: ReactNode;
  /** The energy chip. The slot is kept even while the balance is unknown. */
  trailing?: ReactNode;
  /** A line under the row, aligned with the centre slot. */
  below?: ReactNode;
  testID?: string;
};

export function AppBar({ leading, center, trailing, below, testID }: AppBarProps): ReactNode {
  const hasLeading = leading !== undefined && leading !== null;
  return (
    <View testID={testID}>
      <View style={styles.row}>
        {hasLeading ? leading : null}
        <View style={styles.center}>{center}</View>
        <View style={styles.trailing}>{trailing}</View>
      </View>
      {below === undefined || below === null ? null : (
        <View style={[styles.below, hasLeading ? styles.belowIndented : null]}>{below}</View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', minHeight: MIN_TOUCH_TARGET, columnGap: space.sm },
  center: { flex: 1 },
  trailing: { minWidth: MIN_TOUCH_TARGET, alignItems: 'flex-end', justifyContent: 'center' },
  below: { marginTop: space.xs },
  belowIndented: { paddingLeft: MIN_TOUCH_TARGET + space.sm },
});
