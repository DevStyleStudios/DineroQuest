/**
 * The energy balance, shown on the path and in the lesson header (`DQ-STATE-195`).
 *
 * Authority: `DQ-DEC-015`; `09_DESIGN_SYSTEM.md` section 5 (no colour-only meaning;
 * labelled controls and values).
 *
 * The value is the server's (`useEnergy`); this only draws it. When energy is unknown
 * nothing is drawn (`DQ-STATE-199`): an empty meter would claim a balance the server
 * never gave.
 *
 * The symbol is a text placeholder until the DineroQuest energy glyph is chosen in
 * design review and recorded in the Asset Registry (`09` section 6). It is hidden from
 * assistive technology; the whole meter reads "Energía: [n] de 25".
 */

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { space } from '@/theme/tokens';

/** U+26A1 with the text-presentation selector, so it is not drawn as an emoji. */
const PLACEHOLDER_SYMBOL = '⚡︎';

type EnergyMeterProps = {
  balance: number;
  max: number;
  /** The localized "Energía: [n] de 25" label, already filled. */
  accessibilityLabel: string;
  testID?: string;
};

export function EnergyMeter({ balance, max, accessibilityLabel, testID }: EnergyMeterProps): ReactNode {
  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max, now: balance }}
      style={styles.row}
      testID={testID}
    >
      <AppText variant="label" tone="secondary" accessibilityElementsHidden importantForAccessibility="no">
        {PLACEHOLDER_SYMBOL}
      </AppText>
      <AppText variant="label" tone="primary" testID={testID === undefined ? undefined : `${testID}-value`}>
        {String(balance)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', columnGap: space.xs, minHeight: 48 },
});
