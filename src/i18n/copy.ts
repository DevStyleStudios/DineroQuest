/**
 * Interface copy resources.
 *
 * Authority: `06_ARCHITECTURE.md` section 11; `docs/supporting/COPY_DECK.md`.
 *
 * Section 11 rule 2: interface copy lives here; curriculum copy lives in the
 * database in per-language columns. Nothing in this file is curriculum.
 *
 * Section 11 rule 4: "A missing interface string in a production build is a
 * build failure, not a runtime fallback." That is enforced by types, not by a
 * convention. `CopyKey` is an explicit union and BOTH bundles are typed as
 * `Record<CopyKey, string>`, so omitting a key from either language fails
 * `tsc`. Neither bundle is derived from the other: deriving English keys from
 * the Spanish object would make Spanish the source language, which `DQ-DEC-007`
 * removed. They are peers, and the type treats them as peers.
 *
 * Section 11 rule 5: there is no machine translation and no fallback from one
 * language to the other, at build time or at runtime. A lookup cannot miss,
 * because a missing key does not compile.
 *
 * REVIEW STATUS. Every string below is taken verbatim from the Copy Deck, which
 * is `DRAFT — NOT YET AUTHORITATIVE`. The entries added for this step are in the
 * deck's "Proposed additions — Slice 01 Step 3" section and have had no
 * bilingual or content review by a named human (`DQ-CAP-038`).
 */

import type { Language } from '@/lib/language';

export type CopyKey =
  // --- Shared system copy ---------------------------------------------------
  | 'shared.loading'
  | 'shared.retry'
  | 'shared.back'
  | 'shared.continue'
  | 'shared.a11y.loading'
  | 'shared.a11y.back'
  // --- Canonical state copy -------------------------------------------------
  | 'state.005.submitting'
  | 'state.056.duplicateEmail'
  | 'state.057.consentMissing'
  | 'state.059.submissionUnavailable'
  | 'state.071.invalidCredentials'
  | 'state.072.outcomeUnknown'
  | 'state.074.accountCreatedSessionUnavailable'
  | 'state.090.serverUnavailable'
  | 'state.091.rateLimited'
  | 'state.094.genericError'
  | 'state.105.offlineUnauthenticated'
  | 'state.107.offlineWriteBlocked'
  | 'state.126.sessionExpired'
  | 'state.127.sessionCorrupted'
  | 'state.132.privateStateCleared'
  | 'state.145.policyResourceUnavailable'
  // --- Screens --------------------------------------------------------------
  | 'scr001.title'
  | 'scr002.title'
  | 'scr002.helper'
  | 'scr002.option.es'
  | 'scr002.option.en'
  | 'scr003.title'
  | 'scr003.body'
  | 'scr003.privacy'
  | 'scr003.boundary'
  | 'scr003.bilingual'
  | 'scr004.title'
  | 'scr004.register'
  | 'scr004.signin'
  | 'scr005.title'
  | 'scr005.name'
  | 'scr005.email'
  | 'scr005.password'
  | 'scr005.consent'
  | 'scr006.title'
  | 'scr026.title'
  // --- Validation and accessibility labels ----------------------------------
  | 'validation.required'
  | 'validation.invalidEmail'
  | 'validation.passwordGuidance'
  | 'validation.passwordTooShort'
  | 'validation.displayNameTooLong'
  | 'a11y.passwordShow'
  | 'a11y.passwordHide'
  | 'a11y.languageControl'
  // --- Development-only, removed when DQ-SCR-009 is implemented -------------
  | 'dev.pathPlaceholder.title'
  | 'dev.pathPlaceholder.body';

const es: Record<CopyKey, string> = {
  'shared.loading': 'Cargando…',
  'shared.retry': 'Intentar de nuevo',
  'shared.back': 'Volver',
  'shared.continue': 'Continuar',
  'shared.a11y.loading': 'Cargando contenido',
  'shared.a11y.back': 'Volver',

  'state.005.submitting': 'Enviando…',
  'state.056.duplicateEmail': 'Si ya tienes una cuenta con este correo, inicia sesión.',
  'state.057.consentMissing':
    'Debes aceptar la Política de privacidad y los Términos para continuar.',
  'state.059.submissionUnavailable': 'Completa los campos obligatorios para continuar.',
  'state.071.invalidCredentials':
    'No pudimos iniciar tu sesión con esos datos. Revísalos e inténtalo otra vez.',
  'state.072.outcomeUnknown':
    'Estamos verificando lo que pasó. No intentes enviarlo de nuevo todavía.',
  'state.074.accountCreatedSessionUnavailable':
    'Tu cuenta quedó creada, pero no pudimos iniciar tu sesión. Inicia sesión para continuar.',
  'state.090.serverUnavailable': 'No podemos conectarnos en este momento. Inténtalo de nuevo.',
  'state.091.rateLimited':
    'Hubo demasiados intentos. Espera un momento antes de volver a intentarlo.',
  'state.094.genericError': 'Algo no salió como esperábamos. Inténtalo de nuevo o busca ayuda.',
  'state.105.offlineUnauthenticated':
    'Necesitas conexión para crear una cuenta o iniciar sesión.',
  'state.107.offlineWriteBlocked':
    'Necesitas conexión para continuar. No se envió ningún cambio.',
  'state.126.sessionExpired':
    'Tu sesión terminó para proteger tu información. Vuelve a iniciar sesión.',
  'state.127.sessionCorrupted':
    'No pudimos usar tu sesión guardada. Tu cuenta y tu progreso siguen intactos. Vuelve a iniciar sesión.',
  'state.132.privateStateCleared': 'Se quitó la información de la cuenta anterior.',
  'state.145.policyResourceUnavailable':
    'Todavía no podemos abrir este documento. Aún no está publicado.',

  'scr001.title': 'Bienvenido a DineroQuest',
  'scr002.title': 'Elige tu idioma',
  'scr002.helper': 'Puedes cambiarlo después en tu perfil.',
  'scr002.option.es': 'Español',
  'scr002.option.en': 'English',
  'scr003.title': 'Entiende el dinero en Estados Unidos, paso a paso.',
  'scr003.body':
    'Lecciones cortas y prácticas para entender decisiones financieras cotidianas.',
  'scr003.privacy': 'No necesitamos acceso a tus cuentas bancarias para enseñarte.',
  'scr003.boundary':
    'DineroQuest explica cómo funciona el dinero en Estados Unidos. No damos consejos financieros personalizados.',
  'scr003.bilingual': 'Puedes aprender en español o en inglés.',
  'scr004.title': 'Empecemos',
  'scr004.register': 'Crear cuenta',
  'scr004.signin': 'Iniciar sesión',
  'scr005.title': 'Crea tu cuenta',
  'scr005.name': 'Nombre',
  'scr005.email': 'Correo electrónico',
  'scr005.password': 'Contraseña',
  'scr005.consent':
    'Al crear una cuenta, aceptas la Política de privacidad y los Términos.',
  'scr006.title': 'Inicia sesión',
  'scr026.title': 'Necesitamos volver a intentarlo',

  'validation.required': 'Este campo es obligatorio.',
  'validation.invalidEmail': 'Escribe un correo electrónico válido.',
  'validation.passwordGuidance': 'Usa una contraseña segura que puedas recordar.',
  'validation.passwordTooShort': 'Usa al menos 8 caracteres.',
  'validation.displayNameTooLong': 'Usa 50 caracteres o menos.',
  'a11y.passwordShow': 'Mostrar contraseña',
  'a11y.passwordHide': 'Ocultar contraseña',
  'a11y.languageControl': 'Idioma de la aplicación',

  'dev.pathPlaceholder.title': 'Tu cuenta está lista',
  'dev.pathPlaceholder.body':
    'El camino de aprendizaje llega en el siguiente paso de desarrollo.',
};

const en: Record<CopyKey, string> = {
  'shared.loading': 'Loading…',
  'shared.retry': 'Try again',
  'shared.back': 'Back',
  'shared.continue': 'Continue',
  'shared.a11y.loading': 'Loading content',
  'shared.a11y.back': 'Go back',

  'state.005.submitting': 'Sending…',
  'state.056.duplicateEmail': 'If you already have an account with this email, sign in.',
  'state.057.consentMissing': 'You need to accept the Privacy Policy and Terms to continue.',
  'state.059.submissionUnavailable': 'Complete the required fields to continue.',
  'state.071.invalidCredentials':
    'We couldn’t sign you in with those details. Check them and try again.',
  'state.072.outcomeUnknown': 'We’re checking what happened. Don’t submit it again yet.',
  'state.074.accountCreatedSessionUnavailable':
    'Your account was created, but we couldn’t start your session. Sign in to continue.',
  'state.090.serverUnavailable': 'We can’t connect right now. Try again.',
  'state.091.rateLimited': 'There have been too many attempts. Wait a moment before trying again.',
  'state.094.genericError': 'Something didn’t go as expected. Try again or get help.',
  'state.105.offlineUnauthenticated': 'You need a connection to create an account or sign in.',
  'state.107.offlineWriteBlocked': 'You need a connection to continue. No changes were sent.',
  'state.126.sessionExpired': 'Your session ended to protect your information. Sign in again.',
  'state.127.sessionCorrupted':
    'We couldn’t use your saved session. Your account and progress are untouched. Sign in again.',
  'state.132.privateStateCleared': 'The previous account’s information was removed.',
  'state.145.policyResourceUnavailable': 'We can’t open this document yet. It isn’t published yet.',

  'scr001.title': 'Welcome to DineroQuest',
  'scr002.title': 'Choose your language',
  'scr002.helper': 'You can change this later in your profile.',
  'scr002.option.es': 'Español',
  'scr002.option.en': 'English',
  'scr003.title': 'Understand money in the U.S., one step at a time.',
  'scr003.body': 'Short, practical lessons for everyday financial decisions.',
  'scr003.privacy': 'We don’t need access to your bank accounts to teach you.',
  'scr003.boundary':
    'DineroQuest explains how money works in the U.S. We don’t give individualized financial advice.',
  'scr003.bilingual': 'You can learn in Spanish or in English.',
  'scr004.title': 'Let’s get started',
  'scr004.register': 'Create account',
  'scr004.signin': 'Sign in',
  'scr005.title': 'Create your account',
  'scr005.name': 'Name',
  'scr005.email': 'Email',
  'scr005.password': 'Password',
  'scr005.consent': 'By creating an account, you agree to the Privacy Policy and Terms.',
  'scr006.title': 'Sign in',
  'scr026.title': 'We need to try that again',

  'validation.required': 'This field is required.',
  'validation.invalidEmail': 'Enter a valid email address.',
  'validation.passwordGuidance': 'Use a strong password you can remember.',
  'validation.passwordTooShort': 'Use at least 8 characters.',
  'validation.displayNameTooLong': 'Use 50 characters or fewer.',
  'a11y.passwordShow': 'Show password',
  'a11y.passwordHide': 'Hide password',
  'a11y.languageControl': 'App language',

  'dev.pathPlaceholder.title': 'Your account is ready',
  'dev.pathPlaceholder.body': 'The learning path arrives in the next development step.',
};

export const copyBundles: Record<Language, Record<CopyKey, string>> = { es, en };

/**
 * Resolve one interface string.
 *
 * Language is passed in rather than read from a global, per section 11 rule 1.
 * `LanguageProvider` resolves it once per render tree and `useCopy` hands it to
 * this function; no call site reaches for a global.
 */
export function resolveCopy(language: Language, key: CopyKey): string {
  return copyBundles[language][key];
}
