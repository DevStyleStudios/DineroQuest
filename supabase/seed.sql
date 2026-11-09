-- =============================================================================
-- DineroQuest development seed — LOCAL DEVELOPMENT ONLY
--
-- Authority: 06_ARCHITECTURE.md section 14.5; 07_DATABASE_AND_PRIVACY.md
-- section 12.11 ("Seed data contains no real personal data and is never
-- applied to production"). Slice boundary: DQ-DEC-006. Slice 01 Step 4:
-- CLAUDE_CODE_VERTICAL_SLICE_HANDOFF.md section 6 item 4.
--
-- This file is the ONLY source of Slice 01 lesson content. `supabase db reset`
-- applies it after the migrations and reproduces the lesson exactly: every
-- identifier below, including each question id, is fixed rather than generated,
-- so two resets produce identical rows.
--
-- CONTENT PROVENANCE AND REVIEW STATUS — READ BEFORE RELYING ON THIS FIXTURE
--   Source: no approved lesson draft, educational source, or terminology list
--   exists in this repository. This lesson was written by Claude Code as a
--   general introductory budgeting lesson; it cites no external source.
--   content_version 1: first draft, Slice 01 Step 2 (2026-09-10).
--   content_version 2: Step 4 revision (2026-09-29). Correct answers moved off
--     option index 0 (in v1 every correct answer was the first option, so the
--     lesson could be passed without reading it); the 50/30/20 guideline is now
--     stated against after-tax income; the credit-card consequence is qualified
--     ("if you don't pay the full balance"); a few English institutional terms
--     are shown in the Spanish explanations. Because answer validity changed,
--     the version was bumped rather than edited in place (DQ-CAP-023).
--   Internal development-only financial-content and bilingual review
--   (DQ-DEC-006): APPROVED for content_version 2 by Hector Davila, Product
--   Owner, 2026-09-29 01:13 (local time, as stated by the reviewer). Content
--   fingerprint reviewed: 6b6f468e974f5e58a9b375113bb94d04. The reviewer also
--   approved these choices: "renta" rather than "alquiler"; English terms in
--   parentheses in the Spanish explanations (lease, take-home pay, balance,
--   interest); 50/30/20 stated against after-tax income; one explanation per
--   question serving both correct and incorrect feedback; three questions;
--   the variation disclosures in questions 1 and 3.
--   content_version 1 was never reviewed. Any change to this lesson's meaning
--   or answer validity needs a new content_version and a new review.
--   External financial-content and bilingual review (OWNER_ACTIONS OA-004):
--   NOT PERFORMED. Required before any beta build (DQ-CAP-003, DQ-CAP-038).
--   The internal review above does not satisfy it: this fixture must not
--   reach any external tester, beta, or release build.
--
-- SCOPE: exactly one bilingual Budgeting lesson (DQ-DEC-006). The other five
-- MVP units are deliberately NOT seeded: DQ-DEC-006 prohibits fake or empty
-- units, and an unpublished placeholder unit would be exactly that.
--
-- This file creates NO learner, profile, attempt, progress, or consent row.
-- It contains no personal data, no credential, and no key.
--
-- Approved Slice 01 consent placeholder versions, for the Step 3 registration
-- flow to reference (DQ-DEC-006). They are NOT seeded here because no learner
-- exists, and they are not eligible for external beta or release:
--   privacy -> DRAFT v0.1 - INTERNAL DEVELOPMENT ONLY
--   terms   -> DRAFT v0.1 - INTERNAL DEVELOPMENT ONLY
-- =============================================================================

insert into public.units (
  id, slug, order_index, title_es, title_en, description_es, description_en,
  is_published, content_version
)
values (
  'budgeting',
  'budgeting',
  0,
  'Presupuesto',
  'Budgeting',
  'Aprende a ver a dónde va tu dinero cada mes y a planear con lo que tienes.',
  'Learn to see where your money goes each month and plan with what you have.',
  true,
  1
)
on conflict (id) do nothing;

-- Every question below carries the same content_version as this lesson.
-- submit_answer rejects a question whose version differs from the attempt's.
insert into public.lessons (
  id, unit_id, order_index, title_es, title_en, description_es, description_en,
  estimated_minutes, is_published, content_version
)
values (
  'budgeting-101',
  'budgeting',
  0,
  'Presupuesto: por dónde empezar',
  'Budgeting: where to start',
  'Gastos fijos y variables, una guía común para repartir tu dinero, y qué hacer cuando los gastos superan los ingresos.',
  'Fixed and variable expenses, a common guideline for dividing your money, and what to do when expenses exceed income.',
  5,
  true,
  2
)
on conflict (id) do nothing;

-- Question 1 — fixed versus variable expenses. Correct: index 1.
insert into public.questions (
  id, lesson_id, order_index, prompt_es, prompt_en, options_es, options_en,
  correct_option_index, explanation_es, explanation_en, content_version
)
values (
  'b1010000-0000-4000-8000-000000000001',
  'budgeting-101',
  0,
  'Pagas la misma cantidad de renta cada mes. En un presupuesto, ¿qué tipo de gasto es?',
  'You pay the same amount of rent every month. In a budget, what kind of expense is it?',
  '["Gasto variable", "Gasto fijo", "Ingreso", "Ahorro"]'::jsonb,
  '["Variable expense", "Fixed expense", "Income", "Savings"]'::jsonb,
  1,
  'La renta es un gasto fijo: la cantidad se repite cada mes, así que puedes contar con ella al planear. Los gastos variables, como el supermercado o la gasolina, cambian de un mes a otro. Separar los dos te ayuda a ver cuánto de tu dinero ya está comprometido antes de decidir qué hacer con el resto. Ten en cuenta que la renta puede cambiar cuando se renueva el contrato de arrendamiento (lease).',
  'Rent is a fixed expense: the amount repeats every month, so you can count on it when you plan. Variable expenses, like groceries or gas, change from one month to the next. Separating the two helps you see how much of your money is already committed before you decide what to do with the rest. Keep in mind that rent can change when your lease renews.',
  2
)
on conflict (id) do nothing;

-- Question 2 — the 50/30/20 guideline, presented as a guideline, not a rule.
-- Correct: index 2.
insert into public.questions (
  id, lesson_id, order_index, prompt_es, prompt_en, options_es, options_en,
  correct_option_index, explanation_es, explanation_en, content_version
)
values (
  'b1010000-0000-4000-8000-000000000002',
  'budgeting-101',
  1,
  'En la guía 50/30/20, ¿para qué se aparta el 20 por ciento?',
  'In the 50/30/20 guideline, what is the 20 percent set aside for?',
  '["Necesidades, como la vivienda y la comida", "Gustos, como salir a comer o el entretenimiento", "Ahorro y pago de deudas", "Impuestos federales"]'::jsonb,
  '["Needs, like housing and food", "Wants, like eating out or entertainment", "Saving and paying down debt", "Federal taxes"]'::jsonb,
  2,
  'En esta guía general, el dinero que recibes después de impuestos se reparte así: 50 por ciento para necesidades, 30 por ciento para gustos y 20 por ciento para ahorro y pago de deudas. Los impuestos no forman parte del 20 por ciento, porque la guía empieza con el dinero que ya te llega después de impuestos (take-home pay). Es un punto de partida, no una regla: si la vivienda cuesta mucho donde vives, quizá necesites ajustar los porcentajes. Lo que ayuda es decidir de antemano una cantidad para ahorrar, aunque sea pequeña.',
  'In this general guideline, the money you receive after taxes is divided like this: 50 percent for needs, 30 percent for wants, and 20 percent for saving and paying down debt. Taxes are not part of the 20 percent, because the guideline starts with the money that actually reaches you after taxes, often called take-home pay. It is a starting point, not a rule: if housing costs a lot where you live, you may need to adjust the percentages. What helps is deciding in advance on an amount to save, even a small one.',
  2
)
on conflict (id) do nothing;

-- Question 3 — a practical next step, framed as education rather than advice.
-- Correct: index 0.
insert into public.questions (
  id, lesson_id, order_index, prompt_es, prompt_en, options_es, options_en,
  correct_option_index, explanation_es, explanation_en, content_version
)
values (
  'b1010000-0000-4000-8000-000000000003',
  'budgeting-101',
  2,
  'Haces tu presupuesto y ves que este mes tus gastos son mayores que tus ingresos. ¿Cuál es un primer paso razonable?',
  'You make your budget and see that this month your expenses are higher than your income. What is a reasonable first step?',
  '["Revisar tus gastos variables para ver cuáles puedes reducir", "Dejar de anotar tus gastos hasta el próximo mes", "Cubrir la diferencia con una tarjeta de crédito cada mes", "Dejar el presupuesto a un lado porque no está funcionando"]'::jsonb,
  '["Review your variable expenses to see which ones you can reduce", "Stop writing down your spending until next month", "Cover the difference with a credit card every month", "Set the budget aside because it isn''t working"]'::jsonb,
  0,
  'Cuando los gastos superan a los ingresos, un primer paso práctico es revisar los gastos variables, porque suelen ser los más rápidos de ajustar. Los gastos fijos también pueden cambiar, pero eso normalmente toma más tiempo. Cubrir la diferencia con una tarjeta de crédito cada mes puede hacer que la deuda crezca: si no pagas el saldo completo (balance), normalmente se cobran intereses (interest). Seguir anotando tus gastos te muestra si los cambios están funcionando. Cada situación es distinta; esta información es educativa y no es un consejo financiero personalizado.',
  'When expenses are higher than income, a practical first step is to review your variable expenses, because they are usually the quickest to adjust. Fixed expenses can change too, but that normally takes longer. Covering the gap with a credit card every month can make debt grow: if you don''t pay the full balance, interest is usually charged. Continuing to track your spending shows you whether your changes are working. Every situation is different; this information is educational and is not personalized financial advice.',
  2
)
on conflict (id) do nothing;
