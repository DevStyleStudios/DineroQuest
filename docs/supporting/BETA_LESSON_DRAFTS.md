# Beta Lesson Drafts

**Status:** DRAFT — NOT REVIEWED. Written by Claude Code (`DQ-AI-025`) under `DQ-DEC-022` for the six-lesson beta
floor (`02_MVP_SCOPE.md` section 6). **No draft enters the build** until its bilingual review (owner) and
financial-accuracy review (external reviewer, `OWNER_ACTIONS.md` OA-004) are recorded below. Drafts follow
`02` section 6: complete in both languages, active, an explanation for every question, material variation named,
and no individualized advice. Spanish and English were written together (`DQ-DEC-007`); English financial terms
appear in Spanish where a learner will meet them in the U.S. system.

Format matches the schema (`supabase/seed.sql`): four options, one correct (index from 0), one explanation per
question in each language. Lessons are about 5 minutes.

Remaining: Taxes, Investing, and Remittances are drafted after the owner's curriculum decision
(`BETA_FAST_TRACK_PLAN.md` section 4).

---

## 1. `budgeting-101` — expansion from three to five questions

Questions 1–3 are the reviewed development fixture, unchanged. Two questions are added; the lesson's
`content_version` increments when it enters a migration. The owner reviewed questions 1–3 only as the internal
development reviewer (`DQ-DEC-006`); all five need the beta financial review.

**Variation to name:** the right size of an emergency fund depends on the household.

### Q4 — emergency fund. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Para qué sirve un fondo de emergencia? | What is an emergency fund for? |
| Option 0 ✓ | Para gastos inesperados, como una reparación del carro o una cuenta médica | Unexpected expenses, like a car repair or a medical bill |
| Option 1 | Para las vacaciones que ya planeaste | A vacation you already planned |
| Option 2 | Para pagar la renta de cada mes | Paying each month’s rent |
| Option 3 | Para comprar acciones en la bolsa | Buying stocks |
| Explanation | Un fondo de emergencia (emergency fund) es dinero apartado para gastos que no esperabas, como una reparación del carro o una cuenta médica. Tenerlo te ayuda a no depender de una tarjeta de crédito o de un préstamo cuando algo pasa. Muchas personas empiezan con una meta pequeña y la van aumentando; la cantidad adecuada depende de tus gastos y de tu situación. | An emergency fund is money set aside for expenses you didn’t expect, like a car repair or a medical bill. Having one helps you avoid relying on a credit card or a loan when something happens. Many people start with a small goal and build it up over time; the right amount depends on your expenses and your situation. |

### Q5 — tracking spending. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Quieres saber a dónde se va tu dinero. ¿Cuál es una buena forma de empezar? | You want to know where your money goes. What is a good way to start? |
| Option 0 ✓ | Anotar o revisar todos tus gastos durante un mes | Write down or review all your spending for one month |
| Option 1 | Anotar solo las compras grandes | Write down only big purchases |
| Option 2 | Calcularlo de memoria al final del año | Estimate it from memory at the end of the year |
| Option 3 | Revisar tu saldo una vez al año | Check your balance once a year |
| Explanation | Anotar o revisar todos tus gastos durante un mes, incluidos los pequeños, te muestra en qué se va tu dinero de verdad. Los gastos pequeños y frecuentes, como un café o una app, pueden sumar más de lo que parece. Puedes usar una libreta, una hoja de cálculo o los movimientos de tu banco; lo importante es incluirlo todo. | Writing down or reviewing all your spending for one month, small purchases included, shows you where your money really goes. Small, frequent expenses, like a coffee or an app, can add up to more than they seem. You can use a notebook, a spreadsheet, or your bank’s transaction history; what matters is including everything. |

---

## 2. `credit-101` — Credit

| | Español | English |
| --- | --- | --- |
| Unit | Crédito | Credit |
| Unit description | Entiende cómo funciona el crédito en EE. UU. y cómo cuidarlo. | Understand how credit works in the U.S. and how to take care of it. |
| Lesson title | Crédito: qué es tu puntaje | Credit: what your score means |
| Lesson description | Qué mide un puntaje de crédito, qué lo sube y lo baja, cómo ver tu reporte gratis y cómo empezar a construir crédito. | What a credit score measures, what raises and lowers it, how to see your report for free, and how to start building credit. |

**Variation to name:** lenders use different scoring models; issuers decide whether they accept an ITIN.
**For the reviewer:** confirm the AnnualCreditReport.com wording (frequency deliberately not stated), the 30 percent
guideline framing, and the CPN warning ("using one can be illegal").

### Q1 — what a score measures. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué intenta medir principalmente un puntaje de crédito (credit score)? | What does a credit score mainly try to measure? |
| Option 0 | Cuánto dinero tienes en el banco | How much money you have in the bank |
| Option 1 ✓ | Qué tan probable es que pagues a tiempo el dinero que te prestan | How likely you are to repay borrowed money on time |
| Option 2 | Cuánto ganas al mes | How much you earn each month |
| Option 3 | Tu estatus migratorio | Your immigration status |
| Explanation | Un puntaje de crédito resume la información de tu reporte de crédito para estimar qué tan probable es que pagues a tiempo lo que te prestan. No incluye cuánto dinero tienes en el banco ni tu ingreso. Prestamistas, compañías de tarjetas y, a veces, arrendadores o aseguradoras lo usan para tomar decisiones, y cada uno puede usar un modelo de puntaje diferente. | A credit score summarizes the information in your credit report to estimate how likely you are to repay what you borrow on time. It doesn’t include how much money you have in the bank or your income. Lenders, card companies, and sometimes landlords or insurers use it to make decisions, and each one may use a different scoring model. |

### Q2 — the habit that matters most. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué hábito suele ayudar más a tu puntaje de crédito? | Which habit usually helps your credit score the most? |
| Option 0 ✓ | Pagar tus cuentas a tiempo | Paying your bills on time |
| Option 1 | Revisar tu propio puntaje muy seguido | Checking your own score often |
| Option 2 | Dejar un saldo pendiente en tu tarjeta cada mes | Leaving a balance on your card every month |
| Option 3 | Cerrar todas tus tarjetas de crédito | Closing all your credit cards |
| Explanation | En los modelos de puntaje más usados, el historial de pagos (payment history) es el factor que más pesa: pagar a tiempo cada mes es lo que más ayuda. Revisar tu propio puntaje no lo baja, pero tampoco lo sube. Dejar un saldo pendiente no mejora tu puntaje y sí te cuesta intereses, y cerrar tarjetas puede reducir el crédito que tienes disponible. | In the most widely used scoring models, payment history is the factor that matters most: paying on time every month helps the most. Checking your own score doesn’t lower it, but it doesn’t raise it either. Carrying a balance doesn’t improve your score and does cost you interest, and closing cards can reduce the credit you have available. |

### Q3 — utilization. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Tu tarjeta tiene un límite de $1,000 y tu estado de cuenta muestra un saldo de $900. ¿Qué puede pasar con tu puntaje? | Your card has a $1,000 limit and your statement shows a $900 balance. What can happen to your score? |
| Option 0 ✓ | Puede bajar, porque estás usando casi todo tu crédito disponible | It may go down, because you’re using almost all of your available credit |
| Option 1 | Siempre sube, porque usas tu tarjeta | It always goes up, because you use your card |
| Option 2 | No cambia nada | Nothing changes |
| Option 3 | Tu cuenta se cierra automáticamente | Your account closes automatically |
| Explanation | La parte de tu crédito disponible que estás usando se llama utilización de crédito (credit utilization). Usar casi todo tu límite puede bajar tu puntaje, aunque pagues a tiempo. Por lo general, mientras más bajo sea el porcentaje que usas, mejor; mucha gente usa como guía mantenerlo por debajo del 30 por ciento, pero no hay un número exacto que garantice un resultado. | The share of your available credit that you’re using is called credit utilization. Using almost all of your limit can lower your score, even if you pay on time. Generally, the lower the percentage you use, the better; many people use staying under 30 percent as a guideline, but no exact number guarantees a result. |

### Q4 — free credit reports. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Dónde puedes pedir tus reportes de crédito gratis? | Where can you get your credit reports for free? |
| Option 0 ✓ | En AnnualCreditReport.com, el sitio oficial | At AnnualCreditReport.com, the official site |
| Option 1 | En cualquier sitio que te pida la contraseña de tu banco | On any site that asks for your bank password |
| Option 2 | Solo pagándole a un prestamista | Only by paying a lender |
| Option 3 | No se puede: solo los bancos pueden verlos | You can’t: only banks can see them |
| Explanation | Las tres agencias de crédito nacionales —Equifax, Experian y TransUnion— ofrecen tus reportes gratis en AnnualCreditReport.com, el sitio oficial autorizado por la ley federal. Revisarlos te ayuda a encontrar errores o cuentas que no reconoces. Ningún sitio legítimo para ver tu reporte necesita la contraseña de tu banco. | The three nationwide credit bureaus — Equifax, Experian, and TransUnion — offer your reports for free at AnnualCreditReport.com, the official site authorized by federal law. Reviewing them helps you find errors or accounts you don’t recognize. No legitimate site for viewing your report needs your bank password. |

### Q5 — starting a credit history. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Todavía no tienes historial de crédito. ¿Cuál es una forma común de empezar a construirlo? | You don’t have a credit history yet. What is a common way to start building one? |
| Option 0 ✓ | Usar una tarjeta de crédito asegurada para compras pequeñas y pagarla completa a tiempo | Use a secured credit card for small purchases and pay it in full on time |
| Option 1 | Solicitar muchas tarjetas de crédito en la misma semana | Apply for many credit cards in the same week |
| Option 2 | Pagarle a alguien para que te dé un número nuevo para tu crédito | Pay someone to give you a new number for your credit |
| Option 3 | Evitar el crédito para siempre | Avoid credit forever |
| Explanation | Con una tarjeta de crédito asegurada (secured credit card) dejas un depósito que normalmente funciona como tu límite. Si la usas para compras pequeñas y la pagas completa y a tiempo, vas creando historial. Algunos emisores aceptan un ITIN en lugar de un número de Seguro Social; pregunta antes de solicitar. Desconfía de quien te ofrezca un número nuevo para “limpiar” o crear tu crédito: es una estafa común y usarlo puede ser ilegal. Solicitar muchas tarjetas a la vez también puede bajar tu puntaje. | With a secured credit card, you leave a deposit that usually works as your limit. If you use it for small purchases and pay it in full and on time, you build a history. Some issuers accept an ITIN instead of a Social Security number; ask before you apply. Be wary of anyone offering a new number to “clean up” or create your credit: it’s a common scam, and using one can be illegal. Applying for many cards at once can also lower your score. |

---

## 3. `banking-101` — Banking

| | Español | English |
| --- | --- | --- |
| Unit | Banca | Banking |
| Unit description | Conoce las cuentas de banco y cómo usarlas sin pagar de más. | Get to know bank accounts and how to use them without overpaying. |
| Lesson title | Banca: cuentas de cheques y de ahorros | Banking: checking and savings accounts |
| Lesson description | Para qué sirve cada cuenta, cómo protege el seguro tu dinero, qué es un sobregiro, cómo abrir una cuenta y cómo evitar cargos. | What each account is for, how insurance protects your money, what an overdraft is, how to open an account, and how to avoid fees. |

**Variation to name:** fees, overdraft practices, and accepted ID differ by bank and credit union.
**For the reviewer:** confirm the FDIC limit wording (per depositor, per insured bank, per ownership category), the
overdraft opt-in statement for ATM and one-time debit card transactions, and the identification examples.

### Q1 — checking or savings. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué cuenta se usa principalmente para pagos del día a día, como cuentas y compras con tarjeta de débito? | Which account is mainly used for everyday payments, like bills and debit card purchases? |
| Option 0 | Una cuenta de ahorros | A savings account |
| Option 1 ✓ | Una cuenta de cheques | A checking account |
| Option 2 | Un certificado de depósito (CD) | A certificate of deposit (CD) |
| Option 3 | Una tarjeta de crédito | A credit card |
| Explanation | Una cuenta de cheques (checking account) está hecha para mover dinero seguido: pagar con tarjeta de débito, hacer transferencias o pagar cuentas. Una cuenta de ahorros (savings account) es para guardar dinero que no vas a usar enseguida, y muchas veces paga intereses. Algunos bancos limitan o cobran los retiros frecuentes de una cuenta de ahorros; revisa las reglas de tu banco. | A checking account is made for moving money often: paying with a debit card, making transfers, or paying bills. A savings account is for keeping money you won’t use right away, and it often pays interest. Some banks limit or charge for frequent withdrawals from a savings account; check your bank’s rules. |

### Q2 — deposit insurance. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué protege el seguro de la FDIC? | What does FDIC insurance protect? |
| Option 0 | El dinero que pierdes al invertir en acciones | Money you lose investing in stocks |
| Option 1 ✓ | Tus depósitos en un banco asegurado si el banco quiebra, hasta un límite | Your deposits at an insured bank if the bank fails, up to a limit |
| Option 2 | Las compras que haces con tarjeta de débito | Purchases you make with a debit card |
| Option 3 | El dinero que guardas en tu casa | Money you keep at home |
| Explanation | La FDIC, una agencia del gobierno federal, asegura los depósitos en bancos asegurados hasta $250,000 por depositante, por banco y por tipo de propiedad de la cuenta, si el banco quiebra. En las cooperativas de crédito (credit unions) existe una protección parecida a través de la NCUA. Este seguro no cubre inversiones como acciones, bonos o criptomonedas, aunque las compres en un banco. | The FDIC, a federal government agency, insures deposits at insured banks up to $250,000 per depositor, per bank, for each account ownership category, if the bank fails. Credit unions have similar protection through the NCUA. This insurance doesn’t cover investments like stocks, bonds, or crypto, even if you buy them through a bank. |

### Q3 — overdraft. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Tienes $40 en tu cuenta de cheques y haces una compra de $60 con tu tarjeta de débito. Si el banco la aprueba, ¿qué puede pasar? | You have $40 in your checking account and make a $60 debit card purchase. If the bank approves it, what can happen? |
| Option 0 ✓ | Tu saldo queda en negativo y el banco puede cobrarte un cargo por sobregiro | Your balance goes negative and the bank may charge an overdraft fee |
| Option 1 | No pasa nada, porque el banco la aprobó | Nothing, because the bank approved it |
| Option 2 | El banco pone $20 de regalo en tu cuenta | The bank adds $20 to your account as a gift |
| Option 3 | El banco cierra tu cuenta ese mismo día | The bank closes your account that same day |
| Explanation | Cuando gastas más de lo que tienes y el banco lo cubre, se llama sobregiro (overdraft). Tu saldo queda en negativo y algunos bancos cobran un cargo por cada sobregiro; otros no cobran. Para retiros en cajeros y compras de todos los días con tarjeta de débito, el banco generalmente necesita tu permiso antes de cobrarte ese cargo, así que pregunta cómo funciona en tu cuenta y qué opciones tienes. | When you spend more than you have and the bank covers it, it’s called an overdraft. Your balance goes negative, and some banks charge a fee for each overdraft; others don’t. For ATM withdrawals and everyday debit card purchases, the bank generally needs your permission before charging that fee, so ask how it works on your account and what your options are. |

### Q4 — opening an account without an SSN. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Puedes abrir una cuenta de banco sin número de Seguro Social? | Can you open a bank account without a Social Security number? |
| Option 0 | No, nunca | No, never |
| Option 1 ✓ | En muchos bancos sí, con otra identificación como un ITIN o un pasaporte; los requisitos varían | At many banks, yes, with other identification such as an ITIN or a passport; requirements vary |
| Option 2 | Solo si ya tienes una tarjeta de crédito | Only if you already have a credit card |
| Option 3 | Solo si tienes trabajo | Only if you have a job |
| Explanation | Los bancos deben verificar tu identidad, pero muchos aceptan otros documentos en lugar de un número de Seguro Social, como un ITIN, un pasaporte y, en algunos bancos, la matrícula consular. Cada banco o cooperativa decide qué documentos acepta, así que pregunta antes de ir. Tener una cuenta te da un lugar más seguro para tu dinero que guardarlo en casa. | Banks must verify your identity, but many accept other documents instead of a Social Security number, such as an ITIN, a passport, and at some banks, a consular ID (matrícula consular). Each bank or credit union decides which documents it accepts, so ask before you go. Having an account gives your money a safer place than keeping it at home. |

### Q5 — monthly fees. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Tu cuenta cobra un cargo mensual de mantenimiento. ¿Cuál es una forma común de evitarlo? | Your account charges a monthly maintenance fee. What is a common way to avoid it? |
| Option 0 ✓ | Cumplir el requisito del banco, como un saldo mínimo o un depósito directo | Meet the bank’s requirement, such as a minimum balance or a direct deposit |
| Option 1 | Sacar todo tu dinero cada mes | Take out all your money every month |
| Option 2 | Abrir una tarjeta de crédito nueva | Open a new credit card |
| Option 3 | No se puede evitar nunca | It can never be avoided |
| Explanation | Muchos bancos no cobran el cargo mensual si cumples un requisito, como mantener un saldo mínimo o recibir un depósito directo (direct deposit) de tu sueldo. Los requisitos y los cargos cambian de un banco a otro, y algunas cuentas no cobran cargo mensual. Antes de abrir una cuenta, pide la lista de cargos (fee schedule) y compárala con otras opciones. | Many banks waive the monthly fee if you meet a requirement, such as keeping a minimum balance or receiving a direct deposit of your pay. Requirements and fees vary from bank to bank, and some accounts have no monthly fee. Before opening an account, ask for the fee schedule and compare it with other options. |

---

## 4. Review record

A lesson enters a migration only when both columns are filled for it.

| Lesson | Bilingual review (owner): date, result | Financial-accuracy review (OA-004): reviewer, date, result |
| --- | --- | --- |
| `budgeting-101` (5 questions) | | |
| `credit-101` | | |
| `banking-101` | | |
| `taxes-101` | not drafted | |
| `investing-101` | not drafted | |
| `remittances-101` | not drafted | |
