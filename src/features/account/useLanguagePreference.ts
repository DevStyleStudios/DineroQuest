/**
 * Change the learner's language from Settings (`DQ-FLOW-016`, `DQ-CAP-001`/`008`).
 *
 * The profile row is authoritative: the choice is saved there first and applied locally
 * only once the save succeeds. A failed save changes nothing and reports its error code.
 */
import { useState } from 'react';

import { useAuthSession } from '@/features/auth/AuthSessionProvider';
import { useLanguage } from '@/i18n/LanguageProvider';
import type { AppErrorCode } from '@/lib/errors';
import type { Language } from '@/lib/language';
import { updateOwnLanguage } from '@/services/profile';

export function useLanguagePreference(): {
  active: Language;
  saving: Language | null;
  error: AppErrorCode | null;
  choose: (language: Language) => Promise<void>;
} {
  const { active, adoptAccountLanguage } = useLanguage();
  const { status } = useAuthSession();
  const userId = status.kind === 'authenticated' ? status.userId : null;
  const [saving, setSaving] = useState<Language | null>(null);
  const [error, setError] = useState<AppErrorCode | null>(null);

  async function choose(language: Language): Promise<void> {
    if (userId === null || language === active || saving !== null) return;
    setError(null);
    setSaving(language);
    const result = await updateOwnLanguage(userId, language);
    if (result.ok) await adoptAccountLanguage(language);
    else setError(result.error.code);
    setSaving(null);
  }

  return { active, saving, error, choose };
}
