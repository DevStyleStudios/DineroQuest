-- =============================================================================
-- DineroQuest development seed — LOCAL DEVELOPMENT ONLY
--
-- Authority: 06_ARCHITECTURE.md section 14.5; 07_DATABASE_AND_PRIVACY.md
-- section 12.11 ("Seed data contains no real personal data and is never
-- applied to production"). Slice boundary: DQ-DEC-006.
--
-- CONTENT REVIEW STATUS — READ BEFORE RELYING ON THIS FIXTURE
--   Authored by: Claude Code, 2026-09-10.
--   Internal development-only financial-content and bilingual review by
--   Hector Davila (DQ-DEC-006): NOT YET PERFORMED.
--   External financial-content and bilingual review (OWNER_ACTIONS OA-004):
--   NOT PERFORMED and not eligible at this stage.
--   11_TEST_STRATEGY.md section 7 requires content review before any lesson
--   enters a build. This fixture must not reach any tester, beta, or release
--   build until that review is recorded.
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
  1
)
on conflict (id) do nothing;

-- Question 1 — fixed versus variable expenses.
insert into public.questions (
  lesson_id, order_index, prompt_es, prompt_en, options_es, options_en,
  correct_option_index, explanation_es, explanation_en, content_version
)
values (
  'budgeting-101',
  0,
  'Tu renta es la misma cantidad cada mes. ¿Cómo se clasifica ese gasto en un presupuesto?',
  'Your rent is the same amount every month. How is that expense classified in a budget?',
  '["Gasto fijo", "Gasto variable", "Ingreso", "Ahorro"]'::jsonb,
  '["Fixed expense", "Variable expense", "Income", "Savings"]'::jsonb,
  0,
  'La renta es un gasto fijo: la cantidad no cambia de un mes a otro, así que puedes contar con ella al planear. Los gastos variables, como la comida o la gasolina, cambian cada mes. Separar los dos te deja ver cuánto de tu dinero ya está comprometido antes de decidir sobre el resto. Ten en cuenta que un contrato de renta puede cambiar de cantidad al renovarse.',
  'Rent is a fixed expense: the amount does not change from month to month, so you can count on it when you plan. Variable expenses, like groceries or gas, change every month. Separating the two lets you see how much of your money is already committed before you decide about the rest. Keep in mind that a lease can change the amount when it renews.',
  1
)
on conflict do nothing;

-- Question 2 — the 50/30/20 guideline, presented as a guideline, not a rule.
insert into public.questions (
  lesson_id, order_index, prompt_es, prompt_en, options_es, options_en,
  correct_option_index, explanation_es, explanation_en, content_version
)
values (
  'budgeting-101',
  1,
  'En la guía 50/30/20, ¿para qué se aparta el 20 por ciento?',
  'In the 50/30/20 guideline, what is the 20 percent set aside for?',
  '["Ahorro y pago de deudas", "Gastos necesarios como vivienda y comida", "Gustos personales y entretenimiento", "Impuestos federales"]'::jsonb,
  '["Saving and paying down debt", "Needs like housing and food", "Personal wants and entertainment", "Federal taxes"]'::jsonb,
  0,
  'En esta guía general, el 50 por ciento va a necesidades, el 30 por ciento a gustos y el 20 por ciento a ahorro y a pagar deudas. Es un punto de partida, no una regla. Si la vivienda cuesta mucho donde vives, quizá necesites ajustar los porcentajes. Lo práctico es decidir de antemano una cantidad para el ahorro, aunque sea pequeña.',
  'In this general guideline, 50 percent goes to needs, 30 percent to wants, and 20 percent to saving and paying down debt. It is a starting point, not a rule. If housing costs a lot where you live, you may need to adjust the percentages. What helps in practice is deciding on an amount for savings in advance, even a small one.',
  1
)
on conflict do nothing;

-- Question 3 — a practical next step, framed as education rather than advice.
insert into public.questions (
  lesson_id, order_index, prompt_es, prompt_en, options_es, options_en,
  correct_option_index, explanation_es, explanation_en, content_version
)
values (
  'budgeting-101',
  2,
  'Haces tu presupuesto y este mes tus gastos son mayores que tus ingresos. ¿Cuál es un primer paso razonable?',
  'You build your budget and this month your expenses are higher than your income. What is a reasonable first step?',
  '["Revisar los gastos variables para ver cuáles puedes reducir", "Ignorar el presupuesto hasta el próximo mes", "Usar una tarjeta de crédito para cubrir la diferencia cada mes", "Dejar de registrar tus gastos"]'::jsonb,
  '["Review your variable expenses to see which ones you can reduce", "Ignore the budget until next month", "Use a credit card to cover the difference every month", "Stop tracking your spending"]'::jsonb,
  0,
  'Cuando los gastos superan a los ingresos, el primer paso práctico es mirar los gastos variables, porque son los que puedes ajustar más rápido. Los gastos fijos también se pueden cambiar, pero suele tomar más tiempo. Cubrir la diferencia con crédito cada mes hace que la deuda crezca con intereses. Cada situación es distinta; esta información es educativa y no es un consejo financiero personalizado.',
  'When expenses are higher than income, the practical first step is to look at variable expenses, because those are the fastest to adjust. Fixed expenses can change too, but that usually takes longer. Covering the gap with credit every month makes the debt grow with interest. Every situation is different; this is educational information, not personalized financial advice.',
  1
)
on conflict do nothing;
