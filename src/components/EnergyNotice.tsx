/**
 * Out of energy (`DQ-STATE-196`) and energy back (`DQ-STATE-197`).
 *
 * Authority: `DQ-DEC-015` and the Charter energy amendment (v0.4): energy never
 * shames, never warns of loss, and never urges. `09_DESIGN_SYSTEM.md` section 5 as
 * amended: the time until the next unit is the one countdown the product shows, here
 * only, as plain minutes, with no urgency styling and no motion.
 *
 * Styled as information, never as an error. The countdown line is not announced as
 * it changes — a screen reader would otherwise hear it every minute; the title and
 * explanation are announced once when the notice appears, and the minutes are read
 * when the learner reaches them.
 */

import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from './Text';
import { announce } from '@/lib/a11y';
import { useAppTheme } from '@/theme/useAppTheme';
import { radius, space } from '@/theme/tokens';

type EnergyNoticeProps =
  | { kind: 'out'; title: string; body: string; nextLine: string | null; testID?: string }
  | { kind: 'refilled'; message: string; testID?: string };

export function EnergyNotice(props: EnergyNoticeProps): ReactNode {
  const { colors } = useAppTheme();
  const spoken = props.kind === 'out' ? `${props.title}. ${props.body}` : props.message;

  useEffect(() => {
    announce(spoken);
  }, [spoken]);

  return (
    <View
      testID={props.testID}
      style={[styles.container, { backgroundColor: colors.surfaceRaised, borderColor: colors.borderDefault }]}
    >
      {props.kind === 'out' ? (
        <>
          <AppText variant="bodyStrong" accessibilityRole="header">
            {props.title}
          </AppText>
          <AppText variant="body">{props.body}</AppText>
          {props.nextLine !== null ? (
            <AppText variant="body" tone="secondary" testID={props.testID === undefined ? undefined : `${props.testID}-next`}>
              {props.nextLine}
            </AppText>
          ) : null}
        </>
      ) : (
        <AppText variant="body">{props.message}</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderRadius: radius.md,
    padding: space.lg,
    rowGap: space.xs,
    marginBottom: space.md,
  },
});
