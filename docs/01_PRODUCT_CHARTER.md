# DineroQuest Product Charter

```text
Document: 01_PRODUCT_CHARTER.md
Product: DineroQuest
Status: ACTIVE — CANONICAL
Version: 0.4
Last updated: 2026-10-01
Governing index: 00_PROJECT_INDEX.md
Implementation gate: OPEN (controlled Slice 01 only)
```

> **2026-09-11 amendment:** Public product positioning updated to “bilingual by design” under `DQ-DEC-007` (sections 3, 4, and 5). The primary user, problem, core loop, and validation definition are unchanged.

> **2026-10-01 amendment (v0.4):** Energy added as a principle in section 5 under `DQ-DEC-015`, in the wording the Product Owner approved. It qualifies “Gamification must reinforce learning and must not manipulate engagement” (section 5) and “without coercive engagement patterns” (section 8) for energy; both still hold for every other mechanic. The primary user, problem, value proposition, and core loop are unchanged.

## 1. Charter purpose

This charter defines DineroQuest’s stable product identity, purpose, and principles. It governs what the product exists to accomplish as it evolves. It does not define the initial capability inventory; `02_MVP_SCOPE.md` will govern that boundary. Future features must remain consistent with this charter. A conflicting capability must be rejected or require a formal charter amendment.

## 2. The problem

Many Spanish-first adults must navigate an unfamiliar U.S. financial system whose concepts, terminology, expectations, and consequences are fragmented across institutions, products, disclosures, and English-first materials. Translation alone does not create comprehension when a financial term depends on understanding the surrounding process, risks, and institutional context.

Existing education may be intimidating, generic, overly technical, culturally disconnected, or offered only when a product is being sold. Learners may rely on inconsistent explanations when making decisions. Misunderstanding can contribute to avoidable fees, damaged credit, missed opportunities, or exposure to fraud. This is not a deficiency in the learner; it is a gap in accessible systems and learning design. Learners need a respectful, low-pressure environment to build practical understanding before or alongside real financial decisions.

## 3. Target user

DineroQuest’s primary user is a Spanish-dominant or Spanish-preferring adult learning to navigate everyday financial life in the United States who wants practical, respectful explanations without disclosing private financial-account information.

This user may be an immigrant, a first-generation household member, a bilingual adult who prefers financial explanations in Spanish, an adult helping their household, or a learner with any level of prior knowledge. DineroQuest is bilingual by design and built for English and Spanish: it is available in both languages, and neither is positioned as secondary. Spanish and English are each complete, peer-quality experiences that support bilingual learning and broader access (`DQ-DEC-007`).

Secondary stakeholders may include family members, community educators, financial-literacy organizations, and trusted financial institutions. They may support awareness or learning, but they are not the primary user. This charter does not commit DineroQuest to linked accounts, administrative tools, institutional deployments, or household sharing.

## 4. Core value proposition

**DineroQuest gives adults learning to navigate everyday U.S. financial life a practical and encouraging way to understand financial concepts through short, game-based lessons built for English and Spanish, without requiring access to their private financial accounts.**

The product is intended to make financial learning understandable, relevant, respectful, and achievable through practical explanations, participation, progress, and a privacy-respecting environment. It does not promise wealth, improved credit, product approval, debt elimination, investment returns, or guaranteed outcomes.

## 5. Product principles

### Bilingual by design, not translated afterward
Spanish and English are both first-class product languages, and each must be a complete, peer-quality experience. Product, content, and design work support both languages from inception; Spanish is never a later translation layer, and neither language is positioned as secondary (`DQ-DEC-007`). Content must be written or adapted for natural comprehension in each language rather than mechanically translated, while useful English financial terminology may be shown in Spanish content to help learners function in the U.S. system.

### Practical before encyclopedic
Teach concepts users are likely to encounter in real financial life. Prefer useful understanding, decision context, and common consequences over exhaustive academic coverage.

### Respect without judgment
Do not shame users for debt, income, immigration background, financial history, mistakes, or prior knowledge. Wrong answers must lead to explanation and encouragement, not humiliation.

### Explain the system, not merely vocabulary
Teach how institutions, products, incentives, rules, and consequences connect. Translating a term is insufficient when the underlying process remains unclear.

### Privacy by design
Core education must not depend on bank credentials, balances, transaction histories, credit reports, Social Security numbers, contacts, or precise location. Collect only what is necessary for learning and product operation.

### Confidence through active learning
Use practice, scenarios, repetition, feedback, and visible progress rather than passive reading alone. Gamification must reinforce learning and must not manipulate engagement.

### Energy (v0.4)
DineroQuest paces learning with energy: each answer uses energy, a mistake uses more, and energy refills over time. Energy never shames a learner, never sends a reminder or notification, never warns of loss, and never hides or withdraws progress already earned. Any paid or advertising-based refill requires a separate commercial and legal decision before it is built.

### Accuracy over false simplicity
Use plain language without becoming misleading. Clearly identify when a topic varies by state, institution, household, tax status, or individual circumstance.

### Education, not individualized advice
DineroQuest may explain terminology, processes, tradeoffs, risks, and options. It must not present generalized educational content as personalized financial, tax, legal, credit, or investment advice.

### Essential knowledge remains accessible
Critical financial-safety and foundational education should not be withheld merely to force payment. Detailed free-versus-premium boundaries belong in scope and commercial documentation, not this charter.

## 6. What DineroQuest is not

DineroQuest is not:

- a bank, credit union, lender, mortgage broker, credit-repair company, tax-preparation service, remittance provider, payment wallet, investment adviser, or broker-dealer;
- a budgeting account aggregator, credit-report monitoring service, or personalized financial adviser;
- a substitute for licensed legal, tax, credit, financial, or investment professionals;
- a “get rich” product or a product that guarantees financial outcomes;
- a public social network;
- a system that requires private financial-account data to provide basic education; or
- a generic English-first application with Spanish added as a secondary translation layer.

## 7. Core product loop

1. The learner chooses a preferred language and enters the learning experience.
2. The learner selects a relevant topic or continues the recommended path.
3. DineroQuest presents a practical learning activity.
4. The learner actively answers, evaluates, or applies the concept.
5. DineroQuest provides immediate, respectful feedback and explanation.
6. The learner sees progress and understands what to learn next.
7. The learner returns and gradually builds understanding of the U.S. financial system.

Learning is the purpose of this loop. XP, streaks, hearts, badges, and similar mechanics are supporting mechanisms, not the product’s primary value. Gamification must not outweigh comprehension. The loop should create achievable progress without fear-based punishment or loss.

## 8. Definition of successful validation

Successful validation requires evidence that DineroQuest’s stated problem, primary user, and value proposition are correct.

### Problem validation
The intended user experiences difficulty accessing clear, practical, culturally respectful explanations of the U.S. financial system.

### Solution validation
Spanish-first users find short, bilingual, active lessons natural, clear, useful, and acceptable, and can complete the core learning loop without direct assistance.

### Behavioral validation
Users voluntarily complete lessons, return, and progress without coercive engagement patterns. Gamification supports rather than distracts from learning.

### Learning validation
Users report increased understanding or confidence and can recall, explain, or apply selected concepts after completing lessons. The product must avoid causing material misunderstanding of financial concepts.

### Trust validation
Users perceive DineroQuest as respectful, understandable, and protective of personal information. They understand that bank-account access is not required for basic education.

The experience must demonstrate enough value to justify continued investment. Exact thresholds belong in `12_RELEASE_AND_OPERATIONS.md`, `BETA_TEST_PLAN.md`, and applicable metrics documentation. This charter defines what must be demonstrated; release documents define numeric gates and measurement methods. High engagement alone does not prove validation when comprehension, trust, or learning outcomes are weak.

## 9. Charter boundaries and amendment rule

`01_PRODUCT_CHARTER.md` governs DineroQuest’s stable product identity and principles. `02_MVP_SCOPE.md` governs the initial capability boundary. The broader original product specification remains a vision source, not the active MVP contract. A feature does not become a commitment merely because it appears in a roadmap, prototype, design, prompt, chat, or historical specification.

Every new capability must be evaluated against this charter. Changes to the primary user, problem, value proposition, principles, or core loop require a deliberate amendment. Feature, interface, architecture, or sequencing changes do not require rewriting the charter unless they materially alter product identity. After explicit manual approval, the status may change to `ACTIVE — CANONICAL`.
