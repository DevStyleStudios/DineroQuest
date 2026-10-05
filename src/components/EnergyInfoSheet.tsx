/**
 * "How Energy works" — the sheet the energy chip opens (`DQ-DEC-018` D7).
 *
 * Authority: `COPY_DECK.md` v1.1 (`energyInfo.*`); `DQ-DEC-015`; `09_DESIGN_SYSTEM.md`
 * section 3 (Modal/sheet/dialog: focus on the title, background blocked for assistive
 * technology, one clear dismissal).
 *
 * Plain explanation only: the learner's current balance, the time to the next unit when
 * one is due (the existing `energy.next` wording, from the server's clock), and four
 * short rules, and that progress is saved while it recharges. No purchase, no reminder, no
 * urgency (Charter v0.4).
 *
 * Polish Pass 02: drawn by the shared `BottomSheet`, whose scrim fades in place instead of
 * travelling up with the sheet (iPhone QA 9.2).
 */

import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomSheet } from './BottomSheet';
import { Icon } from './Icon';
import { AppText } from './Text';
import { fillCopy } from '@/i18n/copy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { radius, space } from '@/theme/tokens';

type EnergyInfoSheetProps = {
  visible: boolean;
  balance: number;
  max: number;
  minutesToNext: number | null;
  onClose: () => void;
  testID?: string;
};

export function EnergyInfoSheet({ visible, balance, max, minutesToNext, onClose, testID }: EnergyInfoSheetProps): ReactNode {
  const { t } = useCopy();
  const { colors } = useAppTheme();

  // Point 5, that progress is saved, moved here from the zero-energy state (Polish Pass 03).
  const points = ['energyInfo.point1', 'energyInfo.point2', 'energyInfo.point3', 'energyInfo.point4', 'energyInfo.point5'] as const;

  return (
    <BottomSheet
      visible={visible}
      title={t('energyInfo.title')}
      icon={
        <View style={[styles.iconBadge, { backgroundColor: colors.energySurface }]}>
          <Icon name="bolt" size={22} color={colors.energyAccent} />
        </View>
      }
      closeLabel={t('energyInfo.close')}
      onClose={onClose}
      testID={testID}
      closeTestID={testID === undefined ? undefined : `${testID}-close`}
    >
      <AppText variant="bodyStrong" style={styles.status}>
        {fillCopy(t('energyInfo.status'), { n: balance, max })}
        {balance < max && minutesToNext !== null ? ` ${fillCopy(t('energy.next'), { minutes: minutesToNext })}` : ''}
      </AppText>
      {points.map((key) => (
        <View key={key} style={styles.point}>
          <View style={[styles.dot, { backgroundColor: colors.energyAccent }]} />
          <AppText variant="body" style={styles.pointText}>
            {t(key)}
          </AppText>
        </View>
      ))}
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  iconBadge: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
  status: { marginBottom: space.md },
  point: { flexDirection: 'row', alignItems: 'flex-start', columnGap: space.md, marginBottom: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill, marginTop: space.sm },
  pointText: { flex: 1 },
});
