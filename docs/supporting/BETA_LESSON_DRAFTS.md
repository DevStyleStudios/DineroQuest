# Beta Lesson Drafts

**Status:** DRAFT — NOT REVIEWED. Written by Claude Code (`DQ-AI-025`) under `DQ-DEC-022` for the six-lesson beta
floor (`02_MVP_SCOPE.md` section 6). **No draft enters the build** until its bilingual review (owner) and
financial-accuracy review (external reviewer, `OWNER_ACTIONS.md` OA-004) are recorded below. Drafts follow
`02` section 6: complete in both languages, active, an explanation for every question, material variation named,
and no individualized advice. Spanish and English were written together (`DQ-DEC-007`); English financial terms
appear in Spanish where a learner will meet them in the U.S. system.

Format matches the schema (`supabase/seed.sql`): four options, one correct (index from 0), one explanation per
question in each language. Lessons are about 5 minutes.

All six lessons are drafted (Taxes, Investing, and Remittances added under `DQ-DEC-023`, `DQ-AI-026`). Six lessons
remain the working target; the smaller beta (`BETA_FAST_TRACK_PLAN.md` section 4, option B) is the documented
contingency. **None of this content is reviewed, and none may be presented to testers as reviewed.**

**Answer positions (`DQ-AI-027`, 2026-11-09).** The app shows options in their stored order (nothing shuffles
them), and the first drafts put 23 of 27 correct answers at option 0, so a learner could pass by always choosing the
first. The correct option was moved so the positions are now 5 / 7 / 8 / 7 across options 0–3, with each lesson
using at least three positions; the distractors kept their order and no wording changed. Together with the
existing Budgeting questions (correct options 1, 2, 0) no position dominates. **For the reviewer:** the correct
option is also often the longest and most qualified one ("…if you qualify", "…up to a limit"); please flag any
question where length or hedging gives the answer away, and shorten or balance the options there.

---

## 1. `budgeting-101` — expansion from three to five questions

Questions 1–3 are the reviewed development fixture, unchanged. Two questions are added; the lesson's
`content_version` increments when it enters a migration. The owner reviewed questions 1–3 only as the internal
development reviewer (`DQ-DEC-006`); all five need the beta financial review.

**Variation to name:** the right size of an emergency fund depends on the household.

### Q4 — emergency fund. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Para qué sirve un fondo de emergencia? | What is an emergency fund for? |
| Option 0 | Para las vacaciones que ya planeaste | A vacation you already planned |
| Option 1 | Para pagar la renta de cada mes | Paying each month’s rent |
| Option 2 | Para comprar acciones en la bolsa | Buying stocks |
| Option 3 ✓ | Para gastos inesperados, como una reparación del carro o una cuenta médica | Unexpected expenses, like a car repair or a medical bill |
| Explanation | Un fondo de emergencia (emergency fund) es dinero apartado para gastos que no esperabas, como una reparación del carro o una cuenta médica. Tenerlo te ayuda a no depender de una tarjeta de crédito o de un préstamo cuando algo pasa. Muchas personas empiezan con una meta pequeña y la van aumentando; la cantidad adecuada depende de tus gastos y de tu situación. | An emergency fund is money set aside for expenses you didn’t expect, like a car repair or a medical bill. Having one helps you avoid relying on a credit card or a loan when something happens. Many people start with a small goal and build it up over time; the right amount depends on your expenses and your situation. |

### Q5 — tracking spending. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | Quieres saber a dónde se va tu dinero. ¿Cuál es una buena forma de empezar? | You want to know where your money goes. What is a good way to start? |
| Option 0 | Anotar solo las compras grandes | Write down only big purchases |
| Option 1 ✓ | Anotar o revisar todos tus gastos durante un mes | Write down or review all your spending for one month |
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

### Q2 — the habit that matters most. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué hábito suele ayudar más a tu puntaje de crédito? | Which habit usually helps your credit score the most? |
| Option 0 | Revisar tu propio puntaje muy seguido | Checking your own score often |
| Option 1 | Dejar un saldo pendiente en tu tarjeta cada mes | Leaving a balance on your card every month |
| Option 2 ✓ | Pagar tus cuentas a tiempo | Paying your bills on time |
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

### Q4 — free credit reports. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Dónde puedes pedir tus reportes de crédito gratis? | Where can you get your credit reports for free? |
| Option 0 | En cualquier sitio que te pida la contraseña de tu banco | On any site that asks for your bank password |
| Option 1 | Solo pagándole a un prestamista | Only by paying a lender |
| Option 2 | No se puede: solo los bancos pueden verlos | You can’t: only banks can see them |
| Option 3 ✓ | En AnnualCreditReport.com, el sitio oficial | At AnnualCreditReport.com, the official site |
| Explanation | Las tres agencias de crédito nacionales —Equifax, Experian y TransUnion— ofrecen tus reportes gratis en AnnualCreditReport.com, el sitio oficial autorizado por la ley federal. Revisarlos te ayuda a encontrar errores o cuentas que no reconoces. Ningún sitio legítimo para ver tu reporte necesita la contraseña de tu banco. | The three nationwide credit bureaus — Equifax, Experian, and TransUnion — offer your reports for free at AnnualCreditReport.com, the official site authorized by federal law. Reviewing them helps you find errors or accounts you don’t recognize. No legitimate site for viewing your report needs your bank password. |

### Q5 — starting a credit history. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | Todavía no tienes historial de crédito. ¿Cuál es una forma común de empezar a construirlo? | You don’t have a credit history yet. What is a common way to start building one? |
| Option 0 | Solicitar muchas tarjetas de crédito en la misma semana | Apply for many credit cards in the same week |
| Option 1 | Pagarle a alguien para que te dé un número nuevo para tu crédito | Pay someone to give you a new number for your credit |
| Option 2 ✓ | Usar una tarjeta de crédito asegurada para compras pequeñas y pagarla completa a tiempo | Use a secured credit card for small purchases and pay it in full on time |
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

### Q2 — deposit insurance. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué protege el seguro de la FDIC? | What does FDIC insurance protect? |
| Option 0 | El dinero que pierdes al invertir en acciones | Money you lose investing in stocks |
| Option 1 | Las compras que haces con tarjeta de débito | Purchases you make with a debit card |
| Option 2 | El dinero que guardas en tu casa | Money you keep at home |
| Option 3 ✓ | Tus depósitos en un banco asegurado si el banco quiebra, hasta un límite | Your deposits at an insured bank if the bank fails, up to a limit |
| Explanation | La FDIC, una agencia del gobierno federal, asegura los depósitos en bancos asegurados hasta $250,000 por depositante, por banco y por tipo de propiedad de la cuenta, si el banco quiebra. En las cooperativas de crédito (credit unions) existe una protección parecida a través de la NCUA. Este seguro no cubre inversiones como acciones, bonos o criptomonedas, aunque las compres en un banco. | The FDIC, a federal government agency, insures deposits at insured banks up to $250,000 per depositor, per bank, for each account ownership category, if the bank fails. Credit unions have similar protection through the NCUA. This insurance doesn’t cover investments like stocks, bonds, or crypto, even if you buy them through a bank. |

### Q3 — overdraft. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | Tienes $40 en tu cuenta de cheques y haces una compra de $60 con tu tarjeta de débito. Si el banco la aprueba, ¿qué puede pasar? | You have $40 in your checking account and make a $60 debit card purchase. If the bank approves it, what can happen? |
| Option 0 | No pasa nada, porque el banco la aprobó | Nothing, because the bank approved it |
| Option 1 | El banco pone $20 de regalo en tu cuenta | The bank adds $20 to your account as a gift |
| Option 2 ✓ | Tu saldo queda en negativo y el banco puede cobrarte un cargo por sobregiro | Your balance goes negative and the bank may charge an overdraft fee |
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

## 4. `taxes-101` — Taxes

| | Español | English |
| --- | --- | --- |
| Unit | Impuestos | Taxes |
| Unit description | Entiende lo básico de los impuestos sobre el ingreso en EE. UU. | Understand the basics of U.S. income taxes. |
| Lesson title | Impuestos: lo básico de tu declaración | Taxes: the basics of your tax return |
| Lesson description | Los formularios W-2 y 1099, el ITIN, qué significa un reembolso y dónde encontrar ayuda gratis. | W-2 and 1099 forms, the ITIN, what a refund means, and where to find free help. |

**Variation to name:** state income taxes differ by state (some have none); whether you must file depends on
income, filing status, and situation. **Education, not tax advice.**
**For the reviewer:** confirm the 1099-NEC description (withholding, self-employment tax, estimated payments), the
ITIN statements (tax purposes only; no work authorization or Social Security benefits; Form W-7), the refund
wording including refundable credits, and the VITA eligibility wording (no dollar figure on purpose; it changes
yearly).

### Q1 — the W-2. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | Trabajas como empleado para una empresa. ¿Qué formulario te da tu empleador para tu declaración de impuestos? | You work as an employee for a company. What form does your employer give you for your tax return? |
| Option 0 | El formulario W-4 | Form W-4 |
| Option 1 | Un recibo de pago de renta | A rent receipt |
| Option 2 ✓ | El formulario W-2 | Form W-2 |
| Option 3 | El formulario 1099-NEC | Form 1099-NEC |
| Explanation | El W-2 muestra cuánto ganaste en el año y cuántos impuestos te retuvieron de tu sueldo. Tu empleador te lo envía a principios de año para que hagas tu declaración. El W-4 es otro formulario: lo llenas tú para decirle a tu empleador cuánto retener. Si trabajas por tu cuenta como contratista, podrías recibir un 1099-NEC en lugar de un W-2. | Form W-2 shows how much you earned during the year and how much tax was withheld from your pay. Your employer sends it early in the year so you can file your return. Form W-4 is different: you fill it out to tell your employer how much to withhold. If you work for yourself as a contractor, you might receive a 1099-NEC instead of a W-2. |

### Q2 — the 1099-NEC. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Recibes un formulario 1099-NEC por trabajos que hiciste por tu cuenta. ¿Qué suele significar? | You receive a Form 1099-NEC for work you did on your own. What does it usually mean? |
| Option 0 ✓ | Que nadie retuvo impuestos de esos pagos y te toca a ti pagarlos | That no one withheld taxes from those payments, and paying them is up to you |
| Option 1 | Que ya pagaste todos tus impuestos | That you already paid all your taxes |
| Option 2 | Que no tienes que declarar ese dinero | That you don’t have to report that money |
| Option 3 | Que eres empleado de esa empresa | That you are that company’s employee |
| Explanation | El 1099-NEC reporta pagos por trabajo independiente, y normalmente nadie retiene impuestos de esos pagos. Por eso podrías deber impuesto sobre el ingreso y también el impuesto de trabajo por cuenta propia (self-employment tax), que cubre el Seguro Social y Medicare. Muchas personas que trabajan por su cuenta hacen pagos estimados durante el año para no deber todo junto. | Form 1099-NEC reports payments for independent work, and usually no one withholds taxes from them. That means you may owe income tax and also self-employment tax, which covers Social Security and Medicare. Many people who work for themselves make estimated payments during the year so they don’t owe it all at once. |

### Q3 — the ITIN. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | No puedes obtener un número de Seguro Social. ¿Qué número puedes pedirle al IRS para declarar impuestos? | You can’t get a Social Security number. What number can you request from the IRS to file taxes? |
| Option 0 | Un número de cuenta bancaria | A bank account number |
| Option 1 | Un número de licencia de manejar | A driver’s license number |
| Option 2 | Ninguno: sin Seguro Social no se puede declarar | None: you can’t file without a Social Security number |
| Option 3 ✓ | Un ITIN (Número de Identificación Personal del Contribuyente) | An ITIN (Individual Taxpayer Identification Number) |
| Explanation | El IRS da el ITIN a personas que necesitan declarar impuestos pero no pueden obtener un número de Seguro Social, sin importar su estatus migratorio. Se solicita con el formulario W-7. El ITIN sirve solo para impuestos: no te autoriza a trabajar ni te da beneficios del Seguro Social. | The IRS issues ITINs to people who need to file taxes but can’t get a Social Security number, regardless of immigration status. You apply with Form W-7. An ITIN is for taxes only: it doesn’t authorize you to work or give you Social Security benefits. |

### Q4 — what a refund means. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué suele significar recibir un reembolso (refund) de impuestos? | What does getting a tax refund usually mean? |
| Option 0 | Que el gobierno te regala dinero extra sin ninguna razón | That the government gives you extra money for no reason |
| Option 1 ✓ | Que durante el año pagaste más impuestos de los que debías | That you paid more tax during the year than you owed |
| Option 2 | Que cometiste un error en tu declaración | That you made a mistake on your return |
| Option 3 | Que no tienes que declarar el próximo año | That you don’t have to file next year |
| Explanation | Muchas veces, un reembolso significa que te retuvieron o pagaste más impuestos de los que debías, y el IRS te devuelve la diferencia. También puede venir de ciertos créditos reembolsables, como el Crédito por Ingreso del Trabajo (EITC), si calificas. Un reembolso grande no es dinero extra: en gran parte es tu propio dinero que se quedó retenido durante el año. | Often, a refund means more tax was withheld or paid than you owed, and the IRS returns the difference. It can also come from certain refundable credits, like the Earned Income Tax Credit (EITC), if you qualify. A large refund isn’t extra money: much of it is your own money that was held during the year. |

### Q5 — free help and red flags. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Cuál es una forma de recibir ayuda gratis para preparar tu declaración? | What is one way to get free help preparing your tax return? |
| Option 0 | Un preparador que te cobra un porcentaje de tu reembolso | A preparer who charges a percentage of your refund |
| Option 1 | Alguien que te pide firmar una declaración en blanco | Someone who asks you to sign a blank return |
| Option 2 ✓ | El programa VITA del IRS, si calificas | The IRS VITA program, if you qualify |
| Option 3 | Una persona que promete un reembolso más grande sin ver tus documentos | A person who promises a bigger refund without seeing your documents |
| Explanation | El programa VITA (Volunteer Income Tax Assistance) prepara declaraciones gratis para personas que califican, por ejemplo si tus ingresos están por debajo de un límite que cambia cada año; muchos sitios ofrecen ayuda en español. Nunca firmes una declaración en blanco, y desconfía de quien cobra según el tamaño de tu reembolso o te promete más dinero sin ver tus documentos: tú eres responsable de lo que dice tu declaración. | The VITA (Volunteer Income Tax Assistance) program prepares returns for free for people who qualify, for example if your income is below a limit that changes each year; many sites offer help in Spanish. Never sign a blank return, and be wary of anyone who charges based on the size of your refund or promises you more money without seeing your documents: you are responsible for what your return says. |

---

## 5. `investing-101` — Investing

| | Español | English |
| --- | --- | --- |
| Unit | Inversiones | Investing |
| Unit description | Conoce cómo funcionan las inversiones y sus riesgos. | Learn how investments work and what their risks are. |
| Lesson title | Inversiones: riesgo y diversificación | Investing: risk and diversification |
| Lesson description | Qué es una acción, por qué más ganancia suele traer más riesgo, cómo repartir tu dinero y qué es el “match” de un 401(k). | What a stock is, why higher returns usually mean more risk, how to spread your money, and what a 401(k) “match” is. |

**Variation to name:** what suits a person depends on goals, timeline, and tolerance for risk; 401(k) rules and
matches vary by employer. **Education, not investment advice:** no question recommends a product.
**For the reviewer:** confirm Q4 reads as a general principle, not advice; the 401(k) vesting and early-withdrawal
wording; and the fraud warning in Q2.

### Q1 — what a stock is. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | Si compras una acción (stock) de una empresa, ¿qué tienes? | If you buy a share of a company’s stock, what do you have? |
| Option 0 | Un préstamo que le hiciste a la empresa | A loan you made to the company |
| Option 1 | Una cuenta de ahorros asegurada | An insured savings account |
| Option 2 | Un pago garantizado cada mes | A guaranteed monthly payment |
| Option 3 ✓ | Una pequeña parte de la empresa | A small piece of the company |
| Explanation | Una acción te hace dueño de una pequeña parte de la empresa. Su valor puede subir o bajar, y puedes perder dinero. Un bono (bond), en cambio, es como un préstamo a una empresa o a un gobierno que paga intereses, y también tiene riesgos. Ni las acciones ni los bonos están asegurados por la FDIC. | A share of stock makes you an owner of a small piece of the company. Its value can go up or down, and you can lose money. A bond, on the other hand, is like a loan to a company or a government that pays interest, and it has risks too. Neither stocks nor bonds are insured by the FDIC. |

### Q2 — risk and return. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | En general, ¿qué pasa con las inversiones que pueden dar ganancias más altas? | In general, what is true of investments that can earn higher returns? |
| Option 0 | No tienen ningún riesgo | They have no risk at all |
| Option 1 ✓ | Suelen tener más riesgo de perder dinero | They usually carry more risk of losing money |
| Option 2 | Siempre están garantizadas por el gobierno | They are always guaranteed by the government |
| Option 3 | Pagan lo mismo que una cuenta de ahorros | They pay the same as a savings account |
| Explanation | Por lo general, mientras más alta es la ganancia posible, más alto es el riesgo de perder dinero. Ninguna inversión puede prometer ganancias altas sin riesgo. Si alguien te garantiza ganancias altas y rápidas, es una señal común de fraude. | Generally, the higher the possible return, the higher the risk of losing money. No investment can promise high returns with no risk. If someone guarantees you high, fast returns, that is a common sign of fraud. |

### Q3 — diversification. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | ¿Qué significa diversificar tus inversiones? | What does it mean to diversify your investments? |
| Option 0 ✓ | Repartir tu dinero entre muchas inversiones distintas | Spreading your money across many different investments |
| Option 1 | Poner todo tu dinero en una sola empresa | Putting all your money in one company |
| Option 2 | Cambiar de inversión cada semana | Switching investments every week |
| Option 3 | Guardar todo el dinero en efectivo en casa | Keeping all your money in cash at home |
| Explanation | Diversificar es repartir tu dinero entre muchas inversiones, para que si a una le va mal no pierdas todo. Una forma común es usar fondos, como los fondos indexados (index funds), que incluyen acciones de muchas empresas a la vez. Diversificar reduce el riesgo, pero no lo elimina. | Diversifying means spreading your money across many investments, so that if one does badly you don’t lose everything. A common way is through funds, like index funds, that hold stock in many companies at once. Diversifying reduces risk, but it doesn’t eliminate it. |

### Q4 — money you need soon. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | Vas a necesitar un dinero en unos meses para pagar la renta. En general, ¿dónde se suele guardar el dinero que vas a usar pronto? | You’ll need some money in a few months to pay rent. In general, where is money you’ll use soon usually kept? |
| Option 0 | En acciones de una sola empresa | In one company’s stock |
| Option 1 | En una inversión que sube y baja mucho de valor | In an investment whose value goes up and down a lot |
| Option 2 ✓ | En una cuenta de ahorros asegurada | In an insured savings account |
| Option 3 | En una inversión que alguien te prometió que se duplicaría | In an investment someone promised would double |
| Explanation | El dinero que vas a necesitar pronto se suele guardar donde su valor no baje, como una cuenta de ahorros asegurada. Las inversiones que suben y bajan de valor se usan más para metas a largo plazo, porque si necesitas el dinero en un mal momento podrías tener que venderlas con pérdida. | Money you’ll need soon is usually kept where its value won’t drop, like an insured savings account. Investments that rise and fall in value are used more for long-term goals, because if you need the money at a bad moment you might have to sell at a loss. |

### Q5 — the 401(k) match. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | Tu empleador ofrece un plan 401(k) y pone dinero extra, un “match”, si tú también aportas. ¿Qué es ese “match”? | Your employer offers a 401(k) plan and adds extra money, a “match,” if you contribute too. What is that “match”? |
| Option 0 | Un préstamo que tienes que devolver | A loan you have to pay back |
| Option 1 | Un cargo por usar el plan | A fee for using the plan |
| Option 2 | Un impuesto adicional sobre tu sueldo | An extra tax on your pay |
| Option 3 ✓ | Dinero que tu empleador agrega a tu cuenta de retiro cuando tú aportas | Money your employer adds to your retirement account when you contribute |
| Explanation | El “match” es dinero que tu empleador agrega a tu cuenta 401(k) según lo que tú aportas, hasta un límite. Las reglas cambian de un empleador a otro: a veces tienes que trabajar cierto tiempo para quedarte con ese dinero (vesting). El dinero del 401(k) se invierte, así que su valor puede subir o bajar, y sacarlo antes de la edad de retiro normalmente tiene impuestos y penalidades. | The “match” is money your employer adds to your 401(k) based on what you contribute, up to a limit. The rules vary by employer: sometimes you have to work there a certain time to keep that money (vesting). 401(k) money is invested, so its value can go up or down, and taking it out before retirement age usually brings taxes and penalties. |

---

## 6. `remittances-101` — Remittances

| | Español | English |
| --- | --- | --- |
| Unit | Remesas | Remittances |
| Unit description | Envía dinero a otro país sabiendo cuánto cuesta y cuáles son tus derechos. | Send money abroad knowing what it costs and what your rights are. |
| Lesson title | Remesas: envía dinero sin pagar de más | Remittances: send money without overpaying |
| Lesson description | El costo total de un envío, lo que la empresa debe decirte antes de pagar, cómo cancelar y cómo evitar estafas. | The total cost of a transfer, what the company must tell you before you pay, how to cancel, and how to avoid scams. |

**Variation to name:** fees and exchange rates vary by provider, destination, amount, and how you pay; the federal
rule’s protections have conditions (for example, a minimum amount and providers above a certain size).
**For the reviewer:** confirm the remittance-rule statements (prepayment disclosure and receipt; cancellation
generally within 30 minutes if the money has not been picked up; 180 days to report an error), and the FTC
reporting site.

### Q1 — the total cost. Correct: 1

| | Español | English |
| --- | --- | --- |
| Prompt | Al enviar dinero a otro país, ¿qué debes comparar para saber cuánto te cuesta en total? | When you send money to another country, what should you compare to know the total cost? |
| Option 0 | Solo la tarifa de envío | Only the transfer fee |
| Option 1 ✓ | La tarifa de envío y el tipo de cambio | The transfer fee and the exchange rate |
| Option 2 | Solo qué tan rápido llega | Only how fast it arrives |
| Option 3 | Solo lo que dice la publicidad | Only what the ads say |
| Explanation | El costo de una remesa tiene dos partes: la tarifa de envío y el tipo de cambio (exchange rate). Muchas empresas dan un tipo de cambio menos favorable que el del mercado y se quedan con la diferencia. Por eso, lo más útil es comparar cuánto dinero recibirá la otra persona en su moneda. | A remittance costs you in two ways: the transfer fee and the exchange rate. Many companies give a less favorable rate than the market rate and keep the difference. That’s why the most useful comparison is how much money the other person will receive in their currency. |

### Q2 — what you must be told before paying. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | Por regla federal, ¿qué debe darte generalmente una empresa de remesas antes de que pagues? | Under a federal rule, what must a remittance company generally give you before you pay? |
| Option 0 | Nada; solo el recibo al final | Nothing; just a receipt at the end |
| Option 1 | Una promesa de que el dinero llega en una hora | A promise that the money arrives within an hour |
| Option 2 ✓ | Un aviso con la tarifa, el tipo de cambio y cuánto recibirá la otra persona | A notice with the fee, the exchange rate, and how much the other person will receive |
| Option 3 | Un descuento obligatorio | A required discount |
| Explanation | Una regla federal de protección al consumidor pide que, antes de que pagues, la empresa te informe la tarifa, el tipo de cambio y cuánto recibirá la otra persona. Después de pagar, debes recibir un recibo que dice cuándo estará disponible el dinero y cómo cancelar o reportar un problema. Guarda ese recibo. | A federal consumer protection rule requires that, before you pay, the company tell you the fee, the exchange rate, and how much the other person will receive. After you pay, you should get a receipt that says when the money will be available and how to cancel or report a problem. Keep that receipt. |

### Q3 — cancelling. Correct: 3

| | Español | English |
| --- | --- | --- |
| Prompt | Acabas de pagar una remesa y ves un error en el nombre de quien la recibe. En general, ¿cuánto tiempo tienes para cancelarla y recuperar tu dinero? | You just paid for a remittance and notice a mistake in the recipient’s name. In general, how long do you have to cancel it and get your money back? |
| Option 0 | No se puede cancelar nunca | It can never be cancelled |
| Option 1 | Un año completo | A full year |
| Option 2 | Solo si pagas una multa | Only if you pay a fine |
| Option 3 ✓ | Generalmente 30 minutos, si el dinero todavía no se ha recogido | Generally 30 minutes, if the money hasn’t been picked up yet |
| Explanation | En general, puedes cancelar una remesa dentro de los 30 minutos después de pagarla y recibir todo tu dinero de vuelta, si todavía no se ha recogido. Si después encuentras un error, como una cantidad equivocada, generalmente tienes 180 días para reportarlo a la empresa. Tu recibo explica cómo hacerlo. | In general, you can cancel a remittance within 30 minutes after paying and get all your money back, if it hasn’t been picked up yet. If you find an error later, like a wrong amount, you generally have 180 days to report it to the company. Your receipt explains how. |

### Q4 — scams. Correct: 0

| | Español | English |
| --- | --- | --- |
| Prompt | Alguien que conociste en internet te pide que le envíes dinero por una remesa para una emergencia. ¿Qué es lo más seguro? | Someone you met online asks you to send them money by remittance for an emergency. What is the safest thing to do? |
| Option 0 ✓ | Desconfiar y no enviarlo: es una señal común de estafa | Be suspicious and don’t send it: it’s a common sign of a scam |
| Option 1 | Enviarlo rápido para ayudar | Send it quickly to help |
| Option 2 | Enviarlo, porque una remesa siempre se puede recuperar | Send it, because a remittance can always be recovered |
| Option 3 | Pedirle primero sus datos bancarios | Ask for their bank details first |
| Explanation | Los estafadores suelen pedir remesas porque, una vez que alguien recoge el dinero, normalmente no se puede recuperar. Envía dinero solo a personas que conoces en persona. Si crees que te quisieron estafar, puedes reportarlo a la Comisión Federal de Comercio (FTC) en ReportFraud.ftc.gov. | Scammers often ask for remittances because once someone picks up the money, it usually can’t be recovered. Only send money to people you know in person. If you think someone tried to scam you, you can report it to the Federal Trade Commission (FTC) at ReportFraud.ftc.gov. |

### Q5 — comparing two services. Correct: 2

| | Español | English |
| --- | --- | --- |
| Prompt | Quieres enviar $200. El servicio A no cobra tarifa, pero da un tipo de cambio peor. El servicio B cobra $5, pero da un tipo de cambio mejor. ¿Cómo sabes cuál te cuesta menos? | You want to send $200. Service A charges no fee but gives a worse exchange rate. Service B charges $5 but gives a better exchange rate. How do you know which costs you less? |
| Option 0 | Eligiendo siempre el que no cobra tarifa | By always choosing the one with no fee |
| Option 1 | Eligiendo siempre el que cobra más | By always choosing the one that charges more |
| Option 2 ✓ | Comparando cuánto dinero recibirá tu familia con cada uno | By comparing how much money your family will receive with each |
| Option 3 | No hay forma de saberlo | There’s no way to know |
| Explanation | Un envío “sin tarifa” puede costarte más si el tipo de cambio es peor. Para comparar, fíjate en cuánto dinero recibirá la otra persona en su moneda con cada servicio; la empresa debe mostrártelo antes de que pagues. El que entrega más dinero por los mismos $200 es el que menos te cuesta. | A “no fee” transfer can cost you more if the exchange rate is worse. To compare, look at how much money the other person will receive in their currency with each service; the company must show you before you pay. The one that delivers more money for the same $200 is the one that costs you less. |

---

## 7. Review record

A lesson enters a migration only when both columns are filled for it.

| Lesson | Bilingual review (owner): date, result | Financial-accuracy review (OA-004): reviewer, date, result |
| --- | --- | --- |
| `budgeting-101` (5 questions) | | |
| `credit-101` | | |
| `banking-101` | | |
| `taxes-101` | | |
| `investing-101` | | |
| `remittances-101` | | |
