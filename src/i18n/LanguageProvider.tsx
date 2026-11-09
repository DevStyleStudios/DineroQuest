/**
 * Language preference state.
 *
 * Authority: `06_ARCHITECTURE.md` section 3 (React Context for preferences),
 * section 8 (state ownership) and section 11 rule 1; `DQ-CAP-001`; `DQ-FLOW-002`.
 *
 * Ownership, from `06` section 8: "Language preference — `LanguageProvider`,
 * persisted locally and on the profile. The profile record is authoritative;
 * local storage is a startup convenience."
 *
 * So there are three distinct facts here and they are deliberately separate
 * fields rather than one nullable value:
 *
 *   `status`   — whether the stored preference has been read yet. Until it has,
 *                no surface may route on its absence, or a returning learner
 *                would be sent back to `DQ-SCR-002` on every launch.
 *   `stored`   — the persisted preference, or null when the learner has never
 *                chosen. Null is what routes to `DQ-SCR-002`
 *                (`DQ-CAP-001` acceptance criterion 1).
 *   `active`   — the language to render in right now. Falls back to the
 *                first-launch default so that `DQ-SCR-002` itself has a language
 *                to be written in. This is a presentation value, never persisted
 *                implicitly.
 *
 * `adoptAccountLanguage` is the reconciliation `DQ-FLOW-002` recovery rules and
 * `DQ-FLOW-005` step 9 require: once an account's own preference is known, it
 * becomes authoritative over the device-local one.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { FIRST_LAUNCH_DEFAULT_LANGUAGE, type Language } from '@/lib/language';
import { readStoredLanguage, writeStoredLanguage } from '@/lib/localStore';

import { resolveCopy, type CopyKey } from './copy';

type LanguageContextValue = {
  status: 'reading' | 'ready';
  stored: Language | null;
  active: Language;
  /** Persist a deliberate choice. Returns false when the write did not land. */
  saveLanguage: (language: Language) => Promise<boolean>;
  /** Apply the account's authoritative preference after sign-in. */
  adoptAccountLanguage: (language: Language) => Promise<void>;
  t: (key: CopyKey) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }): ReactNode {
  const [status, setStatus] = useState<'reading' | 'ready'>('reading');
  const [stored, setStored] = useState<Language | null>(null);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const value = await readStoredLanguage();
      if (cancelled) return;
      setStored(value);
      setStatus('ready');
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveLanguage = useCallback(async (language: Language): Promise<boolean> => {
    const written = await writeStoredLanguage(language);
    if (written) setStored(language);
    // A failed write leaves `stored` unchanged on purpose. `DQ-FLOW-002` failure
    // path "Persistence definitely failed" requires keeping the learner on the
    // language step with the selection preserved for retry, rather than letting
    // the product behave as though the preference had been saved.
    return written;
  }, []);

  const adoptAccountLanguage = useCallback(
    async (language: Language): Promise<void> => {
      if (language === stored) return;
      // The account preference wins, and it is mirrored locally so the next
      // launch renders the first frame in the right language before any network
      // call. The mirror is a convenience; the profile row stays authoritative.
      const written = await writeStoredLanguage(language);
      if (written) setStored(language);
    },
    [stored],
  );

  const active: Language = stored ?? FIRST_LAUNCH_DEFAULT_LANGUAGE;

  const value = useMemo<LanguageContextValue>(
    () => ({
      status,
      stored,
      active,
      saveLanguage,
      adoptAccountLanguage,
      t: (key: CopyKey) => resolveCopy(active, key),
    }),
    [status, stored, active, saveLanguage, adoptAccountLanguage],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const value = useContext(LanguageContext);
  if (value === null) {
    throw new Error('useLanguage must be used inside LanguageProvider');
  }
  return value;
}

/** Convenience for surfaces that only need to resolve copy. */
export function useCopy(): { t: (key: CopyKey) => string; language: Language } {
  const { t, active } = useLanguage();
  return { t, language: active };
}
