# A. Software Requirements Specification, version 2.0

Author: Ayan Matayev (SE-2402). Supervisor: Tomiris Zhaksylyk. Graduation project partner: Mirasbek Idiatulla (SE-2422), who submits his own work.

This version replaces version 1.0 (`docs/requirements/software-requirements-specification.md`). The identifiers FR-01 to FR-18 and NFR-01 to NFR-10 keep their meaning. FR-19 and FR-20 are new.

It contains 20 functional and 10 nonfunctional requirements. Priorities: Must, Should, Could, Won't (not in this course).

## Functional requirements

| ID | Type | Requirement | Priority | Acceptance criterion (pass or fail) | Test |
|---|---|---|---|---|---|
| FR-01 | Functional | **Registration.** The system shall let a student register with an email and a password. | Must | A valid email and a password of at least 8 characters return 201 and create one account; a second request with the same email returns 409 and creates none. | FT-01, FT-02 |
| FR-02 | Functional | **Sign-in and sign-out.** The system shall let a registered student sign in and sign out. | Must | Correct credentials return 200 and a session token; wrong credentials return 401; after sign-out the same token returns 401. | FT-03, FT-04, FT-20 |
| FR-03 | Functional | **Student profile.** The system shall let a student create, view and edit their own profile. | Must | Values saved with PUT are returned unchanged by GET; an edit of another student's profile returns 403. | FT-05 |
| FR-04 | Functional | **Lifestyle questionnaire.** The system shall let a student complete the lifestyle questionnaire. | Must | A full set of valid answers is saved; a missing or out-of-range answer returns 400, names the field and saves nothing. | FT-06, FT-07 |
| FR-05 | Functional | **Preferences and mandatory constraints.** The system shall let a student set budget, city and smoking preferences and mark each as mandatory or optional. | Must | Saved values and mandatory marks are returned unchanged; a minimum budget above the maximum returns 400. | FT-08 |
| FR-06 | Functional | **Candidate discovery.** The system shall exclude from the results the student and every candidate who breaks a mandatory constraint of either side. | Must | On a test set of 20 students the returned set equals the expected set; with no eligible candidates the response is 200 with an empty list and the app shows a message. | FT-09, FT-19 |
| FR-07 | Functional | **Compatibility prediction.** The system shall score each eligible pair with the trained model that passed the evaluation gate. | Must | With an approved model file the response has method "model", its version and one score from 0 to 1 per candidate; an invalid answer returns 422 and no score. | FT-10, FT-11 |
| FR-08 | Functional | **Ranking.** The system shall show eligible candidates in descending order of score. | Must | Scores in the list never increase from top to bottom; the same input in a different order gives an identical list. | FT-12 |
| FR-09 | Functional | **Compatibility explanation.** The system shall show the main similarities and differences between the student and a candidate. | Must | For each candidate the app shows at least one similarity or difference, and each one equals the stored answers of the pair. | FT-13 |
| FR-10 | Functional | **Candidate profile page.** The system shall open the full public profile of a selected candidate. | Should | Selecting a candidate opens that candidate's profile; the response contains no email; a deleted profile returns 404 and a message. | FT-14 |
| FR-11 | Functional | **Search filters.** The system shall let a student filter the list by budget and city without changing saved preferences. | Should | Two filters applied together return only candidates that meet both; Clear restores the full list. | FT-15 |
| FR-12 | Functional | **Questionnaire update.** The system shall let a student change saved answers. | Must | After a changed answer is saved, the next recommendation request uses the new value. | FT-16 |
| FR-13 | Functional | **Consent and account deletion.** The system shall record consent before collecting answers and shall let a student delete the account. | Must | Without a consent record, saving answers returns 403; after deletion no row with the student's id remains in any table. | FT-17, FT-21 |
| FR-14 | Functional | **Matching error handling.** If the ML Service fails, the system shall show an error message and no compatibility score. | Must | With the ML Service stopped, or with a damaged model file, the app shows the message and a Retry button, and the response contains no score. | FT-18 |
| FR-15 | Functional | **In-app chat.** The system shall let two students exchange messages. | Won't | A message reaches the addressed student; a third student who requests the conversation receives 403. | FT-22 |
| FR-16 | Functional | **Student status verification.** The system shall mark accounts whose university email was confirmed. | Could | The mark appears only after the emailed code is entered; a wrong code returns 400 and no mark. | FT-23 |
| FR-17 | Functional | **Reporting a student.** The system shall let a student report another student with a reason. | Could | A report with a reason is stored with status "open"; a report without a reason returns 400. | FT-24 |
| FR-18 | Functional | **Saved candidates.** The system shall let a student save and remove candidates. | Could | A saved candidate appears in the student's own list, disappears after removal and is absent from other students' lists. | FT-25 |
| FR-19 | Functional | **Report review and blocking.** The system shall let an administrator read the reason of each report and block an account. | Could | An administrator receives open reports with reasons; a student receives 403; a blocked account receives 403 at sign-in. | FT-26 |
| FR-20 | Functional | **Profile visibility.** The system shall let a student hide the profile from other students. | Should | While the profile is hidden, it is absent from every recommendation list; after it is shown again, it returns. | FT-27 |

## Nonfunctional requirements

| ID | Type | Requirement | Priority | Acceptance criterion (pass or fail) | Test |
|---|---|---|---|---|---|
| NFR-01 | Nonfunctional | **Performance.** The system shall respond within set time limits. | Must | With 100 candidates and 5 parallel users, at least 95% of 100 standard requests finish within 2 s and at least 95% of 100 recommendation requests within 5 s. | PERF-01 |
| NFR-02 | Nonfunctional | **Security.** The system shall protect passwords and private data. | Must | All stored passwords are bcrypt or Argon2 hashes; 100% of endpoints except registration and sign-in return 401 without a token. | SEC-01, SEC-04 |
| NFR-03 | Nonfunctional | **Privacy.** The system shall collect only documented fields and keep them in Kazakhstan. | Must | Every database field has a purpose in the field list; the database server is located in Kazakhstan; responses about other students contain 0 emails. | PRV-01, SEC-06 |
| NFR-04 | Nonfunctional | **Usability.** Students shall complete the core tasks without help. | Must | At least 80% of 5 to 8 test students complete each of the tasks UX-01 to UX-05 without help. | UX-01 to UX-05 |
| NFR-05 | Nonfunctional | **Reliability.** Repeated or failed requests shall not corrupt saved data. | Must | The same registration or questionnaire request sent 10 times leaves exactly one row. | REL-01 |
| NFR-06 | Nonfunctional | **Maintainability.** A new developer shall be able to start the system from the README. | Should | On a clean computer the README steps start all parts in at most 30 minutes, and 100% of merged pull requests have an approval of the other developer. | MNT-01 |
| NFR-07 | Nonfunctional | **Compatibility.** The Mobile App shall run on the supported Android versions. | Should | Tasks UX-01 to UX-05 pass on Android 13 and on Android 15. | CMP-01 |
| NFR-08 | Nonfunctional | **Data integrity.** The database shall reject inconsistent records. | Must | Inserting an answer for a missing user, or a second answer set for the same user, fails with a database constraint error. | DI-01 |
| NFR-09 | Nonfunctional | **ML quality.** The trained model shall predict mutual acceptance better than both baselines. | Must | On at least 100 labeled pairs of real students, with no student in both training and test data, the mean F1 of the model exceeds the F1 of the rules and of the majority class by more than 0.05. | ML-02 to ML-06 |
| NFR-10 | Nonfunctional | **Honest presentation of scores.** The app shall tell the student how a score was produced. | Must | Every screen with a score states that it is automated, names the method (model or rules) and contains no words that promise success. | XP-01, ML-01 |

## Coverage of the user goals (Sketch 1)

| User goal | Requirements |
|---|---|
| Student 1. Create and edit a profile | FR-01, FR-02, FR-03 |
| Student 2. Complete the questionnaire | FR-04, FR-12 |
| Student 3. Set preferences and mandatory constraints | FR-05, FR-06, FR-11 |
| Student 4. View ranked candidates with explanations | FR-06, FR-07, FR-08, FR-09, FR-10, FR-14, NFR-10 |
| Student 5. Control visibility and deletion of data | FR-13, FR-20, NFR-02, NFR-03 |
| Administrator 1. Check the reason in each report | FR-17, FR-19 |
| Administrator 2. Block an account | FR-19 |

## Link to the rough requirements (Sketch 2)

| Sketch 2 | Requirement |
|---|---|
| R1 | FR-01, FR-02 |
| R2 | FR-03 |
| R3 | FR-04, FR-12 |
| R4 | FR-05, FR-11 |
| R5 | FR-06 |
| R6 | FR-07, FR-08 |
| R7 | FR-09, FR-10, NFR-10 |
| R8 | FR-17, FR-19 |
| R9 | NFR-01 |
| R10 | NFR-02, NFR-03 |
| R11 | NFR-04 |
| R12 | NFR-09 |
| R13 | FR-14, NFR-05 |

## Changes from version 1.0

| ID | Priority before | Priority now | Change |
|---|---|---|---|
| FR-06 | Must | Must | Constraints are now checked for both sides |
| FR-07 | Must | Must | Approved model only, see ADR-2 |
| FR-08 | Must | Must | The method (model or rules) is always stated, see ADR-2 |
| FR-10 | Must | Should | Must to Should: the match card already shows the explanation |
| FR-11 | Must | Should | Must to Should: mandatory constraints already filter the list |
| FR-15 | Should | Won't | Should to Won't in this course: the largest optional item; the poster also places it out of scope |
| FR-16 | Should | Could | Should to Could: needs an external mail service |
| FR-17 | Could | Could | Split: administrator actions moved to FR-19 |
| FR-19 | Could | Could | New: covers both administrator goals of Sketch 1 |
| FR-20 | New | Should | New: covers the visibility part of goal 5 |
| NFR-03 | Must | Must | Storage location added after the check of national law |
| NFR-05 | Must | Must | Estimated together with NFR-08 |
| NFR-06 | Must | Should | Must to Should: reviews continue, the timed check moves out of the MVP |
| NFR-07 | Must | Should | Must to Should: the MVP is tested on one Android version |
| NFR-09 | Must | Must | Margin of 0.05 added after the proof of concept |
| NFR-10 | Must | Must | Notice of AI use added after the check of national law |

The priority changes follow from the effort estimate in `G-sprint-plan.md`: the old Must items need 80 hours and 72 hours are available.

## Test identifiers

FT, SEC and UX tests continue the numbering of `docs/testing/verification-evaluation-plan.md`. New: FT-21 to FT-27, PERF-01 (load), PRV-01 (field list and server location), REL-01 (repeated requests), DI-01 (database constraints), MNT-01 (timed setup), CMP-01 (Android versions), XP-01 (screen wording), ML-01 to ML-06. ML-06 is the evaluation gate on real pairs. Tests FT-10, FT-11, FT-12, FT-18 and ML-01 to ML-05 already run for the ML Service (`ml-service/tests`).
