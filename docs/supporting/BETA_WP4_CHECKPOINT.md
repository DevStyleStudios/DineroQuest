# WP4 Checkpoint — Account surfaces (navigation, layout, copy)

**Status:** N and C2 DECIDED (`DQ-DEC-023`): two tabs, and "Términos de uso" / "Terms of use". The copy table (C1) is **not yet approved**; working copy may be built only as listed in `PENDING_COPY_KEYS`. Earlier status: PROPOSED — Prepared by Claude Code (`DQ-AI-025`) under `DQ-DEC-022`.
Nothing here is implemented; learner-facing copy goes through this checkpoint first, as in Polish Passes 02–03.
**Scope:** `BETA_FAST_TRACK_PLAN.md` WP4 — `DQ-FLOW-007` sign-out, `DQ-FLOW-016` profile, `DQ-FLOW-017` policies and
support; `DQ-SCR-017` Profile, `018` Edit profile, `019` Settings, `020` Resource, `022` Sign-out. Account deletion
(`DQ-SCR-021`), password recovery, and the support form come in WP7–WP9 with their own copy.

## N. Navigation — one decision

| Option | What it is | For | Against |
| --- | --- | --- | --- |
| **N1. Two tabs, Learn and Profile** (recommended) | The tab bar `06` section 6.1 already specifies, shown for the first time; Settings opens from Profile | Canonical; the route tree and guard are already built for it (`app/(tabs)/_layout.tsx` hides the bar only because of `DQ-DEC-006`); a learner finds the account the way most apps work | A visible bar is a new piece of chrome during the lesson-loop-only gate C; it is hidden inside a lesson |
| N2. A profile button in the path's top bar | Learn stays the only tab; a person icon in the leading slot opens Profile | Smallest visual change | Departs from `06` section 6.1 (needs a recorded deviation); the top bar's trailing slot already holds the energy chip |

## L. Layout (both options)

- **Profile (`DQ-SCR-017`):** display name as the heading; the XP total once WP6 lands (no placeholder before
  it); rows **Edit profile** and **Settings**. No stats beyond what exists; no streak (deferred).
- **Edit profile (`DQ-SCR-018`):** one field, the display name, with the registration rules (same length limits);
  Save; keyboard-aware; no time-zone control.
- **Settings (`DQ-SCR-019`):** Language (Español / English, applied at once and saved to the profile); Privacy and
  terms (opens the resource list); Help and feedback (WP9; hidden until then); **Sign out**, visually separated.
  Delete account joins the separated group in WP7.
- **Resource (`DQ-SCR-020`):** Privacy policy, Terms of use, Support; each opens outside the app and is announced
  as such; while a URL is not configured it shows the existing `DQ-STATE-145` line instead of a broken link.
- **Sign-out (`DQ-SCR-022`):** no confirmation (`DQ-FLOW-007`); a pending state on the button; on success the
  navigation resets to the welcome screen. Uses the existing `AuthSessionProvider.signOut`, which already clears
  the query cache and account-bound storage.

## C. Copy (proposed)

| Key | Español | English | Note |
| --- | --- | --- | --- |
| `tabs.learn` | Aprender | Learn | N1 only |
| `tabs.profile` | Perfil | Profile | N1 only; N2 uses it as the button's label |
| `profile.title` | Perfil | Profile | |
| `profile.edit` | Editar perfil | Edit profile | |
| `profile.settings` | Configuración | Settings | |
| `profileEdit.title` | Editar perfil | Edit profile | |
| `profileEdit.nameLabel` | Tu nombre | Your name | Same rules as registration |
| `profileEdit.save` | Guardar | Save | |
| `profileEdit.saved` | Guardamos tus cambios. | Your changes are saved. | Announced once |
| `settings.title` | Configuración | Settings | |
| `settings.language` | Idioma | Language | Value shown as `scr002.option.es` / `.en` |
| `settings.policies` | Privacidad y términos | Privacy and terms | |
| `settings.support` | Ayuda y comentarios | Help and feedback | Shown from WP9 |
| `settings.signOut` | Cerrar sesión | Sign out | |
| `settings.signingOut` | Cerrando sesión… | Signing out… | Pending state |
| `resource.title` | Privacidad y términos | Privacy and terms | |
| `resource.privacy` | Política de privacidad | Privacy policy | Matches the registration wording |
| `resource.terms` | Términos de uso | Terms of use | C2 decided |
| `resource.support` | Soporte | Support | |
| `a11y.opensOutside` | Se abre fuera de la app | Opens outside the app | Screen-reader hint on each resource row |
| `state.057.consentMissing` (revised, C2) | Debes aceptar la Política de privacidad y los Términos de uso para continuar. | You need to accept the Privacy Policy and Terms of use to continue. | Was "…y los Términos…" / "…and Terms…" |
| `scr005.consent` (revised, C2) | Al crear una cuenta, aceptas la Política de privacidad y los Términos de uso. | By creating an account, you agree to the Privacy Policy and Terms of use. | Was "…y los Términos." / "…and Terms."; see question C3 |
| `profile.xpTotal` | [xp] XP | [xp] XP | Added with the XP decision (`DQ-DEC-023`); number and unit |
| `profile.xpTotalA11y` | Tienes [xp] XP | You have [xp] XP | Spoken form |
| `profile.xpNote` | Los XP muestran tu progreso. No tienen valor en dinero. | XP shows your progress. It has no money value. | `DQ-CAP-024` criterion 4 |
| `scr014.xpEarned` | +[xp] XP | +[xp] XP | Completion screen (`BETA_XP_SPEC.md`) |
| `scr014.xpEarnedA11y` | Ganaste [xp] XP | You earned [xp] XP | Spoken form |
| `scr002.helper` (revised) | Puedes cambiarlo después en Configuración. | You can change it later in Settings. | Currently "…al crear tu cuenta" / "…when you create your account", which stops being true |

## Questions for the owner

- ~~**N.**~~ Decided: N1, two tabs (`DQ-DEC-023`).
- **C1.** Approve the copy table as written, or edit it.
- ~~**C2.**~~ Decided: "Términos de uso" / "Terms of use" everywhere (`DQ-DEC-023`).
- **C3.** In running English text, "the Privacy Policy and Terms of use" mixes capitalisation. Keep "Terms of use"
  exactly as decided, or capitalise it as a title in sentences ("Terms of Use")?

## Acceptance (gate A, automated)

Sign-out reaches the welcome screen and no protected route is reachable after it (component and E2E); the
previous account's data never renders for the next account (`DQ-STATE-128`, existing tests extended); a name or
language edit persists across relaunch; resource rows announce that they open outside the app and show
`DQ-STATE-145` when unconfigured; every new string exists in both languages; target size, contrast, largest text,
dark mode, and Reduce Motion pass in the emulator matrix. Device, VoiceOver, and TalkBack checks are the owner's.
