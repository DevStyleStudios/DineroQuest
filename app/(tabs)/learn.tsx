/**
 * `DQ-SCR-009` — the learning path.
 *
 * Authority: `DQ-FLOW-008`; `DQ-CAP-012`–`DQ-CAP-015`, `DQ-CAP-022`, `DQ-CAP-032`;
 * `08_DATA_FRESHNESS_CONTRACT.md` sections 5, 6, 7.3, 8.2, 10; `04_SCREEN_STATE_MATRIX.md`
 * section 8.2 ("A single virtualized list owns vertical scrolling");
 * `DQ-STATE-003`, `004`, `021`, `023`–`025`, `027`, `040`, `041`, `072`, `090`, `106`,
 * `109`, `115`, `140`, `142`, `185`–`193`.
 *
 * Replaces the Step 3 placeholder, as that file required. Every status on this screen
 * comes from the server: the list is published units and lessons, and "completed" is
 * `lesson_progress.is_completed`. The view model is `buildPathView`; this file routes
 * and lays out.
 *
 * ORDER OF EVENTS. An outstanding unknown outcome is reconciled BEFORE the path is
 * read (`08` section 8.2: "Next application launch — Reconcile any outstanding
 * reference before rendering the learning path"), so a completion whose reply was
 * lost appears as completed rather than as a lesson still to do.
 *
 * Not shown, deliberately: levels, hearts, streaks, XP, rankings, or social progress
 * (`DQ-FLOW-008` step 9; `DQ-DEC-006`).
 */

import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { PathLessonRow } from '@/components/PathLessonRow';
import { Screen } from '@/components/Screen';
import { StatusMessage } from '@/components/StatusMessage';
import { AppText } from '@/components/Text';
import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { buildPathView, type PathLessonView } from '@/features/learning/pathModel';
import { useLearningPath } from '@/features/learning/useLearningPath';
import { useConnectivity } from '@/hooks/useConnectivity';
import { usePendingReconciliation } from '@/hooks/usePendingReconciliation';
import { fillCopy, type CopyKey } from '@/i18n/copy';
import { minutesCopyKey } from '@/i18n/copyForms';
import { copyKeyForErrorCode } from '@/i18n/errorCopy';
import { useCopy } from '@/i18n/LanguageProvider';
import { useAppTheme } from '@/theme/useAppTheme';
import { OUTER_GUTTER, MAX_CONTENT_WIDTH, space } from '@/theme/tokens';

type Row =
  | { kind: 'unit'; id: string; title: string }
  | { kind: 'lesson'; id: string; view: PathLessonView };

const STATUS_COPY: Record<PathLessonView['status'], CopyKey> = {
  completed: 'scr009.status.completed',
  recommended: 'scr009.status.recommended',
  available: 'scr009.status.available',
  unavailable: 'scr009.status.unavailable',
};

export default function LearningPathScreen(): ReactNode {
  const { t, language } = useCopy();
  const { colors } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { status, accountStateReady } = useAuthSession();
  const { isOffline } = useConnectivity();

  // The protected layout guarantees both; read defensively all the same.
  const userId = status.kind === 'authenticated' && accountStateReady ? status.userId : null;

  const pending = usePendingReconciliation(userId);
  const path = useLearningPath(pending.status === 'checking' ? null : userId, language);

  const title = t('scr009.title');

  // `DQ-STATE-003` / `DQ-STATE-109`: nothing account-bound is shown yet.
  if (userId === null || pending.status === 'checking' || path.isLoading) {
    return (
      <Screen variant="static" accessibilityLabel={title}>
        <AppText variant="h1" accessibilityRole="header">
          {title}
        </AppText>
        <AppText variant="body" tone="secondary" accessibilityLabel={t('shared.a11y.loading')} testID="path-loading">
          {t('shared.loading')}
        </AppText>
      </Screen>
    );
  }

  // First read failed with nothing to fall back on: never an empty or invented path.
  if (path.data === null) {
    // Not `DQ-STATE-106`: nothing last-known is on screen here, so "you're seeing your
    // saved progress" would be untrue. The connection requirement is stated instead.
    const message = isOffline
      ? t('state.107.offlineWriteBlocked')
      : t(copyKeyForErrorCode(path.error?.code ?? 'UNKNOWN'));
    return (
      <Screen variant="static" accessibilityLabel={title}>
        <AppText variant="h1" accessibilityRole="header" style={styles.titleGap}>
          {title}
        </AppText>
        <StatusMessage
          message={message}
          tone={isOffline ? 'offline' : 'error'}
          action={{ label: t('shared.retry'), onPress: path.refresh }}
          testID="path-error"
        />
      </Screen>
    );
  }

  const view = buildPathView(path.data);

  const rows: Row[] =
    view.kind === 'ready'
      ? view.units.flatMap((u): Row[] => [
          { kind: 'unit', id: `unit:${u.unit.id}`, title: u.unit.title },
          ...u.lessons.map((l): Row => ({ kind: 'lesson', id: l.lesson.id, view: l })),
        ])
      : [];

  const header = (
    <View>
      <AppText variant="h1" accessibilityRole="header" style={styles.titleGap}>
        {title}
      </AppText>

      {/* `DQ-STATE-106`: offline is labelled, never silent. Lessons still open, and the
          lesson surface explains that starting one needs a connection (`DQ-STATE-108`). */}
      {isOffline ? (
        <StatusMessage message={t('state.106.offlineReadOnly')} tone="offline" testID="path-offline" />
      ) : null}

      {/* `DQ-STATE-115`: a refetch failed; the last-known path stays on screen. */}
      {!isOffline && path.error !== null ? (
        <StatusMessage
          message={t('state.115.stale')}
          tone="info"
          action={{ label: t('scr009.refresh'), onPress: path.refresh }}
          testID="path-stale"
        />
      ) : null}

      {/* `DQ-STATE-072`: an earlier result is still unconfirmed. No retry of the write is
          offered — only another authoritative check. */}
      {pending.status === 'unresolved' ? (
        <StatusMessage
          message={t('state.072.stillChecking')}
          tone="uncertain"
          action={{ label: t('scr016.check'), onPress: pending.recheck }}
          testID="path-pending"
        />
      ) : null}

      {view.kind === 'empty' ? (
        <StatusMessage message={t('scr009.empty')} tone="info" testID="path-empty" />
      ) : view.allComplete ? (
        <StatusMessage message={t('state.025.allComplete')} tone="info" testID="path-all-complete" />
      ) : (
        <AppText variant="body" tone="secondary" style={styles.lead} testID="path-lead">
          {view.firstTime ? t('state.040.firstTime') : t('scr009.next')}
        </AppText>
      )}

      {/* `DQ-STATE-004`: a refresh over valid content, stated in text rather than motion. */}
      {path.isRefreshing ? (
        <AppText variant="caption" tone="secondary" style={styles.lead} testID="path-refreshing">
          {t('state.004.refreshing')}
        </AppText>
      ) : null}

      {/* Pull-to-refresh is a gesture; this is the same action for everyone else. */}
      {!isOffline ? (
        <View style={styles.refresh}>
          <Button label={t('scr009.refresh')} onPress={path.refresh} variant="tertiary" testID="path-refresh" />
        </View>
      ) : null}
    </View>
  );

  return (
    <Screen variant="list" accessibilityLabel={title}>
      <FlatList
        data={rows}
        keyExtractor={(row) => row.id}
        ListHeaderComponent={header}
        // `09` section 4: the last row never sits beneath the home indicator.
        contentContainerStyle={[styles.listContent, { paddingBottom: Math.max(insets.bottom, space.lg) + space.xl }]}
        refreshControl={
          <RefreshControl
            refreshing={path.isRefreshing}
            onRefresh={path.refresh}
            tintColor={colors.actionPrimary}
            colors={[colors.actionPrimary]}
          />
        }
        renderItem={({ item }) =>
          item.kind === 'unit' ? (
            <AppText variant="h2" accessibilityRole="header" style={styles.unit}>
              {item.title}
            </AppText>
          ) : (
            <PathLessonRow
              testID={`path-lesson-${item.id}`}
              title={item.view.lesson.title.length > 0 ? item.view.lesson.title : t('state.142.missingTranslation')}
              status={item.view.status}
              statusLabel={t(STATUS_COPY[item.view.status])}
              detail={
                item.view.status === 'unavailable'
                  ? undefined
                  : fillCopy(t(minutesCopyKey(language, item.view.lesson.estimatedMinutes)), {
                      minutes: item.view.lesson.estimatedMinutes,
                    })
              }
              openHint={t('scr009.openHint')}
              onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: item.view.lesson.id } })}
            />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    paddingHorizontal: OUTER_GUTTER,
    paddingVertical: space.xl,
  },
  titleGap: { marginBottom: space.lg },
  lead: { marginBottom: space.md },
  refresh: { alignSelf: 'flex-start', marginBottom: space.md },
  unit: { marginTop: space.md, marginBottom: space.md },
});
