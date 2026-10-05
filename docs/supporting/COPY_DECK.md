# DineroQuest Copy Deck

**Version:** 1.3 · **Status:** DRAFT — NOT YET AUTHORITATIVE · **Updated:** 2026-10-05 (Polish Pass 03 checkpoint, `DQ-DEC-021`)  
DineroQuest is bilingual by design (`DQ-DEC-007`). Spanish and English are peer languages, written together from inception; neither is positioned as secondary, and Spanish is never a later translation layer. Each entry conveys the same learner meaning naturally in its own language, not as a literal phrase-by-phrase translation of the other. Bracketed values are runtime variables.

## Shared system copy

| Key / state | Español | English |
| --- | --- | --- |
| `DQ-STATE-003` loading | Cargando… | Loading… |
| `DQ-STATE-090` unavailable | No podemos conectarnos en este momento. Inténtalo de nuevo. | We can’t connect right now. Try again. |
| `DQ-STATE-107` offline write | Necesitas conexión para continuar. No se envió ningún cambio. | You need a connection to continue. No changes were sent. |
| `DQ-STATE-115` stale | Estás viendo información anterior. Actualizaremos cuando haya conexión. | You’re viewing earlier information. We’ll update when connected. |
| `DQ-STATE-072` uncertain | Estamos verificando lo que pasó. No intentes enviarlo de nuevo todavía. | We’re checking what happened. Don’t submit it again yet. |
| `DQ-STATE-126` session expired | Tu sesión terminó para proteger tu información. Vuelve a iniciar sesión. | Your session ended to protect your information. Sign in again. |
| `DQ-STATE-140` unavailable content | Esta lección no está disponible por ahora. | This lesson isn’t available right now. |
| `DQ-STATE-142` missing translation | Esta lección aún no está disponible en este idioma. | This lesson isn’t available in this language yet. |
| `DQ-STATE-094` generic error | Algo no salió como esperábamos. Inténtalo de nuevo o busca ayuda. | Something didn’t go as expected. Try again or get help. |
| Retry | Intentar de nuevo | Try again |
| Back | Volver | Back |
| Continue | Continuar | Continue |
| Close | Cerrar | Close |
| Cancel | Cancelar | Cancel |
| Accessibility loading label | Cargando contenido | Loading content |

## Screen copy

| Screen / Copy key | Español | English |
| --- | --- | --- |
| `DQ-SCR-001.title` | Bienvenido a DineroQuest | Welcome to DineroQuest |
| `DQ-SCR-002.title` | Elige tu idioma | Choose your language |
| `DQ-SCR-002.helper` — Product Owner, 2026-10-01: Slice 01 has no profile surface, so the helper names where the language can actually be changed | Puedes cambiarlo al crear tu cuenta. | You can change it when you create your account. |
| `DQ-SCR-002.es` / `.en` | Español / English | Español / English |
| `DQ-SCR-003.title` | Entiende el dinero en Estados Unidos, paso a paso. | Understand money in the U.S., one step at a time. |
| `DQ-SCR-003.body` | Lecciones cortas y prácticas para entender decisiones financieras cotidianas. | Short, practical lessons for everyday financial decisions. |
| `DQ-SCR-003.privacy` | No necesitamos acceso a tus cuentas bancarias para enseñarte. | We don’t need access to your bank accounts to teach you. |
| `DQ-SCR-004.title` | Empecemos | Let’s get started |
| `DQ-SCR-004.register` / `.signin` | Crear cuenta / Iniciar sesión | Create account / Sign in |
| `DQ-SCR-005.title` | Crea tu cuenta | Create your account |
| `DQ-SCR-005.name` / `.email` / `.password` | Nombre / Correo electrónico / Contraseña | Name / Email / Password |
| `DQ-SCR-005.consent` | Al crear una cuenta, aceptas la Política de privacidad y los Términos. | By creating an account, you agree to the Privacy Policy and Terms. |
| `DQ-SCR-006.title` | Inicia sesión | Sign in |
| `DQ-SCR-006.forgot` | ¿Olvidaste tu contraseña? | Forgot your password? |
| `DQ-SCR-007.title` | Restablece tu contraseña | Reset your password |
| `DQ-SCR-007.body` | Te enviaremos un enlace si podemos encontrar una cuenta con ese correo. | We’ll send a link if we can find an account with that email. |
| `DQ-SCR-008.title` | Crea una nueva contraseña | Create a new password |
| `DQ-SCR-009.title` | Tu camino de aprendizaje | Your learning path |
| `DQ-SCR-009.next` | Continúa con tu siguiente lección | Continue with your next lesson |
| `DQ-SCR-009.empty` | Aún no hay lecciones disponibles. Vuelve pronto. | There are no lessons available yet. Check back soon. |
| `DQ-SCR-010.start` | Comenzar lección | Start lesson |
| `DQ-SCR-010.rule` — the energy rule (`DQ-DEC-015`; replaces the one-mistake rule, approved 2026-10-01) | Cada respuesta usa 1 de energía; si fallas, usa 2. Las que falles vuelven al final. | Each answer uses 1 Energy; a miss uses 2. Missed questions return at the end. |
| `DQ-SCR-011.submit` | Revisar respuesta | Check answer |
| `DQ-SCR-011.progress` | Pregunta [current] de [total] | Question [current] of [total] |
| `DQ-SCR-012.correct` | ¡Correcto! | That’s right! |
| `DQ-SCR-012.incorrect` | No es correcto | That’s not correct (owner, 2026-10-03; was "Not quite", which can imply a near miss) |
| `DQ-SCR-012.continue` | Continuar | Continue |
| `DQ-SCR-013.title` | ¿Salir de la lección? | Leave the lesson? |
| `DQ-SCR-013.body` | Tus respuestas enviadas se guardarán. Lo que no hayas enviado no se guardará. | Answers you submitted will be saved. Anything you haven’t submitted won’t be saved. |
| `DQ-SCR-013.leave` — also the accessibility label of the ✕ exit control on `DQ-SCR-011` (Step 7, `DQ-DEC-012`) | Salir de la lección | Leave lesson |
| `DQ-SCR-014.title` | ¡Lección completada! | Lesson complete! |
| `DQ-SCR-014.body` — **RETIRED** in v1.3 (Polish Pass 03, checkpoint C3) | ~~Respondiste correctamente todas las preguntas.~~ | ~~You answered every question correctly.~~ |
| `DQ-SCR-014.next` | Ver mi siguiente lección | See my next lesson |
| `DQ-SCR-015.*` — **retired with `DQ-SCR-015` (`DQ-DEC-015`)**; kept below as history, not used. `DQ-SCR-015.backToPath` is still used by `DQ-SCR-016`. | — | — |
| `DQ-SCR-015.title` | Este intento terminó | This attempt has ended |
| `DQ-SCR-015.body` — shown only when one or more answers were correct (Product Owner, 2026-09-30); with zero correct the score line alone carries the retry invitation | Ya viste la explicación. Puedes empezar de nuevo cuando quieras. | You’ve seen the explanation. You can start again whenever you’re ready. |
| `DQ-SCR-015.retry` | Intentar de nuevo | Try again |
| `DQ-SCR-016.title` | Verificando tu resultado | Checking your result |
| `DQ-SCR-016.body` | Estamos confirmando si se registró tu lección. | We’re confirming whether your lesson was recorded. |
| `DQ-SCR-017.title` | Tu perfil | Your profile |
| `DQ-SCR-017.streak` | [count] días de aprendizaje | [count] learning days |
| `DQ-SCR-018.title` | Editar perfil | Edit profile |
| `DQ-SCR-019.title` | Configuración y privacidad | Settings and privacy |
| `DQ-SCR-019.delete` | Eliminar cuenta | Delete account |
| `DQ-SCR-020.title` | Ayuda y políticas | Help and policies |
| `DQ-SCR-020.support` | Contactar soporte | Contact support |
| `DQ-SCR-021.title` | Eliminar tu cuenta | Delete your account |
| `DQ-SCR-021.body` | Esta acción elimina permanentemente tu cuenta y tu progreso. No se puede deshacer. | This permanently deletes your account and progress. It can’t be undone. |
| `DQ-SCR-021.confirm` | Eliminar mi cuenta | Delete my account |
| `DQ-SCR-022.title` | ¿Cerrar sesión? | Sign out? |
| `DQ-SCR-022.body` | Puedes volver a iniciar sesión cuando quieras. | You can sign in again whenever you want. |
| `DQ-SCR-023.title` | Enviar comentarios | Send feedback |
| `DQ-SCR-023.warning` | No incluyas contraseñas, números de cuenta ni otra información financiera sensible. | Don’t include passwords, account numbers, or other sensitive financial information. |
| `DQ-SCR-024.offline` | Sin conexión | Offline |
| `DQ-SCR-025.title` | Tu sesión terminó | Your session ended |
| `DQ-SCR-026.title` | Necesitamos volver a intentarlo | We need to try that again |

## Validation, feedback, and accessibility labels

| Key | Español | English |
| --- | --- | --- |
| Required field | Este campo es obligatorio. | This field is required. |
| Invalid email | Escribe un correo electrónico válido. | Enter a valid email address. |
| Password guidance | Usa una contraseña segura que puedas recordar. | Use a strong password you can remember. |
| Password visibility | Mostrar contraseña / Ocultar contraseña | Show password / Hide password |
| Language control label | Idioma de la aplicación | App language |
| Back control label | Volver | Go back |
| Lesson progress label | Progreso de la lección: [current] de [total] | Lesson progress: [current] of [total] |
| Selected answer | Respuesta seleccionada: [answer] | Selected answer: [answer] |
| Revealed correct option (`a11y.optionCorrect`, `DQ-DEC-013`) — spoken after the option text; Claude Code wording, pending the owner's confirmation | Respuesta correcta | Correct answer |
| Correct result announcement | Correcto. [explanation] | Correct. [explanation] |
| Incorrect result announcement | Respuesta no correcta. [explanation] | Not correct. [explanation] |
| Completion announcement | Lección completada. | Lesson complete. |
| Destructive confirmation warning | Esta acción no se puede deshacer. | This action can’t be undone. |

## Proposed additions — Slice 01 Step 3 · PENDING OWNER APPROVAL

These entries were written by Claude Code during Slice 01 Step 3 because the
surfaces that step implements (`DQ-SCR-001`–`DQ-SCR-006`) require states this
deck did not yet cover. **They have had no bilingual or content review by a
named human** (`DQ-CAP-038`; `DQ-DEC-006` names Hector Davila as the reviewer).
They are written as peer-language pairs rather than translations of one another,
per `DQ-DEC-007`, but that intent is not a substitute for review. The whole deck
remains `DRAFT — NOT YET AUTHORITATIVE`; nothing here is approved copy.

| Key / state | Español | English |
| --- | --- | --- |
| `DQ-STATE-005` submitting | Enviando… | Sending… |
| `DQ-STATE-056` duplicate email | Si ya tienes una cuenta con este correo, inicia sesión. | If you already have an account with this email, sign in. |
| `DQ-STATE-057` consent missing | Debes aceptar la Política de privacidad y los Términos para continuar. | You need to accept the Privacy Policy and Terms to continue. |
| `DQ-STATE-059` submission unavailable | Completa los campos obligatorios para continuar. | Complete the required fields to continue. |
| `DQ-STATE-071` invalid credentials | No pudimos iniciar tu sesión con esos datos. Revísalos e inténtalo otra vez. | We couldn’t sign you in with those details. Check them and try again. |
| `DQ-STATE-074` account created, session unavailable | Tu cuenta quedó creada, pero no pudimos iniciar tu sesión. Inicia sesión para continuar. | Your account was created, but we couldn’t start your session. Sign in to continue. |
| `DQ-STATE-091` rate limited | Hubo demasiados intentos. Espera un momento antes de volver a intentarlo. | There have been too many attempts. Wait a moment before trying again. |
| `DQ-STATE-105` offline unauthenticated | Necesitas conexión para crear una cuenta o iniciar sesión. | You need a connection to create an account or sign in. |
| `DQ-STATE-127` corrupted session | No pudimos usar tu sesión guardada. Tu cuenta y tu progreso siguen intactos. Vuelve a iniciar sesión. | We couldn’t use your saved session. Your account and progress are untouched. Sign in again. |
| `DQ-STATE-132` private state cleared (announcement) | Se quitó la información de la cuenta anterior. | The previous account’s information was removed. |
| `DQ-STATE-145` policy resource unavailable | Todavía no podemos abrir este documento. Aún no está publicado. | We can’t open this document yet. It isn’t published yet. |
| Password too short | Usa al menos 8 caracteres. | Use at least 8 characters. |
| Name too long | Usa 50 caracteres o menos. | Use 50 characters or fewer. |
| `DQ-SCR-003.boundary` | DineroQuest explica cómo funciona el dinero en Estados Unidos. No damos consejos financieros personalizados. | DineroQuest explains how money works in the U.S. We don’t give individualized financial advice. |
| `DQ-SCR-003.bilingual` | Puedes aprender en español o en inglés. | You can learn in Spanish or in English. |

### Development-only strings — REMOVED in Slice 01 Step 5

`dev.pathPlaceholder.title` and `dev.pathPlaceholder.body` labelled the Step 3
placeholder for the learning path. `DQ-SCR-009` was implemented in Step 5 and
both strings were removed from the build, as this section required. They were
never translated for learners and are not to be reused.

## Proposed additions — Slice 01 Step 5 · PENDING OWNER APPROVAL

These entries were written by Claude Code during Slice 01 Step 5 because the
path and lesson surfaces (`DQ-SCR-009`–`DQ-SCR-016`) require states the main
tables above do not cover. The main-table entries for `DQ-SCR-009`–`016`, the
lesson accessibility labels, and `DQ-STATE-115`/`140`/`142` are used verbatim.
**The entries below have had no bilingual or content review by a named human**
(`DQ-CAP-038`; `DQ-DEC-006` names Hector Davila as the reviewer). They are
written as peer-language pairs, per `DQ-DEC-007`. Bracketed values are runtime
variables.

**Product Owner copy decisions, 2026-09-29.** Hector Davila decided the entries
marked ¹ with the exact wording shown, and set rules for the entries marked ²,
whose wording Claude Code wrote to carry those rules out and which still need the
owner's confirmation. `DQ-SCR-012.incorrect` and `DQ-SCR-015.title` in the main
table above were changed under the same decisions (²: "Casi / Close" replaced so
the feedback stays true when an answer was far off; "pause" removed because an
ended attempt cannot resume). The unused `Cancel` entry was removed. These are
product copy decisions, not bilingual or financial-content review: that review
remains outstanding under `OA-004`.

**Product Owner copy decisions, 2026-09-30.** Hector Davila confirmed the Claude
Code wording of every entry marked ², in the table below and in the main table above
(`DQ-SCR-012.incorrect`, `DQ-SCR-015.title`); they no longer await the owner's
confirmation. He approved the three `DQ-AI-012` entries below as written, and
ruled that `DQ-SCR-015.body` is not shown when the attempt ended with zero
correct, because the zero-correct score line already invites a retry. The
`DQ-AI-011` registration entry below was not part of these decisions and remains
pending. As on 2026-09-29, none of this is bilingual or financial-content review;
`OA-004` remains outstanding.

| Key / state | Español | English |
| --- | --- | --- |
| `DQ-STATE-004` refreshing | Actualizando… | Updating… |
| `DQ-STATE-025` all available content complete ¹ | ¡Completaste todas las lecciones disponibles por ahora! | You’ve finished every lesson available for now! |
| `DQ-STATE-040` first-time learner ¹ | Tu camino empieza aquí. Da el primer paso con esta lección. | Your path starts here. Take your first step with this lesson. |
| `DQ-STATE-043` no selection (reason on the disabled submit control) | Elige una respuesta para revisarla. | Choose an answer to check it. |
| `DQ-STATE-071` answer not recorded ² — shown only after an authoritative check confirms it was not recorded | No se registró tu respuesta. Vuelve a tocar «Revisar respuesta». | Your answer wasn’t recorded. Tap “Check answer” again. |
| `DQ-STATE-071` completion not recorded ² — definite failure; nothing claimed about the answers | No pudimos registrar tu lección completada. Inténtalo de nuevo. | We couldn’t record your completed lesson. Try again. |
| `DQ-STATE-071` completion not recorded, answers confirmed ² — only after `get_attempt_status` read every answer as recorded | No pudimos registrar tu lección completada. Tus respuestas siguen guardadas. Inténtalo de nuevo. | We couldn’t record your completed lesson. Your answers are still saved. Try again. |
| `DQ-STATE-072` still unresolved | Todavía no podemos confirmar tu resultado. Lo revisaremos otra vez cuando vuelvas a abrir la app o recuperes la conexión. | We still can’t confirm your result. We’ll check again when you reopen the app or your connection returns. |
| `DQ-STATE-073` answer already recorded | Esta respuesta ya estaba registrada. Te mostramos el resultado guardado. | This answer was already recorded. Here is the saved result. |
| `DQ-STATE-074` result confirmed | Confirmamos tu resultado. No necesitas hacer nada más. | We confirmed your result. There’s nothing else you need to do. |
| `DQ-STATE-093` lesson not found | No encontramos esta lección. Vuelve a tu camino de aprendizaje. | We couldn’t find this lesson. Go back to your learning path. |
| `DQ-STATE-106` offline read-only ² | Sin conexión. Estás viendo tu progreso guardado más reciente. Necesitas conexión para empezar una lección. | You’re offline. You’re seeing your most recently saved progress. You need a connection to start a lesson. |
| `DQ-STATE-108` offline lesson prohibited | Necesitas conexión para empezar o terminar una lección. | You need a connection to start or finish a lesson. |
| `DQ-STATE-141` content version changed ² | Esta lección se actualizó desde que la empezaste, así que este intento no puede continuar. | This lesson was updated since you started it, so this attempt can’t continue. |
| `DQ-STATE-167` resumed attempt | Continúas donde te quedaste. Tus respuestas enviadas se guardaron. | You’re picking up where you left off. Your submitted answers were saved. |
| `DQ-SCR-009.refresh` | Actualizar | Refresh |
| `DQ-SCR-009.openHint` (accessibility hint) | Abre la lección | Opens the lesson |
| `DQ-SCR-009.status.completed` | Completada | Completed |
| `DQ-SCR-009.status.recommended` | Siguiente paso | Next step |
| `DQ-SCR-009.status.available` | Disponible | Available |
| `DQ-SCR-009.status.unavailable` | No disponible en este idioma | Not available in this language |
| `DQ-SCR-010.minutes` — one ² | Alrededor de [minutes] minuto | About [minutes] minute |
| `DQ-SCR-010.minutes` — other | Unos [minutes] minutos | About [minutes] minutes |
| `DQ-SCR-010.questions` — one ² | [total] pregunta | [total] question |
| `DQ-SCR-010.questions` — other | [total] preguntas | [total] questions |
| `DQ-SCR-013.stay` | Seguir en la lección | Stay in the lesson |
| `DQ-SCR-015.score` (`DQ-FLOW-013`: say what the learner got right) — one or more correct | Respondiste bien [correct] de [total] preguntas. | You answered [correct] of [total] questions correctly. |
| `DQ-SCR-015.score` — zero correct ¹ | Esta vez terminó en la primera pregunta. Puedes intentarlo de nuevo. | This attempt ended on the first question. You can try again. |
| `DQ-SCR-015.backToPath` | Volver a mi camino | Back to my path |
| `DQ-SCR-016.check` | Comprobar de nuevo | Check again |

## Addition — registration uncertainty (`DQ-AI-011`) · APPROVED BY THE PRODUCT OWNER, 2026-10-01

Written by Claude Code for the uncertain account-creation recovery on
`DQ-SCR-005`. Shown only after the account check (a sign-in with the details
still in the form) found no account those details open. Deliberately neutral: it
does not say an account was created, and it does not say whether the email
address has an account. No bilingual or content review by a named human.
The registration surface's check action reuses `DQ-SCR-016.check`.

| Key / state | Español | English |
| --- | --- | --- |
| `DQ-STATE-071` registration not confirmed — revised 2026-10-01: "try creating it again" led to a duplicate-account error when the address already had an account | No pudimos confirmar una cuenta con estos datos. Revisa tu correo y contraseña, o intenta iniciar sesión. | We couldn’t confirm an account with these details. Check your email and password, or try signing in. |

## Additions — Slice 01 Step 6 (`DQ-AI-012`) · APPROVED BY THE PRODUCT OWNER, 2026-09-30

Written by Claude Code for three required states of `DQ-SCR-009` that had no entry;
approved as written by Hector Davila on 2026-09-30. No bilingual or content review
by a named human; `OA-004` remains outstanding.
Every other Step 6 treatment reuses existing entries: loading uses `DQ-STATE-003`
and its accessibility label; offline reconciliation on `DQ-SCR-016` uses
`DQ-STATE-108`; field-error announcements read each field's existing label and
validation message; the attempt-ended announcement reads `DQ-SCR-015.title` and
`DQ-SCR-015.score`.

| Key / state | Español | English |
| --- | --- | --- |
| `DQ-STATE-109` reconnection and reconciliation — shown on the path while the pending-result check and the path re-read run after the connection returns | Volviste a tener conexión. Estamos actualizando tu progreso… | You’re back online. We’re updating your progress… |
| `DQ-STATE-117` updated after refresh (also `DQ-STATE-119`) — shown when a refresh changed what the path shows, e.g. a lesson completed on another device | Tu camino se actualizó con tu progreso más reciente. | Your path was updated with your latest progress. |
| `DQ-STATE-118` unchanged after refresh — shown only after a refresh the learner asked for | Tu camino está al día. | Your path is up to date. |

## Additions — energy (`DQ-DEC-015`) · APPROVED BY THE PRODUCT OWNER, 2026-10-01

Approved with the scope-change record (`SCOPE_CHANGE_DQ-DEC-015_ENERGY.md`, "Copy"). Bilingual review under `OA-004` remains outstanding.

| Key / state | Español | English |
| --- | --- | --- |
| `energy.a11y` — `DQ-STATE-195`, accessibility label of the meter | Energía: [n] de 25 | Energy: [n] of 25 |
| `energy.outTitle` — `DQ-STATE-196` title; also the reason start or check is unavailable | Te quedaste sin energía | You’re out of energy |
| `energy.outBody` — `DQ-STATE-196` | La energía se recarga sola: 1 cada 30 minutos. | Energy refills on its own: 1 every 30 minutes. |
| `energy.next` — `DQ-STATE-196`, the only countdown (`09` section 5) | Siguiente energía en [minutes] min | Next energy in [minutes] min |
| ~~`energy.refilled`~~ — retired 2026-10-02 (`DQ-DEC-020`); `energy.refilledMessage` is shown and announced | — | — |
| `scr011.reasked` — `DQ-STATE-198`, above a re-asked prompt | Repasemos esta pregunta | Let’s review this one |

The energy symbol in the meter is a placeholder, not copy; the glyph awaits design review (`OWNER_ACTIONS.md` OA-008).

## Additions — Polish Pass 01 (`DQ-DEC-018` D8) · APPROVED BY THE PRODUCT OWNER, 2026-10-01

Drafted in `POLISH_PASS_01_CHECKPOINTS.md` Part 2; the owner's edits are applied verbatim. Bilingual review under `OA-004` remains outstanding.

| Key / state | Español | English |
| --- | --- | --- |
| `review.title` — review card, `DQ-STATE-198` | Hora de repasar | Time to review |
| `review.body` | Vamos con las que se te complicaron. | Let’s go back to the ones you missed. |
| `review.start` | Empezar repaso | Start review |
| `review.tag` — the header label during review, in place of the question counter (Polish Pass 02); each returning prompt is still read with `scr011.reasked` | Repaso | Review |
| `energy.lowLabel` — chip at ≤ 5 | Poca energía | Low energy |
| `energy.lowAnnounce` — announced once on crossing into low | Te queda poca energía: [n] de 25. | You’re running low on energy: [n] of 25 remaining. |
| `energy.emptyTitle` — zero-energy state; replaces `energy.outTitle` as the visible title (revised in v1.3, checkpoint C1) | Sin energía por ahora | Out of Energy for now |
| `energy.emptyBody` — **RETIRED** in v1.3 (`DQ-DEC-021` D1); the rule is `energyInfo.point3`, the reassurance `energyInfo.point5` | ~~Recuperas 1 punto de energía cada 30 minutos. Tu progreso está guardado.~~ | ~~You regain 1 Energy every 30 minutes. Your progress is saved.~~ |
| `energy.nextA11y` — the ring's screen-reader text (`energy.next` stays the visible caption). Not drawn since v1.3: the zero-energy state uses `energy.emptyNextA11y`; kept in the table, not retired by the checkpoint | Siguiente energía en [minutes] minutos | Next energy in [minutes] minutes |
| `energy.emptyAction` | Volver a mi camino | Back to my path |
| `energyInfo.title` — explainer sheet (D7) | Cómo funciona la energía | How Energy works |
| `energyInfo.status` | Tienes [n] de 25. | You have [n] of 25. |
| `energyInfo.point1` | Cada respuesta usa 1 de energía. | Each answer uses 1 energy. |
| `energyInfo.point2` | Si te equivocas, usa 1 más. | A mistake uses 1 more. |
| `energyInfo.point3` | Recuperas 1 cada 30 minutos, hasta llegar a 25. | You get 1 back every 30 minutes, up to 25. |
| `energyInfo.point4` | Las preguntas que falles vuelven al final para que las repases. | Questions you miss come back at the end so you can review them. |
| `energyInfo.close` | Entendido | Got it |
| `energyInfo.chipHint` — the chip's accessibility hint | Toca para ver cómo funciona la energía | Tap to see how energy works |
| ~~`energy.cost`~~ — retired 2026-10-02 (`DQ-DEC-019` (1)): no visible energy cost | — | — |
| `energy.costA11y` — announced once, after the result | Usaste [n] de energía. Te quedan [left]. | You used [n] energy. [left] left. |
| `energy.refilledMessage` — refill banner, shown and announced | ¡Ya tienes energía! | Energy is back! |
| `energy.refilledAction` | Seguir | Keep going |
| `praise.1` (= `scr012.correct`) … `praise.5` — correct heading, rotated by question position | ¡Correcto! · ¡Exacto! · ¡Muy bien! · ¡Eso es! · ¡Buen trabajo! | That’s right! · Exactly! · Nicely done! · That’s it! · Good thinking! |
| `praise.reviewed` — a returning question answered correctly | ¡Ahora sí! | Got it this time! |
| `feedback.correctAnswer` — on a miss. **RETIRED** in v1.3 (`DQ-DEC-021` D3): the revealed option shows the answer; `a11y.resultIncorrect` still says it | ~~Respuesta correcta: [answer]~~ | ~~Correct answer: [answer]~~ |

`energy.outTitle` and `energy.outBody` stay: the first as the reason on an unavailable control, the second as a screen-reader announcement. Rows revised by the Polish Pass 02 checkpoint show the approved v1.2 wording.

## Additions and revisions — Polish Pass 02 (`DQ-DEC-020`) · APPROVED BY THE PRODUCT OWNER, 2026-10-02

Drafted in `POLISH_PASS_02_CHECKPOINTS.md` section 2; the owner's final strings are applied verbatim (typographic apostrophes kept as elsewhere in this deck). Bilingual review under `OA-004` remains outstanding.

| Key / state | Español | English |
| --- | --- | --- |
| `feedback.details` — the details control on the feedback sheet, and the explanation sheet's title | ¿Por qué? | Why? |
| `feedback.detailsHint` — its accessibility hint | Muestra u oculta la explicación | Shows or hides the explanation |
| `feedback.detailsClose` — closes the explanation sheet; the approved `energyInfo.close` wording | Entendido | Got it |
| `a11y.resultCorrect` — announced once after a correct answer | Correcto. | Correct. |
| `a11y.resultIncorrect` — announced once after a miss; the explanation is not announced (`DQ-DEC-020`) | No es correcto. Respuesta correcta: [answer]. | That’s not correct. Correct answer: [answer]. |
| `a11y.reviewProgress` — the review label's screen-reader text | Preguntas para repasar | Questions to review |

Revised in place above: `DQ-SCR-010.rule`, `DQ-SCR-012.incorrect`, `review.body`, `energy.emptyBody` (English), `energy.refilledMessage`. Retired: `energy.cost`, `energy.refilled`. Not changed, at the owner's direction: `state.040.firstTime`.

**Style rule (`DQ-DEC-019` (5)), from 2026-10-02.** Learner-facing copy uses no em dashes and no verbose or AI-sounding phrasing; it is concise and intentional, written for a consumer learning product. A unit test fails if any string in either language contains an em dash.

## Additions and revisions — Polish Pass 03 (`DQ-DEC-021`) · APPROVED BY THE PRODUCT OWNER, 2026-10-05

Drafted in `POLISH_PASS_03_CHECKPOINTS.md`; C1 as edited by the owner, C2–C5 as recommended. Bilingual review under `OA-004` remains outstanding.

| Key / state | Español | English |
| --- | --- | --- |
| `energy.emptyNext` — zero-energy state, the time line (full and compact) | Podrás seguir en [minutes] min | You can keep going in [minutes] min |
| `energy.emptyNextA11y` — its screen-reader text, in full words | Podrás seguir en [minutes] minutos | You can keep going in [minutes] minutes |
| `energyInfo.point5` — the energy explainer, after the four rules | Mientras se recarga, tu progreso queda guardado. | Your progress is saved while it recharges. |

Revised in place above: `energy.emptyTitle`. Retired: `energy.emptyBody`, `feedback.correctAnswer`, `DQ-SCR-014.body`. Reused without change: `scr011.reasked`, now also shown in the review band above a returning prompt (C2); `praise.reviewed`, now shown with the review mark (C4).

## Copy governance

Every use must link to the associated `DQ-SCR-###` / `DQ-STATE-###` entry in `10_DESIGN_HANDOFF.md`. Financial lesson prompts, answer choices, explanations, and localized terms require content review under DQ-CAP-038 before they enter a build. No machine-only translation is production-ready.
