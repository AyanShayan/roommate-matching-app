# I. Standards mapping, national requirements and AI Use Statement

## 1. ISO/IEC/IEEE 29148:2018, requirements engineering

Based on the public overview (https://www.iso.org/standard/72089.html). The full text was not used, so this is a mapping to its guidance and not a claim of conformity.

| Guidance in the overview | Requirement | How it is applied |
|---|---|---|
| A well-formed requirement | FR-06 | One "shall" sentence, one actor, one condition that can be checked |
| Attributes of a requirement | FR-07 | Identifier, type, priority, acceptance criterion, test, and change history in `A-srs.md` |
| Verifiable requirements | NFR-01 | Numbers, load and measurement are stated (95%, 2 s, 5 s, 100 candidates, 5 users) |
| Requirements processes are iterative | NFR-09 | Changed after the proof of concept, with the reason recorded |
| Required information items | All | `A-srs.md` is the software requirements specification; `H-traceability.md` links it to design and tests |

## 2. ISO/IEC/IEEE 42010:2022, architecture description

Based on the public overview (https://www.iso.org/standard/74393.html).

| View | Stakeholders | Concerns | Viewpoint |
|---|---|---|---|
| Context (`01-context`) | Student, Administrator, supervisor | Who uses the system and what is outside it | C4 level 1 |
| Containers (`02-container`) | Developers, supervisor | Parts, technologies, where personal data go (NFR-02, NFR-03) | C4 level 2 |
| Components (`03a`, `03b`) | Developers | Responsibility of each module (NFR-06) | C4 level 3 |
| Sequence (`04-sequence-matches`) | Developers, testers | Order of calls, behavior on failure (FR-14) | UML sequence diagram |
| Data model (`05-data-model`) | Developers, Student | What is stored, deletion, integrity (FR-13, NFR-08) | UML class diagram |

Decisions and their rationale are recorded in `E-adr/`. The names of elements correspond across the views, as listed in `D-architecture.md`.

## 3. Check of national requirements

Prepared on 25 December 2026 from public sources. I am not a lawyer.

| Requirement | Source | Effect on the project | Where |
|---|---|---|---|
| Personal data are collected with the consent of the person; the consent names the operator, the data, the term and any transfer | Law of 21 May 2013 No. 94-V "On Personal Data and Their Protection", Article 8 | Consent is recorded before answers are saved; the text has a version | FR-13, `ConsentRecord` |
| Personal data are stored in a database in Kazakhstan | The same law, Article 12 | Server and backups in Kazakhstan | NFR-03, ADR-3 |
| After consent is withdrawn, processing stops within 15 working days | The same law, as amended by Law No. 231-VIII | Deleting the account removes all rows at once | FR-13 |
| Users are told that a service uses artificial intelligence | Law of 17 November 2025 No. 230-VIII "On Artificial Intelligence", Article 21 | Every screen with a score says that it is automated | NFR-10 |
| A person affected by automated decisions is informed about the procedure and may object | The same law, rights of users | The app recommends and does not decide; the student can hide the profile or delete the account | NFR-10, FR-20, FR-13 |

Laws: https://adilet.zan.kz/rus/docs/Z1300000094 (No. 94-V) and https://adilet.zan.kz/eng/docs/Z2500000230 (No. 230-VIII). Article 21 was read at https://zan.adilet.kz/ru/ob-iskusstvennom-intellekte-17-11-2025-no-230-viii/st-21/.

**Not checked against the law itself:** the rows on Articles 8 and 12 and on the 15 working days come from a commentary, https://metrium.kz/blog/personalnye-dannye-kazakhstan-2026-sait-politika. I must compare them with the text of the law before the discussion with the supervisor.

**Open question for the supervisor:** does the collection of labeled pairs from 30 students need an approval of the university?

### Record of the check with the supervisor

| Field | Entry |
|---|---|
| Date of the discussion | TO FILL IN |
| Supervisor | Tomiris Zhaksylyk |
| Result (accepted, or changes requested) | TO FILL IN |
| Answer to the open question | TO FILL IN |

## 4. AI Use Statement

| Tool | Used for |
|---|---|
| Claude (Anthropic) | Drafting of components A to I, the report and the slides; diagrams; code and tests of the proof of concept; search for public sources |
| Claude (Anthropic) | Mobile App in `mobile/`, my part: the code, the API contract (`docs/api/openapi.yaml`), the mock server, the tests and the README were written with Claude at my request |
| Claude (Anthropic) | Backend API in `backend/`, the partner's part (Mirasbek Idiatulla): the code, the database schema, the tests and the README were written with Claude at his request |

**My own input.** The work is based on the Project Sketch, which I wrote with Mirasbek Idiatulla without this tool: the goals, the rough requirements, the main risks, the design of the experiment and the available hours. For PA2 I decided the form of the submission (individual, with the partner's part shown separately), gave the course dates for the plan, and chose the content and number of the slides.

**Data.** No real student data were given to the tool. All numbers in `F-proof-of-concept.md` come from running the code in the repository.
