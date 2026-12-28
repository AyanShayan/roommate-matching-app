# C. Risk register

## Rates and prices

| Value | Calculation | Source |
|---|---|---|
| 1 hour of work = 2,899 KZT | 463,834 KZT per month ÷ 160 hours | Average monthly wage in Kazakhstan, Q3 2026: Bureau of National Statistics, https://stat.gov.kz/ru/industries/laborand-income/stat-wags/. 160 hours is my assumption (4 weeks of 40 hours) |
| Fine = 648,750 KZT | 150 MCI × 4,325 KZT | Code on Administrative Offences, Article 79, part 3, fine for an individual: https://kodeksy-kz.com/ka/ob_administrativnyh_pravonarusheniyah/79.htm. The MCI of 2026 is 4,325 KZT; the value changes every year |

The work is not paid, so the hours are valued at the average wage. Hours of impact for R-01 to R-03 come from Sketch 3. Probabilities are my estimates, not measurements.

## Register

Expected cost = probability × cost impact, where cost impact = hours × rate + direct cost. The list is sorted by expected cost.

| ID | Risk | Cause | Consequence | Probability | Impact, KZT | Expected cost, KZT | Owner | Response |
|---|---|---|---|---|---|---|---|---|
| R-01 | Not enough labeled student pairs | Few volunteers; both students of a pair must answer | The model cannot be trained or evaluated, NFR-09 stays unproven | 70% | 57,980 | 70% × (20 h × 2,899) = 70% × 57,980 = **40,586** | Ayan Matayev | Reduce: collect pairs in Sprint 1 with a form, before the app exists |
| R-02 | Schedule delay | Two people with 6 hours a week each, winter holidays and other courses | Integration and testing time shrinks, Must items are late | 50% | 72,475 | 50% × (25 h × 2,899) = 50% × 72,475 = **36,238** | Ayan Matayev | Reduce: MVP cut to 63 h, reserve hours, weekly check of hours |
| R-05 | Personal data are exposed or stored against the law | Weak access checks, answers kept outside Kazakhstan or in the public repository | Fine, loss of trust, data collection stops | 5% | 677,740 | 5% × (10 h × 2,899 + 648,750) = 5% × 677,740 = **33,887** | Mirasbek Idiatulla | Avoid and reduce: database in Kazakhstan, access tests in Sprint 1, no names sent to the ML Service, answers for training collected without names |
| R-03 | The model does not beat the baseline | Small dataset, weak features, or the rules are already good | SC2 is not met, features and data must be revised | 50% | 43,485 | 50% × (15 h × 2,899) = 50% × 43,485 = **21,742** | Mirasbek Idiatulla | Accept with a fallback: rules rank candidates until a model passes the gate (ADR-2) |
| R-04 | Mobile App and Backend API do not fit together | Contracts change while two people build the two parts | Rework of screens and requests | 40% | 34,788 | 40% × (12 h × 2,899) = 40% × 34,788 = **13,915** | Ayan Matayev | Reduce: agree the OpenAPI file before each sprint and test against it |
| R-07 | Answers are careless or untrue | Students skip through questions or present themselves better | Noisy labels and wrong matches | 40% | 28,990 | 40% × (10 h × 2,899) = 40% × 28,990 = **11,596** | Ayan Matayev | Reduce: at most 12 questions, one repeated check question, drop inconsistent answer sets |
| R-06 | Students cannot complete core tasks | Long questionnaire, unclear explanations | NFR-04 fails, screens are redesigned | 30% | 23,192 | 30% × (8 h × 2,899) = 30% × 23,192 = **6,958** | Ayan Matayev | Reduce: try the Figma prototype with 2 students in Sprint 1 |
| R-08 | No suitable server for the final demo | The ML Service and the database need a paid or unstable host | The demo cannot be shown from the server | 30% | 17,394 | 30% × (6 h × 2,899) = 30% × 17,394 = **5,218** | Mirasbek Idiatulla | Reduce: keep a local start script and a recorded demo as backup |

Total expected cost: 170,140 KZT.

R-05 is third although it is unlikely, because one case is expensive. R-03 was third in Sketch 3, so it also has a plan. Risks of the Mobile App, the schedule and the data collection are mine; risks of the model and the server belong to Mirasbek Idiatulla, who builds these parts.

## Response plans

| Risk | Trigger | Action |
|---|---|---|
| R-01 Not enough labeled student pairs | On 10 January fewer than 50 labeled pairs are collected (half of the 100 needed). | I invite 10 more students in person within 3 days. If there are fewer than 100 pairs on 17 January, collection continues in Sprint 2 with my 5 reserve hours, and the app ranks by rules. |
| R-02 Schedule delay | At the weekly check on Sunday, unfinished Must work of either developer is more than 3 hours behind the plan. | The reserve hours are used on the same day. If the delay stays above 3 hours after one week, FR-12 (questionnaire update) moves to Should and frees 3 hours; I agree this with the supervisor. |
| R-05 Personal data are exposed or stored against the law | Test SEC-01 fails, or a file with answers of students is found in the repository or on a server outside Kazakhstan. | Mirasbek takes the server offline or removes the file the same day, corrects the cause and repeats the test. I inform the supervisor and the affected students. |
| R-03 The model does not beat the baseline | The evaluation gate reports FAILED on at least 100 real pairs. | The ML Service keeps the rules (this is automatic). The result is reported as it is. Mirasbek then compares Random Forest and Gradient Boosting, after the course if no hours are left. |

## Link to the first pre-defense register

| PA2 | Pre-Defense 1 |
|---|---|
| R-01 | R01 |
| R-02 | R03, R12 |
| R-03 | R02 |
| R-04 | R04 |
| R-05 | R05 |
| R-06 | R06 |
| R-07 | R07 |
| R-08 | R09 |

R08, R10 and R11 of the first register (feedback changes, Git conflicts, unverified sources) stay under observation there; they have no separate cost here.
