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
 * is `DRAFT — NOT YET AUTHORITATIVE`. Entries not in the deck's main tables are in
 * its "Proposed additions — Slice 01 Step 3", "Proposed additions — Slice 01
 * Step 5", and "Proposed additions — Slice 01 Step 6" sections and have had no
 * bilingual or content review by a named human (`DQ-CAP-038`).
 *
 * Bracketed tokens such as `[total]` are runtime variables, as in the deck. They
 * are filled by `fillCopy`, never by string concatenation, so word order stays the
 * translator's decision rather than the code's.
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
  | 'state.004.refreshing'
  | 'state.005.submitting'
  | 'state.025.allComplete'
  | 'state.040.firstTime'
  | 'state.043.noSelection'
  | 'state.056.duplicateEmail'
  | 'state.057.consentMissing'
  | 'state.059.submissionUnavailable'
  | 'state.071.invalidCredentials'
  | 'state.071.answerNotRecorded'
  | 'state.071.completionNotRecorded'
  | 'state.071.completionNotRecordedAnswersSaved'
  | 'state.071.registrationNotConfirmed'
  | 'state.072.outcomeUnknown'
  | 'state.072.stillChecking'
  | 'state.073.alreadyRecorded'
  | 'state.074.accountCreatedSessionUnavailable'
  | 'state.074.resultConfirmed'
  | 'state.090.serverUnavailable'
  | 'state.091.rateLimited'
  | 'state.093.lessonNotFound'
  | 'state.094.genericError'
  | 'state.105.offlineUnauthenticated'
  | 'state.106.offlineReadOnly'
  | 'state.107.offlineWriteBlocked'
  | 'state.108.offlineLesson'
  | 'state.109.reconnecting'
  | 'state.115.stale'
  | 'state.117.pathUpdated'
  | 'state.118.pathUpToDate'
  | 'state.126.sessionExpired'
  | 'state.127.sessionCorrupted'
  | 'state.132.privateStateCleared'
  | 'state.140.contentUnavailable'
  | 'state.141.versionChanged'
  | 'state.142.missingTranslation'
  | 'state.145.policyResourceUnavailable'
  | 'state.167.resumed'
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
  | 'scr009.title'
  | 'scr009.next'
  | 'scr009.empty'
  | 'scr009.refresh'
  | 'scr009.openHint'
  | 'scr009.status.completed'
  | 'scr009.status.recommended'
  | 'scr009.status.available'
  | 'scr009.status.unavailable'
  | 'scr010.start'
  | 'scr010.rule'
  | 'scr010.minutes.one'
  | 'scr010.minutes.other'
  | 'scr010.questions.one'
  | 'scr010.questions.other'
  | 'scr011.submit'
  | 'scr011.progress'
  | 'scr012.correct'
  | 'scr012.incorrect'
  | 'scr012.continue'
  | 'scr013.title'
  | 'scr013.body'
  | 'scr013.leave'
  | 'scr013.stay'
  | 'scr014.title'
  | 'scr014.next'
  // WORKING COPY, approved as such by the owner (DQ-DEC-024; see WORKING_COPY_KEYS)
  | 'scr014.xpEarned'
  | 'scr014.xpEarnedA11y'
  // WORKING COPY, approved as such by the owner (DQ-DEC-024; BETA_WP4_CHECKPOINT.md)
  | 'tabs.learn'
  | 'tabs.profile'
  | 'profile.title'
  | 'profile.edit'
  | 'profile.settings'
  | 'profile.xpTotal'
  | 'profile.xpTotalA11y'
  | 'profile.xpNote'
  | 'profileEdit.title'
  | 'profileEdit.nameLabel'
  | 'profileEdit.save'
  | 'profileEdit.saved'
  | 'settings.title'
  | 'settings.language'
  | 'settings.policies'
  | 'settings.signOut'
  | 'settings.signingOut'
  | 'resource.title'
  | 'resource.privacy'
  | 'resource.terms'
  | 'resource.support'
  | 'a11y.opensOutside'
  // Approved for DQ-SCR-015 and still used by DQ-SCR-016; DQ-SCR-015 itself is retired.
  | 'scr015.backToPath'
  | 'scr011.reasked'
  | 'energy.a11y'
  | 'energy.outTitle'
  | 'energy.outBody'
  | 'energy.next'
  | 'review.title'
  | 'review.body'
  | 'review.start'
  | 'review.tag'
  | 'energy.lowLabel'
  | 'energy.lowAnnounce'
  | 'energy.emptyTitle'
  | 'energy.emptyNext'
  | 'energy.emptyNextA11y'
  | 'energy.emptyAction'
  | 'energyInfo.title'
  | 'energyInfo.status'
  | 'energyInfo.point1'
  | 'energyInfo.point2'
  | 'energyInfo.point3'
  | 'energyInfo.point4'
  | 'energyInfo.point5'
  | 'energyInfo.close'
  | 'energyInfo.chipHint'
  | 'energy.costA11y'
  | 'energy.refilledMessage'
  | 'energy.refilledAction'
  | 'praise.2'
  | 'praise.3'
  | 'praise.4'
  | 'praise.5'
  | 'praise.reviewed'
  | 'feedback.details'
  | 'feedback.detailsHint'
  | 'feedback.detailsClose'
  | 'scr016.title'
  | 'scr016.body'
  | 'scr016.check'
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
  | 'a11y.lessonProgress'
  | 'a11y.selectedAnswer'
  | 'a11y.optionCorrect'
  | 'a11y.reviewProgress'
  | 'a11y.resultCorrect'
  | 'a11y.resultIncorrect'
  | 'a11y.lessonComplete';

const es: Record<CopyKey, string> = {
  'shared.loading': 'Cargando…',
  'shared.retry': 'Intentar de nuevo',
  'shared.back': 'Volver',
  'shared.continue': 'Continuar',
  'shared.a11y.loading': 'Cargando contenido',
  'shared.a11y.back': 'Volver',

  'state.004.refreshing': 'Actualizando…',
  'state.005.submitting': 'Enviando…',
  'state.025.allComplete': '¡Completaste todas las lecciones disponibles por ahora!',
  'state.040.firstTime': 'Tu camino empieza aquí. Da el primer paso con esta lección.',
  'state.043.noSelection': 'Elige una respuesta para revisarla.',
  'state.056.duplicateEmail': 'Si ya tienes una cuenta con este correo, inicia sesión.',
  'state.057.consentMissing':
    'Debes aceptar la Política de privacidad y los Términos de uso para continuar.',
  'state.059.submissionUnavailable': 'Completa los campos obligatorios para continuar.',
  'state.071.invalidCredentials':
    'No pudimos iniciar tu sesión con esos datos. Revísalos e inténtalo otra vez.',
  'state.071.answerNotRecorded': 'No se registró tu respuesta. Vuelve a tocar «Revisar respuesta».',
  'state.071.completionNotRecorded': 'No pudimos registrar tu lección completada. Inténtalo de nuevo.',
  'state.071.completionNotRecordedAnswersSaved':
    'No pudimos registrar tu lección completada. Tus respuestas siguen guardadas. Inténtalo de nuevo.',
  'state.071.registrationNotConfirmed':
    'No pudimos confirmar una cuenta con estos datos. Revisa tu correo y contraseña, o intenta iniciar sesión.',
  'state.072.outcomeUnknown':
    'Estamos verificando lo que pasó. No intentes enviarlo de nuevo todavía.',
  'state.072.stillChecking':
    'Todavía no podemos confirmar tu resultado. Lo revisaremos otra vez cuando vuelvas a abrir la app o recuperes la conexión.',
  'state.073.alreadyRecorded':
    'Esta respuesta ya estaba registrada. Te mostramos el resultado guardado.',
  'state.074.accountCreatedSessionUnavailable':
    'Tu cuenta quedó creada, pero no pudimos iniciar tu sesión. Inicia sesión para continuar.',
  'state.074.resultConfirmed': 'Confirmamos tu resultado. No necesitas hacer nada más.',
  'state.090.serverUnavailable': 'No podemos conectarnos en este momento. Inténtalo de nuevo.',
  'state.091.rateLimited':
    'Hubo demasiados intentos. Espera un momento antes de volver a intentarlo.',
  'state.093.lessonNotFound': 'No encontramos esta lección. Vuelve a tu camino de aprendizaje.',
  'state.094.genericError': 'Algo no salió como esperábamos. Inténtalo de nuevo o busca ayuda.',
  'state.105.offlineUnauthenticated':
    'Necesitas conexión para crear una cuenta o iniciar sesión.',
  'state.106.offlineReadOnly':
    'Sin conexión. Estás viendo tu progreso guardado más reciente. Necesitas conexión para empezar una lección.',
  'state.107.offlineWriteBlocked':
    'Necesitas conexión para continuar. No se envió ningún cambio.',
  'state.108.offlineLesson': 'Necesitas conexión para empezar o terminar una lección.',
  'state.109.reconnecting': 'Volviste a tener conexión. Estamos actualizando tu progreso…',
  'state.115.stale':
    'Estás viendo información anterior. Actualizaremos cuando haya conexión.',
  'state.117.pathUpdated': 'Tu camino se actualizó con tu progreso más reciente.',
  'state.118.pathUpToDate': 'Tu camino está al día.',
  'state.126.sessionExpired':
    'Tu sesión terminó para proteger tu información. Vuelve a iniciar sesión.',
  'state.127.sessionCorrupted':
    'No pudimos usar tu sesión guardada. Tu cuenta y tu progreso siguen intactos. Vuelve a iniciar sesión.',
  'state.132.privateStateCleared': 'Se quitó la información de la cuenta anterior.',
  'state.140.contentUnavailable': 'Esta lección no está disponible por ahora.',
  'state.141.versionChanged':
    'Esta lección se actualizó desde que la empezaste, así que este intento no puede continuar.',
  'state.142.missingTranslation': 'Esta lección aún no está disponible en este idioma.',
  'state.145.policyResourceUnavailable':
    'Todavía no podemos abrir este documento. Aún no está publicado.',
  'state.167.resumed': 'Continúas donde te quedaste. Tus respuestas enviadas se guardaron.',

  'scr001.title': 'Bienvenido a DineroQuest',
  'scr002.title': 'Elige tu idioma',
  'scr002.helper': 'Puedes cambiarlo después en Configuración.',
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
    'Al crear una cuenta, aceptas la Política de privacidad y los Términos de uso.',
  'scr006.title': 'Inicia sesión',
  'scr009.title': 'Tu camino de aprendizaje',
  'scr009.next': 'Continúa con tu siguiente lección',
  'scr009.empty': 'Aún no hay lecciones disponibles. Vuelve pronto.',
  'scr009.refresh': 'Actualizar',
  'scr009.openHint': 'Abre la lección',
  'scr009.status.completed': 'Completada',
  'scr009.status.recommended': 'Siguiente paso',
  'scr009.status.available': 'Disponible',
  'scr009.status.unavailable': 'No disponible en este idioma',
  'scr010.start': 'Comenzar lección',
  'scr010.rule': 'Cada respuesta usa 1 de energía; si fallas, usa 2. Las que falles vuelven al final.',
  'scr010.minutes.one': 'Alrededor de [minutes] minuto',
  'scr010.minutes.other': 'Unos [minutes] minutos',
  'scr010.questions.one': '[total] pregunta',
  'scr010.questions.other': '[total] preguntas',
  'scr011.submit': 'Revisar respuesta',
  'scr011.progress': 'Pregunta [current] de [total]',
  'scr012.correct': '¡Correcto!',
  'scr012.incorrect': 'No es correcto',
  'scr012.continue': 'Continuar',
  'scr013.title': '¿Salir de la lección?',
  'scr013.body':
    'Tus respuestas enviadas se guardarán. Lo que no hayas enviado no se guardará.',
  'scr013.leave': 'Salir de la lección',
  'scr013.stay': 'Seguir en la lección',
  'scr014.title': '¡Lección completada!',
  'scr014.next': 'Ver mi siguiente lección',
  // PENDING OWNER COPY APPROVAL — not reviewed (PENDING_COPY_KEYS).
  'scr014.xpEarned': '+[xp] XP',
  'scr014.xpEarnedA11y': 'Ganaste [xp] XP',
  // WORKING COPY — approved as working copy (DQ-DEC-024; BETA_WP4_CHECKPOINT.md).
  'tabs.learn': 'Aprender',
  'tabs.profile': 'Perfil',
  'profile.title': 'Perfil',
  'profile.edit': 'Editar perfil',
  'profile.settings': 'Configuración',
  'profile.xpTotal': '[xp] XP',
  'profile.xpTotalA11y': 'Tienes [xp] XP',
  'profile.xpNote': 'Los XP muestran tu progreso. No tienen valor en dinero.',
  'profileEdit.title': 'Editar perfil',
  'profileEdit.nameLabel': 'Tu nombre',
  'profileEdit.save': 'Guardar',
  'profileEdit.saved': 'Guardamos tus cambios.',
  'settings.title': 'Configuración',
  'settings.language': 'Idioma',
  'settings.policies': 'Privacidad y términos',
  'settings.signOut': 'Cerrar sesión',
  'settings.signingOut': 'Cerrando sesión…',
  'resource.title': 'Privacidad y términos',
  'resource.privacy': 'Política de privacidad',
  'resource.terms': 'Términos de uso',
  'resource.support': 'Soporte',
  'a11y.opensOutside': 'Se abre fuera de la app',
  'scr015.backToPath': 'Volver a mi camino',
  'scr011.reasked': 'Repasemos esta pregunta',
  'energy.a11y': 'Energía: [n] de [max]',
  'energy.outTitle': 'Te quedaste sin energía',
  'energy.outBody': 'La energía se recarga sola: 1 cada 30 minutos.',
  'energy.next': 'Siguiente energía en [minutes] min',
  'review.title': 'Hora de repasar',
  'review.body': 'Vamos con las que se te complicaron.',
  'review.start': 'Empezar repaso',
  'review.tag': 'Repaso',
  'energy.lowLabel': 'Poca energía',
  'energy.lowAnnounce': 'Te queda poca energía: [n] de 25.',
  'energy.emptyTitle': 'Sin energía por ahora',
  'energy.emptyNext': 'Podrás seguir en [minutes] min',
  'energy.emptyNextA11y': 'Podrás seguir en [minutes] minutos',
  'energy.emptyAction': 'Volver a mi camino',
  'energyInfo.title': 'Cómo funciona la energía',
  'energyInfo.status': 'Tienes [n] de 25.',
  'energyInfo.point1': 'Cada respuesta usa 1 de energía.',
  'energyInfo.point2': 'Si te equivocas, usa 1 más.',
  'energyInfo.point3': 'Recuperas 1 cada 30 minutos, hasta llegar a 25.',
  'energyInfo.point4': 'Las preguntas que falles vuelven al final para que las repases.',
  'energyInfo.point5': 'Mientras se recarga, tu progreso queda guardado.',
  'energyInfo.close': 'Entendido',
  'energyInfo.chipHint': 'Toca para ver cómo funciona la energía',
  'energy.costA11y': 'Usaste [n] de energía. Te quedan [left].',
  'energy.refilledMessage': '¡Ya tienes energía!',
  'energy.refilledAction': 'Seguir',
  'praise.2': '¡Exacto!',
  'praise.3': '¡Muy bien!',
  'praise.4': '¡Eso es!',
  'praise.5': '¡Buen trabajo!',
  'praise.reviewed': '¡Ahora sí!',
  'feedback.details': '¿Por qué?',
  'feedback.detailsHint': 'Muestra u oculta la explicación',
  'feedback.detailsClose': 'Entendido',
  'scr016.title': 'Verificando tu resultado',
  'scr016.body': 'Estamos confirmando si se registró tu lección.',
  'scr016.check': 'Comprobar de nuevo',
  'scr026.title': 'Necesitamos volver a intentarlo',

  'validation.required': 'Este campo es obligatorio.',
  'validation.invalidEmail': 'Escribe un correo electrónico válido.',
  'validation.passwordGuidance': 'Usa una contraseña segura que puedas recordar.',
  'validation.passwordTooShort': 'Usa al menos 8 caracteres.',
  'validation.displayNameTooLong': 'Usa 50 caracteres o menos.',
  'a11y.passwordShow': 'Mostrar contraseña',
  'a11y.passwordHide': 'Ocultar contraseña',
  'a11y.languageControl': 'Idioma de la aplicación',
  'a11y.lessonProgress': 'Progreso de la lección: [current] de [total]',
  'a11y.selectedAnswer': 'Respuesta seleccionada: [answer]',
  'a11y.optionCorrect': 'Respuesta correcta',
  'a11y.reviewProgress': 'Preguntas para repasar',
  'a11y.resultCorrect': 'Correcto.',
  'a11y.resultIncorrect': 'No es correcto. Respuesta correcta: [answer].',
  'a11y.lessonComplete': 'Lección completada.',
};

const en: Record<CopyKey, string> = {
  'shared.loading': 'Loading…',
  'shared.retry': 'Try again',
  'shared.back': 'Back',
  'shared.continue': 'Continue',
  'shared.a11y.loading': 'Loading content',
  'shared.a11y.back': 'Go back',

  'state.004.refreshing': 'Updating…',
  'state.005.submitting': 'Sending…',
  'state.025.allComplete': 'You’ve finished every lesson available for now!',
  'state.040.firstTime': 'Your path starts here. Take your first step with this lesson.',
  'state.043.noSelection': 'Choose an answer to check it.',
  'state.056.duplicateEmail': 'If you already have an account with this email, sign in.',
  'state.057.consentMissing': 'You need to accept the Privacy Policy and Terms of Use to continue.',
  'state.059.submissionUnavailable': 'Complete the required fields to continue.',
  'state.071.invalidCredentials':
    'We couldn’t sign you in with those details. Check them and try again.',
  'state.071.answerNotRecorded': 'Your answer wasn’t recorded. Tap “Check answer” again.',
  'state.071.completionNotRecorded': 'We couldn’t record your completed lesson. Try again.',
  'state.071.completionNotRecordedAnswersSaved':
    'We couldn’t record your completed lesson. Your answers are still saved. Try again.',
  'state.071.registrationNotConfirmed':
    'We couldn’t confirm an account with these details. Check your email and password, or try signing in.',
  'state.072.outcomeUnknown': 'We’re checking what happened. Don’t submit it again yet.',
  'state.072.stillChecking':
    'We still can’t confirm your result. We’ll check again when you reopen the app or your connection returns.',
  'state.073.alreadyRecorded': 'This answer was already recorded. Here is the saved result.',
  'state.074.accountCreatedSessionUnavailable':
    'Your account was created, but we couldn’t start your session. Sign in to continue.',
  'state.074.resultConfirmed': 'We confirmed your result. There’s nothing else you need to do.',
  'state.090.serverUnavailable': 'We can’t connect right now. Try again.',
  'state.091.rateLimited': 'There have been too many attempts. Wait a moment before trying again.',
  'state.093.lessonNotFound': 'We couldn’t find this lesson. Go back to your learning path.',
  'state.094.genericError': 'Something didn’t go as expected. Try again or get help.',
  'state.105.offlineUnauthenticated': 'You need a connection to create an account or sign in.',
  'state.106.offlineReadOnly':
    'You’re offline. You’re seeing your most recently saved progress. You need a connection to start a lesson.',
  'state.107.offlineWriteBlocked': 'You need a connection to continue. No changes were sent.',
  'state.108.offlineLesson': 'You need a connection to start or finish a lesson.',
  'state.109.reconnecting': 'You’re back online. We’re updating your progress…',
  'state.115.stale': 'You’re viewing earlier information. We’ll update when connected.',
  'state.117.pathUpdated': 'Your path was updated with your latest progress.',
  'state.118.pathUpToDate': 'Your path is up to date.',
  'state.126.sessionExpired': 'Your session ended to protect your information. Sign in again.',
  'state.127.sessionCorrupted':
    'We couldn’t use your saved session. Your account and progress are untouched. Sign in again.',
  'state.132.privateStateCleared': 'The previous account’s information was removed.',
  'state.140.contentUnavailable': 'This lesson isn’t available right now.',
  'state.141.versionChanged':
    'This lesson was updated since you started it, so this attempt can’t continue.',
  'state.142.missingTranslation': 'This lesson isn’t available in this language yet.',
  'state.145.policyResourceUnavailable': 'We can’t open this document yet. It isn’t published yet.',
  'state.167.resumed': 'You’re picking up where you left off. Your submitted answers were saved.',

  'scr001.title': 'Welcome to DineroQuest',
  'scr002.title': 'Choose your language',
  'scr002.helper': 'You can change it later in Settings.',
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
  'scr005.consent': 'By creating an account, you agree to the Privacy Policy and Terms of Use.',
  'scr006.title': 'Sign in',
  'scr009.title': 'Your learning path',
  'scr009.next': 'Continue with your next lesson',
  'scr009.empty': 'There are no lessons available yet. Check back soon.',
  'scr009.refresh': 'Refresh',
  'scr009.openHint': 'Opens the lesson',
  'scr009.status.completed': 'Completed',
  'scr009.status.recommended': 'Next step',
  'scr009.status.available': 'Available',
  'scr009.status.unavailable': 'Not available in this language',
  'scr010.start': 'Start lesson',
  'scr010.rule': 'Each answer uses 1 Energy; a miss uses 2. Missed questions return at the end.',
  'scr010.minutes.one': 'About [minutes] minute',
  'scr010.minutes.other': 'About [minutes] minutes',
  'scr010.questions.one': '[total] question',
  'scr010.questions.other': '[total] questions',
  'scr011.submit': 'Check answer',
  'scr011.progress': 'Question [current] of [total]',
  'scr012.correct': 'That’s right!',
  'scr012.incorrect': 'That’s not correct',
  'scr012.continue': 'Continue',
  'scr013.title': 'Leave the lesson?',
  'scr013.body':
    'Answers you submitted will be saved. Anything you haven’t submitted won’t be saved.',
  'scr013.leave': 'Leave lesson',
  'scr013.stay': 'Stay in the lesson',
  'scr014.title': 'Lesson complete!',
  'scr014.next': 'See my next lesson',
  // PENDING OWNER COPY APPROVAL — not reviewed (PENDING_COPY_KEYS).
  'scr014.xpEarned': '+[xp] XP',
  'scr014.xpEarnedA11y': 'You earned [xp] XP',
  // WORKING COPY — approved as working copy (DQ-DEC-024; BETA_WP4_CHECKPOINT.md).
  'tabs.learn': 'Learn',
  'tabs.profile': 'Profile',
  'profile.title': 'Profile',
  'profile.edit': 'Edit profile',
  'profile.settings': 'Settings',
  'profile.xpTotal': '[xp] XP',
  'profile.xpTotalA11y': 'You have [xp] XP',
  'profile.xpNote': 'XP shows your progress. It has no money value.',
  'profileEdit.title': 'Edit profile',
  'profileEdit.nameLabel': 'Your name',
  'profileEdit.save': 'Save',
  'profileEdit.saved': 'Your changes are saved.',
  'settings.title': 'Settings',
  'settings.language': 'Language',
  'settings.policies': 'Privacy and terms',
  'settings.signOut': 'Sign out',
  'settings.signingOut': 'Signing out…',
  'resource.title': 'Privacy and terms',
  'resource.privacy': 'Privacy Policy',
  'resource.terms': 'Terms of Use',
  'resource.support': 'Support',
  'a11y.opensOutside': 'Opens outside the app',
  'scr015.backToPath': 'Back to my path',
  'scr011.reasked': 'Let’s review this one',
  'energy.a11y': 'Energy: [n] of [max]',
  'energy.outTitle': 'You’re out of energy',
  'energy.outBody': 'Energy refills on its own: 1 every 30 minutes.',
  'energy.next': 'Next energy in [minutes] min',
  'review.title': 'Time to review',
  'review.body': 'Let’s go back to the ones you missed.',
  'review.start': 'Start review',
  'review.tag': 'Review',
  'energy.lowLabel': 'Low energy',
  'energy.lowAnnounce': 'You’re running low on energy: [n] of 25 remaining.',
  'energy.emptyTitle': 'Out of Energy for now',
  'energy.emptyNext': 'You can keep going in [minutes] min',
  'energy.emptyNextA11y': 'You can keep going in [minutes] minutes',
  'energy.emptyAction': 'Back to my path',
  'energyInfo.title': 'How Energy works',
  'energyInfo.status': 'You have [n] of 25.',
  'energyInfo.point1': 'Each answer uses 1 energy.',
  'energyInfo.point2': 'A mistake uses 1 more.',
  'energyInfo.point3': 'You get 1 back every 30 minutes, up to 25.',
  'energyInfo.point4': 'Questions you miss come back at the end so you can review them.',
  'energyInfo.point5': 'Your progress is saved while it recharges.',
  'energyInfo.close': 'Got it',
  'energyInfo.chipHint': 'Tap to see how energy works',
  'energy.costA11y': 'You used [n] energy. [left] left.',
  'energy.refilledMessage': 'Energy is back!',
  'energy.refilledAction': 'Keep going',
  'praise.2': 'Exactly!',
  'praise.3': 'Nicely done!',
  'praise.4': 'That’s it!',
  'praise.5': 'Good thinking!',
  'praise.reviewed': 'Got it this time!',
  'feedback.details': 'Why?',
  'feedback.detailsHint': 'Shows or hides the explanation',
  'feedback.detailsClose': 'Got it',
  'scr016.title': 'Checking your result',
  'scr016.body': 'We’re confirming whether your lesson was recorded.',
  'scr016.check': 'Check again',
  'scr026.title': 'We need to try that again',

  'validation.required': 'This field is required.',
  'validation.invalidEmail': 'Enter a valid email address.',
  'validation.passwordGuidance': 'Use a strong password you can remember.',
  'validation.passwordTooShort': 'Use at least 8 characters.',
  'validation.displayNameTooLong': 'Use 50 characters or fewer.',
  'a11y.passwordShow': 'Show password',
  'a11y.passwordHide': 'Hide password',
  'a11y.languageControl': 'App language',
  'a11y.lessonProgress': 'Lesson progress: [current] of [total]',
  'a11y.selectedAnswer': 'Selected answer: [answer]',
  'a11y.optionCorrect': 'Correct answer',
  'a11y.reviewProgress': 'Questions to review',
  'a11y.resultCorrect': 'Correct.',
  'a11y.resultIncorrect': 'That’s not correct. Correct answer: [answer].',
  'a11y.lessonComplete': 'Lesson complete.',
};

export const copyBundles: Record<Language, Record<CopyKey, string>> = { es, en };

/**
 * Strings in the build that the owner has NOT approved, even as working copy. A build for
 * external testers may not ship while this list is non-empty (`tests/unit/pending-copy.test.ts`).
 * Empty since `DQ-DEC-024`; a new learner-facing string joins it until the owner approves it.
 */
export const PENDING_COPY_KEYS: readonly CopyKey[] = [];

/**
 * Strings the owner approved as WORKING copy (`DQ-DEC-024`, 2026-11-09). They may ship to
 * internal builds; before external beta they still pass the bilingual copy review with the
 * lessons (`BETA_FAST_TRACK_PLAN.md` WP3c) and localization QA.
 */
export const WORKING_COPY_KEYS: readonly CopyKey[] = [
  'scr014.xpEarned',
  'scr014.xpEarnedA11y',
  'tabs.learn',
  'tabs.profile',
  'profile.title',
  'profile.edit',
  'profile.settings',
  'profile.xpTotal',
  'profile.xpTotalA11y',
  'profile.xpNote',
  'profileEdit.title',
  'profileEdit.nameLabel',
  'profileEdit.save',
  'profileEdit.saved',
  'settings.title',
  'settings.language',
  'settings.policies',
  'settings.signOut',
  'settings.signingOut',
  'resource.title',
  'resource.privacy',
  'resource.terms',
  'resource.support',
  'a11y.opensOutside',
  'scr002.helper',
];

/**
 * Consent and policy wording to review against the FINAL privacy policy and terms before
 * external beta (`DQ-DEC-024`; legal/privacy review OA-003, WP12). Working copy until then.
 */
export const LEGAL_REVIEW_COPY_KEYS: readonly CopyKey[] = [
  'scr005.consent',
  'state.057.consentMissing',
  'state.145.policyResourceUnavailable',
  'resource.privacy',
  'resource.terms',
];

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

/**
 * Fill the bracketed runtime variables in a resolved string.
 *
 * A token with no supplied value is left as written rather than blanked, so a missing
 * value is visible in QA instead of silently producing a sentence with a hole in it.
 */
export function fillCopy(template: string, values: Record<string, string | number>): string {
  return template.replace(/\[(\w+)\]/g, (whole: string, name: string) =>
    Object.prototype.hasOwnProperty.call(values, name) ? String(values[name]) : whole,
  );
}
