# DineroQuest Design System

**Document:** `docs/09_DESIGN_SYSTEM.md`  
**Version:** 0.6  
**Status:** ACTIVE — CANONICAL  
**Last updated:** 2026-10-01  
**Governs:** Visual language, components, interaction design, accessibility, asset governance, and design versioning.  
**Does not govern:** Product scope, data authority, screen/state behavior, or final copy; those remain in documents 02–08 and the Copy Deck.

## 1. Product expression

DineroQuest is a practical, respectful guide to the U.S. financial system, bilingual by design and built for English and Spanish—not a bank, lecturer, disciplinarian, or “get rich” product. Interfaces should feel warm, composed, specific, and energetic without becoming childish. Favor clarity, breathing room, and meaningful progress over ornamental gamification.

Design and write for Spanish and English together from inception; neither language is positioned as secondary, and Spanish is never a later translation layer (`DQ-DEC-007`). Use natural, neutral Spanish and natural, plain English. Each is a complete peer language, not a literal translation of the other. Explain unfamiliar U.S. financial terms in plain language, and in Spanish copy retain an English term only when it improves practical recognition.

## 2. Tokens

### 2.1 Color

| Token | Light value | Dark value | Use |
| --- | --- | --- | --- |
| `color.surface.canvas` | `#FAF7F2` | `#171715` | App background |
| `color.surface.raised` | `#FFFFFF` | `#24231F` | Cards, sheets, inputs |
| `color.surface.subtle` | `#F0EBE1` | `#302E29` | Grouping, selected-neutral areas |
| `color.text.primary` | `#2C2B29` | `#F5F1EA` | Primary copy |
| `color.text.secondary` | `#4A4845` | `#D1CCC3` | Supporting copy |
| `color.text.muted` | `#6D6964` | `#ABA59B` | Metadata; never sole status cue |
| `color.border.default` | `#948F88` ¹ | `#6F6C65` ² | Boundaries of controls and containers that identify one |
| `color.border.divider` | `#E5E0D8` ² | `#48453E` ² | Non-interactive lines only: separators under and above fixed chrome, a dialog outline, an explanation card. Never a control boundary. |
| `color.action.primary` | `#0E8760` ¹ | `#56C89A` | Primary action, positive progress |
| `color.action.primaryPressed` | `#0E5B40` | `#A0E5C9` | Pressed/focus treatment |
| `color.action.secondary` | `#BC8600` ¹ | `#F1C84B` | Limited emphasis / streak accent |
| `color.feedback.error` | `#E05D52` | `#F08A80` | Errors and incorrect-result icon |
| `color.feedback.success` | `#0E8760` ² | `#56C89A` | Correct/completion icon |
| `color.focus.ring` | `#0E5B40` | `#A0E5C9` | Visible focus outline |

¹ Changed in v0.4 (2026-09-30) by `DQ-DEC-009`, approved by Hector Davila — Product Owner. The v0.3 light values `#E5E0D8`, `#1E8F67`, and `#EAB308` failed the rule below (white on the primary fill 4.05:1; the default boundary 1.23–1.31:1; the uncertain-status boundary 1.79–1.92:1). Each was darkened, hue and chroma kept, only as far as the rule requires; `tests/unit/contrast.test.ts` enforces it. `color.feedback.success` keeps `#1E8F67`; dark values are unchanged.

² Changed in v0.5 (2026-10-01) by `DQ-DEC-014`, approved by Hector Davila — Product Owner. Dark `color.border.default` `#48453E` measured 1.64–1.88:1 as a boundary; lightened with hue and chroma kept to `#6F6C65` (3.43:1 on the canvas, 3.00:1 on raised). Light `color.feedback.success` now equals `color.action.primary` (`#0E8760`), one green throughout. `color.border.divider` is new: it keeps the previous light (`#E5E0D8`) and dark (`#48453E`) boundary values for lines that identify no control, to which WCAG 1.4.11 does not apply; it must never mark a control.

All text/background and control states must meet WCAG 2.2 AA. Semantic meaning must pair color with localized text and an icon or shape. Do not use the legacy `muted #8B8884` for small essential copy if it fails contrast in context.

### 2.2 Type, spacing, elevation

System fonts are required for MVP: SF Pro on iOS and Roboto/system sans on Android. Do not add a branded typeface until Spanish diacritics, numerical legibility, scaling, and Android rendering are reviewed.

| Token family | Values |
| --- | --- |
| `space` | `4, 8, 12, 16, 24, 32, 48` |
| `radius` | `6, 12, 20, 999` |
| `type.display` | 32/38, 800 |
| `type.h1` / `h2` / `h3` | 28/34, 800 · 22/28, 700 · 18/24, 700 |
| `type.body` / `bodyStrong` | 16/24, 400 · 16/24, 700 |
| `type.label` / `caption` | 14/20, 700 · 12/16, 500 |
| `elevation` | 0 for default; level 1 uses low-opacity neutral shadow only; no shadow is needed to communicate selection, error, or hierarchy |

At large Dynamic Type/font scale, type may grow but must not be reduced below the base token. Use intrinsic height; never clip, truncate essential text, or rely on two-line labels. Spanish labels often require 20–35% more width than English—buttons wrap only when needed and preserve a 48-point minimum target.

## 3. Component rules

| Component | Required behavior |
| --- | --- |
| Buttons | One dominant primary action per screen. Minimum effective target: 48×48 pt. Disabled is legible, not merely faded. Primary, secondary, tertiary, destructive variants each expose default/pressed/focus/disabled/loading states. |
| Forms | Persistent label; visible validation message adjacent to field; keyboard next/done actions follow reading order; password visibility control is labeled. |
| Answer choice | Single selection never auto-submits. Selected state has border/fill/icon, not color alone. Submit remains disabled until selected. |
| Cards | Use for bounded content and progress; avoid cards-within-cards. All interactive cards have a single accessible action. |
| Progress | Show clear completion/progress meaning; never imply financial value. XP is nonredeemable. |
| Energy (`DQ-DEC-015`) | A compact meter: symbol plus the number, the whole read as "Energía: [n] de 25"; the symbol is decorative. Shown only with a server value. Never styled as a warning or error, at 0 included; the out-of-energy notice uses the information treatment. No animation of the balance. The symbol is a text placeholder until a DineroQuest glyph is approved through the Asset Registry (section 6); it must not imitate another product's energy artwork. |
| Tabs/navigation | Navigation labels always visible or accessible; active state has text/indicator as well as color. Deferred features never appear as empty tabs. |
| Modal/sheet/dialog | Modal receives focus on title or destructive warning; blocks background accessibility; one clear dismissal route; destructive confirmation names the consequence. |
| Loading | Preserve structure where useful, use non-deceptive skeletons, announce loading sparingly, and never show a skeleton as empty content. |
| Empty/error/offline/stale | State includes what happened, what remains available, and a safe next action. Offline blocks protected writes and labels any last-known data. Stale is distinct from offline. |
| Uncertain outcome | Never pair with a generic retry that might duplicate a write. Explain that DineroQuest is checking the result and route to reconciliation. |
| Lesson UI | Fixed progress context and primary action; question body is the sole vertical scroll owner; feedback is explicit, respectful, and bilingual. |
| Completion | Restrained celebration, semantic confirmation, and immediate next-step clarity. Motion never gates navigation. |

## 4. Interaction, layout, and responsiveness

Every full-screen route explicitly owns its safe area. Interactive top content respects the top inset. Fixed CTAs use bottom padding `max(bottom inset, 16)` and never sit beneath the home indicator, gesture bar, keyboard, or tab bar. Decorative background may bleed; interactive content may not.

Each screen has one primary vertical scroll owner. Onboarding uses a content scroll area with CTA outside; auth uses keyboard-aware scroll; path uses a single virtualized list; lesson uses question-body scroll with fixed progress/CTA; completion uses content scroll with fixed finish CTA; profile and policy use one scroll view. Do not nest vertical scrolling. Bottom sheets own scrolling only when open.

Phone portrait is the MVP layout. Rotation must not crash. On narrow screens retain 16pt outer gutters; on wide phones cap readable content at 640pt and center it. Layout changes at text scale or keyboard appearance must preserve the focused field, its label/error, and the primary action in view.

## 5. Accessibility

VoiceOver and TalkBack are first-class requirements. Focus order follows visual/reading order; focus moves to a modal title or destructive warning; answer result, completion, error, session-expiration, and uncertain-outcome changes are announced. Every icon control has a localized label; decorative art is hidden from the accessibility tree; meaningful images have localized descriptions.

Respect system reduced-motion preference. Use no timed questions, countdowns, streak-loss warnings, or animation-only feedback. **One exception (`DQ-DEC-015`):** while energy is 0, the out-of-energy notice may state the whole minutes until the next unit ("Siguiente energía en [minutes] min"), from the server's time. It appears nowhere else — never on a question, never while energy remains — updates at most every 15 seconds without motion, is not re-announced as it changes, and carries no urgency colour, styling, or language. Haptics can supplement feedback but never convey required meaning. Support dark mode, high text scales, and non-color communication on every active surface.

## 6. Asset governance

Production icon, splash, onboarding art, and unit art are **REQUIRED — NOT YET CREATED**. Development placeholders may use a simple DQ monogram, emerald field, mustard accent, and flat vector geometry; no stock-photo faces, national flags as identity, dollar-sign mascot, or imitation of another learning product.

Every asset requires an Asset Registry record before implementation use: ID, source, author/license, version, approval state, intended screens/states, light/dark variant, export requirements, and localized accessibility description. Production assets require explicit approval.

## 7. Naming, deviations, and versioning

Use `DQ-CMP-<category>-<name>` for reusable components, `color.<role>.<state>` / `space.<step>` / `type.<role>` for tokens, and `DQ-ASSET-###` for asset IDs. Design sources must link each frame/component to the applicable `DQ-SCR-###`, `DQ-STATE-###`, and Copy Deck entries.

A deviation from this system requires: affected IDs, reason, accessibility impact, light/dark treatment, approving human, version/date, and a link in `10_DESIGN_HANDOFF.md`. Do not silently change tokens or ship a one-off treatment as a new rule.
