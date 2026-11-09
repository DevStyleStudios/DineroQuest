# WP4 Checkpoint — Account surfaces (navigation, layout, copy)

**Status:** DECIDED. N and C2 (`DQ-DEC-023`); **C1 approved as working copy and C3 decided (`DQ-DEC-024`,
2026-11-09)**: "Términos de uso" in Spanish and **"Terms of Use"** in English wherever the named document is meant;
the shorter navigation labels "Privacidad y términos" / "Privacy and terms" stay. Working copy is final enough for
internal builds; before external beta it passes the bilingual review, and the consent and policy wording
(`LEGAL_REVIEW_COPY_KEYS`) is checked against the final privacy policy and terms. Implemented in `DQ-AI-027`.
Earlier status: PROPOSED — Prepared by Claude Code (`DQ-AI-025`) under `DQ-DEC-022`.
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
| `settings.support` | Ayuda y comentarios | Help and feedback | Shown from WP9; not in the build yet |
| `settings.signOut` | Cerrar sesión | Sign out | |
| `settings.signingOut` | Cerrando sesión… | Signing out… | Pending state |
| `resource.title` | Privacidad y términos | Privacy and terms | |
| `resource.privacy` | Política de privacidad | Privacy Policy | Named document; English capitalised to match "Terms of Use" and the consent sentence (`DQ-DEC-024`). Legal review |
| `resource.terms` | Términos de uso | Terms of Use | Named document (`DQ-DEC-024`). Legal review |
| `resource.support` | Soporte | Support | |
| `a11y.opensOutside` | Se abre fuera de la app | Opens outside the app | Screen-reader hint on each resource row |
| `state.057.consentMissing` (revised, C2) | Debes aceptar la Política de privacidad y los Términos de uso para continuar. | You need to accept the Privacy Policy and Terms of Use to continue. | Was "…y los Términos…" / "…and Terms…". Legal review |
| `scr005.consent` (revised, C2) | Al crear una cuenta, aceptas la Política de privacidad y los Términos de uso. | By creating an account, you agree to the Privacy Policy and Terms of Use. | Was "…y los Términos." / "…and Terms.". Legal review |
| `profile.xpTotal` | [xp] XP | [xp] XP | Added with the XP decision (`DQ-DEC-023`); number and unit. Also the Learn top bar (`DQ-DEC-024`) |
| `profile.xpTotalA11y` | Tienes [xp] XP | You have [xp] XP | Spoken form, Profile and Learn |
| `profile.xpNote` | Los XP muestran tu progreso. No tienen valor en dinero. | XP shows your progress. It has no money value. | Required: `03` `DQ-FLOW-013` notes, `05` `DQ-CAP-024` criterion 4, `04` `DQ-STATE-162` (`DQ-DEC-024`). Profile only |
| `scr014.xpEarned` | +[xp] XP | +[xp] XP | Completion screen (`BETA_XP_SPEC.md`) |
| `scr014.xpEarnedA11y` | Ganaste [xp] XP | You earned [xp] XP | Spoken form |
| `scr002.helper` (revised) | Puedes cambiarlo después en Configuración. | You can change it later in Settings. | Currently "…al crear tu cuenta" / "…when you create your account", which stops being true |

## Questions for the owner

- ~~**N.**~~ Decided: N1, two tabs (`DQ-DEC-023`).
- ~~**C1.**~~ Approved as working copy with the C3 change (`DQ-DEC-024`).
- ~~**C2.**~~ Decided: "Términos de uso" / "Terms of use" everywhere (`DQ-DEC-023`).
- ~~**C3.**~~ Decided: "Terms of Use" in English whenever the named document is meant; "Términos de uso" in
  Spanish; navigation labels stay "Privacidad y términos" / "Privacy and terms" (`DQ-DEC-024`).

## Still needed before these screens are beta-ready

| Item | Needs | Owner |
| --- | --- | --- |
| Privacy Policy and Terms of Use rows open real documents | The documents written (WP12), reviewed (OA-003), published, and their URLs set in `EXPO_PUBLIC_PRIVACY_POLICY_URL` / `EXPO_PUBLIC_TERMS_URL`; until then each row shows the `DQ-STATE-145` line | Claude drafts; reviewer; owner publishes |
| Support row | A support address (OA-005) in `EXPO_PUBLIC_SUPPORT_EMAIL`; the row is hidden until then | Owner |
| Help and feedback, Delete account | WP9 (support channel decision) and WP7 (a server-side deletion function with reauthentication) | Claude, after owner decisions |
| Consent and policy wording | Review against the final documents (`LEGAL_REVIEW_COPY_KEYS`) | Legal/privacy reviewer |
| Final copy | Bilingual review of the working copy with the lessons (WP3c) | Owner |
| Device evidence | Device, VoiceOver, TalkBack, and two-account checks of sign-out and the account screens | Owner |

## Acceptance (gate A, automated)

Sign-out reaches the welcome screen and no protected route is reachable after it (component and E2E); the
previous account's data never renders for the next account (`DQ-STATE-128`, existing tests extended); a name or
language edit persists across relaunch; resource rows announce that they open outside the app and show
`DQ-STATE-145` when unconfigured; every new string exists in both languages; target size, contrast, largest text,
dark mode, and Reduce Motion pass in the emulator matrix. Device, VoiceOver, and TalkBack checks are the owner's.
