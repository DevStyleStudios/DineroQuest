/**
 * `DQ-SCR-016` — completion reconciliation.
 *
 * Authority: `08_DATA_FRESHNESS_CONTRACT.md` section 8; `DQ-DEC-006` ("`reconcile` is
 * an approved route"; "Reconciliation has no automatic support escalation");
 * `09_DESIGN_SYSTEM.md` section 3 (Uncertain outcome: "Never pair with a generic retry
 * that might duplicate a write. Explain that DineroQuest is checking the result and
 * route to reconciliation"); `DQ-STATE-072`, `074`, `185`–`193`.
 *
 * Reached when a completion was sent and no reply arrived, and the one immediate
 * authoritative read also could not be completed. The only action is another READ
 * (`get_attempt_status`); the completion is never re-sent from here. Leaving is safe:
 * the pending reference persists and is checked again on the path, on the next
 * launch, on foreground return, and when connectivity returns.
 *
 * Step 6 (`DQ-STATE-106`/`108`): offline, the check cannot reach the server, so it is
 * unavailable with that reason stated, and the surface says a connection is needed to
 * finish the lesson. Nothing is sent and nothing is claimed; the reference is checked
 * again automatically when the connection returns.
 */

import { router, Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useLessonSession } from '@/features/attempt/LessonSessionProvider';
import { lessonHref, PATH_HREF } from '@/features/attempt/lessonRoutes';
import { useConnectivity } from '@/hooks/useConnectivity';
import { useCopy } from '@/i18n/LanguageProvider';
import { space } from '@/theme/tokens';

export default function CompletionReconcileScreen(): ReactNode {
  const { t } = useCopy();
  const { lessonId, state, actions } = useLessonSession();
  const { isOffline } = useConnectivity();

  if (state.attempt === null) return <Redirect href={lessonHref(lessonId, 'start')} />;

  const checking = state.completion === 'reconciling';

  const onCheck = async (): Promise<void> => {
    const route = await actions.reconcileCompletion();
    if (route !== null && route !== 'reconcile') router.replace(lessonHref(lessonId, route));
  };

  const footer = (
    <View>
      {isOffline ? (
        <Button
          label={t('scr016.check')}
          onPress={() => {}}
          variant="secondary"
          disabled
          disabledReason={t('state.108.offlineLesson')}
          testID="reconcile-check"
        />
      ) : (
        <Button
          label={t('scr016.check')}
          loadingLabel={t('state.005.submitting')}
          loading={checking}
          onPress={() => void onCheck()}
          variant="secondary"
          testID="reconcile-check"
        />
      )}
      <View style={{ height: space.sm }} />
      <Button label={t('scr015.backToPath')} onPress={() => router.dismissTo(PATH_HREF)} variant="tertiary" testID="reconcile-path" />
    </View>
  );

  return (
    <Screen variant="content" footer={footer} accessibilityLabel={t('scr016.title')}>
      <AppText variant="h1" accessibilityRole="header" style={{ marginBottom: space.md }}>
        {t('scr016.title')}
      </AppText>
      <AppText variant="body" style={{ marginBottom: space.lg }}>
        {t('scr016.body')}
      </AppText>
      <StatusMessage
        message={checking ? t('state.072.outcomeUnknown') : t('state.072.stillChecking')}
        tone="uncertain"
        testID="reconcile-status"
      />
      {isOffline ? (
        <StatusMessage message={t('state.108.offlineLesson')} tone="offline" testID="reconcile-offline" />
      ) : null}
    </Screen>
  );
}
