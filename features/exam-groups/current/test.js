/* exam-groups: the module's own test. run_checks.sh runs it when the course switches the
 * module on (build.py --list-checks).
 *
 * The fixture (FIX, one line below) is DEENT's own data, written by
 * features/exam-groups/ci/deent_fixture.js from DEENT 955e7ba (read-only): its professors and
 * their names, its lectures and exams, the line under each professor per exam, and, for each
 * Guides deck (24), Tell apart section (24) and Reference section (67), its id, its heading as
 * text, and the exam and professor(s) DEENT's examfold_ui.js gives it (TOPIC_DECKS with
 * DECK_PROF, SECTION_EXAM with SECTION_PROF). The sections' bodies, the tables in them and one
 * in-page link are written by this test; DEENT's text is not copied.
 *
 * On the course's own page: the module loads and throws nothing; in each tab it folds, every
 * section has an entry in EXAM_GROUPS (or `otherwise`) that resolves, no heading between
 * sections is filed with a section it does not start (`stray`), no section, heading, table or
 * id is lost or renamed against the same tab drawn without the module, every heading keeps its
 * jump-list entry, and with the switch one exam's folder is shown; once every tab is drawn,
 * every entry of EXAM_GROUPS.sections names a section start (`unused`).
 *
 * On scratch copies of this course with DEENT's data in place of its reading tabs and
 * lectures (lecture ids prefixed eg), DEENT's four exams (names and dates; the active exam's
 * paper drawing on Exams 1 to 3, as DEENT's Exam 4 does, with this course's own marks) and
 * DEENT's professors (course.js spelling first):
 *   B (the switch, DEENT's options: Guides start at h2.gdeck, Dr. names; Exam 4 active), at
 *     390 px and 1280 px: a switch per tab with a button per exam present, its name and date
 *     (and both in its accessible name), at least 44 px tall; Exam 4 shown, the others closed
 *     and hidden until found, no folder header shown; each section a closed row, its heading
 *     the row's header, in its exam's folder and its professor's folder (several: "Across
 *     professors", first, the row naming its professors in course.js order), professors in
 *     course.js order with DEENT's names, lines and counts; the exam's folder under 900 px wide
 *     (the kit's page is at most 860 px) and its professors' folders in one column, and at
 *     1280 px with the page widened past 900 px two professors' folders side by side, Across
 *     professors and a folder with a row open the whole width; nothing lost
 *     or renamed against the tab drawn without the module; the jump list shows the exam's own
 *     sections under its name; Exam 4 names its questions from Exams 1 to 3 with a button to
 *     each; no sideways scroll. At 390 px: with five more professors listed (none with a
 *     section), the first eight professors each have a colour of their own and the ninth the
 *     first's again, and each folder wears its professor's; a pick stored under another active exam, and one in
 *     DEENT's bare shape, are not used; a button of Exam 4's note shows that exam and moves the
 *     focus to its switch button; a tap on Exam 1 shows it alone and stores
 *     {"ref":{"exam":1,"active":"exam4"}} under <ns>:readExam, the other tabs keep theirs, the
 *     progress is unchanged, and a reload brings Exam 1 back; a wide table in a row opened in
 *     a folder shown by the switch gets its side cue; a professor's folder closed by its header
 *     stays closed after a redraw and a reload (<ns>:readExamOpen); a jump from another tab
 *     (a real tap on a data-jump button) to a section in a hidden exam shows that exam with
 *     the section's professor folder (stored closed) and row open and the section on screen,
 *     and stores nothing; a jump inside Reference, then Back, returns to the exam, the rows and
 *     the line the reader left; the jump list's link and an in-page link to a section in a
 *     closed folder open it; find-in-page's beforematch shows a hidden exam; the place kept
 *     across a reload comes back on the same exam and line; printing opens every folder and
 *     row and puts them back; on Reference the reading hook leaves a part of a tab as it is and
 *     folds the whole tab changed by an earlier hook; the Settings export of the reading tabs is drawn flat; the api's
 *     resolve of a section whose lectures span two exams gives the later exam and both
 *     professors. Storage: every write made while the module's own code is running (its
 *     functions on the stack, read in the page's storage trap and collected across the
 *     reloads) is to <ns>:readExam or <ns>:readExamOpen, both are written, and the only keys
 *     of localStorage new since the start of these steps are those two and keys written by
 *     the core alone.
 *   C (no switch; Guides as <section>s, their headings the rows' headers; Exam 2 active; one
 *     Reference and one Tell apart section left out of EXAM_GROUPS; an <h2> written between
 *     two Reference sections; an entry naming the id of a Guides heading, not of its section):
 *     every exam folder has a header, the active exam's folder open (Tell apart has no Exam 2:
 *     the latest before it, Exam 1), the others closed and not hidden; a section with no entry
 *     goes with the section before it (the first: with the next) and is reported; the <h2> is
 *     reported as stray and the heading's id as unused; a header tapped open or closed is
 *     stored and kept after a redraw; a jump into a closed exam opens it without storing it
 *     and leaves every other exam folder as it was (with nothing stored the active exam's
 *     stays open; with folders stored open or closed, as stored), and the tab opened again
 *     from its button has it closed; a jump to a Guides section
 *     opens its row and lands with the row's header on screen.
 *   D (Reference only, no professor folders, `otherwise` for the sections not named): Guides
 *     and Tell apart are drawn without folders; Reference's sections sit directly in their
 *     exams' folders, without rows; every section is placed and none reported.
 *   E (a start selector the browser refuses): the module is switched off for the visit with
 *     its error in FX.errors and the tab drawn flat, every section there.
 *   The build step refuses: no EXAM_GROUPS, a lecture course.js does not list, a section id
 *   no tab has, an exam that is not a whole number from 1, a professor course.js `professors`
 *   does not list (said outright, and as a lecture's `prof`), and malformed options.
 * No page error, module error or console error anywhere.
 *
 *     node features/exam-groups/test.js
 */
const fs = require('fs'), path = require('path');
const L = require(path.join(__dirname, '..', '..', 'check_lib'));
const NAME = 'features/exam-groups/test.js';
const {check} = L;
delete process.env.DRILL_PAGE;

const FIX = {"source":"DEENT 955e7ba src/: course.js, examfold_ui.js (SECTION_EXAM, SECTION_PROF, DECK_PROF, PROFS, PROF_LINE), q1_topics.js (TOPIC_DECKS), the headings","professors":["Smith","Sikazwe","Patel","Lam"],"profNames":{"Smith":"Dr. Smith","Sikazwe":"Dr. Sikazwe","Lam":"Dr. Lam","Patel":"Dr. Patel"},"activeExam":"exam4","exams":[{"id":"exam1","name":"Exam 1","date":"Mon 11/09, 9:00–10:30 AM","pools":[{"key":"smith","name":"Dr. Smith (pharmacology)","marks":null,"filter":{"exam":1,"prof":"Smith"}},{"key":"sikazwe","name":"Dr. Sikazwe (medicinal chemistry)","marks":null,"filter":{"exam":1,"prof":"Sikazwe"}}]},{"id":"exam2","name":"Exam 2","date":"Mon 11/16, 9:00–10:30 AM","pools":[{"key":"smith","name":"Lectures 1–4, Dr. Smith: 5 questions","marks":5,"filter":{"exam":1,"prof":"Smith"}},{"key":"sikazwe","name":"Lectures 1–4, Dr. Sikazwe: 5 questions","marks":5,"filter":{"exam":1,"prof":"Sikazwe"}},{"key":"l58","name":"Lectures 5–8 (Dr. Patel): the other 40","marks":40,"filter":{"exam":2}}]},{"id":"exam3","name":"Exam 3","date":"Mon 11/23, 9:00–10:30 AM","pools":[{"key":"eye","name":"Dr. Smith: eye lectures","marks":18,"filter":{"exam":3,"prof":"Smith"}},{"key":"sik","name":"Dr. Sikazwe: otic, oral, ophthalmic chemistry","marks":14,"filter":{"exam":3,"prof":"Sikazwe"}},{"key":"lam","name":"Dr. Lam: glaucoma therapeutics","marks":18,"filter":{"exam":3,"prof":"Lam"}}]},{"id":"exam4","name":"Exam 4","date":"Mon 12/07, 9:00–10:30 AM","pools":[{"key":"new","name":"Lectures 14–18: cough, cold, allergy, fever, pain","marks":30,"filter":{"exam":4}},{"key":"old","name":"Prior material: Exams 1 to 3","marks":30,"filter":{"exam":[1,2,3]}}]}],"lectures":[{"id":"L01","deck":"Skin-Pathophys-Students-2026.pdf","label":"Lecture 1: Dermatitis, psoriasis and acne pathophysiology (Smith, 10/29)","prof":"Smith","exam":1,"module":"Lectures 1–4"},{"id":"L01b","deck":"Skin-PCol-Students-2026.pdf","label":"Lectures 1–3: Dermatitis, psoriasis and acne pharmacology (Smith, from 10/29)","prof":"Smith","exam":1,"module":"Lectures 1–4"},{"id":"L03c","deck":"DEENT_Sun_Exposure_2026.pdf","label":"Lecture 3: Psoralens and sun protection (Smith, recorded after 11/03)","prof":"Smith","exam":1,"module":"Lectures 1–4"},{"id":"L03b","deck":"f26-DEENT-DPAW-mc.pdf","label":"Lectures 3–4: Dermatitis, psoriasis and acne medicinal chemistry (Sikazwe, 11/03–11/04)","prof":"Sikazwe","exam":1,"module":"Lectures 1–4"},{"id":"L05","deck":"Patel_Dermatitis-Therapeutics-Student.pdf","label":"Lecture 5: Atopic and diaper dermatitis therapeutics (Patel, 11/06)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L06","deck":"Patel_Acne-Therapeutics-Student.pdf","label":"Lecture 6: Acne therapeutics (Patel, 11/10)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L07","deck":"Patel_Scaly-Dermatoses-Therapeutics-Student.pdf","label":"Lecture 7: Scaly dermatoses: dandruff, seborrheic dermatitis, psoriasis (Patel, 11/10–11/11)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L08","deck":"Patel_Outdoor-Exposures-Student.pdf","label":"Lecture 8: Outdoor exposures: plant dermatitis, bites, stings, lice, scabies, snake bites, rabies (Patel, 11/12)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L08b","deck":"Patel_Sun-Exposure-Student.pdf","label":"Lecture 8: Sun exposure therapeutics (Patel, 11/12)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L08c","deck":"Patel_Wound-Care.pdf","label":"Lecture 8: Wound care (Patel, 11/12)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L08d","deck":"Patel_Warts-Corns-Calluses.pdf","label":"Lecture 8: Warts, corns and calluses (Patel, 11/12)","prof":"Patel","exam":2,"module":"Lectures 5–8"},{"id":"L09","deck":"Smith_Eye_Glaucoma_AllergicConj_DryEye.pdf","label":"Lectures 9–10: Eye anatomy, glaucoma, allergic conjunctivitis and dry eye (Smith, 11/13 and 11/17)","prof":"Smith","exam":3,"module":"Lectures 9–13"},{"id":"L11","deck":"Sikazwe_OOO_mc.pdf","label":"Lectures 11–12: Ear, mouth and eye drug chemistry (Sikazwe, 11/18 and 11/19)","prof":"Sikazwe","exam":3,"module":"Lectures 9–13"},{"id":"L12","deck":"Lam_Glaucoma.pdf","label":"Lecture 12: Glaucoma drugs and counseling (Lam, 11/19)","prof":"Lam","exam":3,"module":"Lectures 9–13"},{"id":"L13a","deck":"Lam_OphthalmicDisorders.pdf","label":"Lecture 13: Dry eye, conjunctivitis and eye-drop use (Lam, 11/20)","prof":"Lam","exam":3,"module":"Lectures 9–13"},{"id":"L13b","deck":"Lam_OralDisorders_slides.pdf","label":"Lecture 13: Mouth conditions (Lam, 11/20)","prof":"Lam","exam":3,"module":"Lectures 9–13"},{"id":"L13c","deck":"Lam_OticDisorders_slides.pdf","label":"Lecture 13: Ear conditions (Lam, 11/20)","prof":"Lam","exam":3,"module":"Lectures 9–13"},{"id":"L14a","deck":"CoughColdAllergyFever2026Students.pdf","label":"Lecture 14: Cough, cold, allergy and fever drugs (Smith, 11/24)","prof":"Smith","exam":4,"module":"Lectures 14–18"},{"id":"L14b","deck":"AllergicRhinitis.pdf","label":"Lecture 16: Allergic rhinitis (Lam, 12/01)","prof":"Lam","exam":4,"module":"Lectures 14–18"},{"id":"L14c","deck":"Lam_AllergicReactions_MotionSickness.pdf","label":"Lecture 18: Allergic reactions and motion sickness (Lam, 12/03)","prof":"Lam","exam":4,"module":"Lectures 14–18"},{"id":"L14d","deck":"Cough_Cold_Fever.pdf","label":"Lectures 17–18: Cough, cold and fever (Lam, 12/02 and 12/03)","prof":"Lam","exam":4,"module":"Lectures 14–18"},{"id":"L14e","deck":"f26DEENTACCFlu-FPImc.pdf","label":"Lectures 15–16: Allergy, cough, cold, flu, fever and pain chemistry (Sikazwe, 11/30 and 12/01)","prof":"Sikazwe","exam":4,"module":"Lectures 14–18"}],"lines":{"1":{"Smith":"Skin pathophysiology, skin pharmacology, sun exposure","Sikazwe":"Dermatology drug chemistry"},"2":{"Patel":"Dermatitis, acne, scaly skin, outdoor and sun exposure, wounds, warts, corns and calluses","Smith":"Sun exposure"},"3":{"Smith":"Eye: glaucoma, allergic conjunctivitis, dry eye","Sikazwe":"Ear, mouth and eye drug chemistry","Lam":"Glaucoma drugs, eye, mouth and ear self-care"},"4":{"Smith":"Allergy, decongestant, cough, fever and pain drugs","Sikazwe":"Allergy, cough, cold, flu, fever and pain drug chemistry","Lam":"Allergic rhinitis, allergic reactions, motion sickness, cough, cold and fever"}},"guide":[{"id":"gdeck-pp","head":"Skin Pathophysiology (Dr. Smith, 10/29)","exam":1,"prof":"Smith"},{"id":"gdeck-pc","head":"Skin Pharmacology (Dr. Smith, 10/29, 10/30, 11/03)","exam":1,"prof":"Smith"},{"id":"gdeck-sun","head":"Sun Exposure and Psoralens (Dr. Smith, recorded lecture)","exam":1,"prof":"Smith"},{"id":"gdeck-mc","head":"Dermatology Medicinal Chemistry (Dr. Sikazwe, DPAW, 11/03&ndash;11/04)","exam":1,"prof":"Sikazwe"},{"id":"gdeck-p5","head":"Dermatitis Therapeutics (Dr. Patel, 11/06)","exam":2,"prof":"Patel"},{"id":"gdeck-p6","head":"Acne Therapeutics (Dr. Patel, 11/10)","exam":2,"prof":"Patel"},{"id":"gdeck-p7","head":"Scaly Dermatoses Therapeutics (Dr. Patel, 11/10&ndash;11/11)","exam":2,"prof":"Patel"},{"id":"gdeck-p8o","head":"Outdoor Exposure Therapeutics (Dr. Patel, 11/12)","exam":2,"prof":"Patel"},{"id":"gdeck-p8s","head":"Sun Exposure Therapeutics (Dr. Patel, 11/12)","exam":2,"prof":"Patel"},{"id":"gdeck-p8w","head":"Wound Care Therapeutics (Dr. Patel, 11/12)","exam":2,"prof":"Patel"},{"id":"gdeck-p8c","head":"Warts, Corns and Calluses Therapeutics (Dr. Patel, 11/12)","exam":2,"prof":"Patel"},{"id":"gdeck-sca","head":"Allergy and Decongestant Drugs (Dr. Smith, 11/24)","exam":4,"prof":"Smith"},{"id":"gdeck-scb","head":"Cough, Fever and Pain Drugs (Dr. Smith, 11/24)","exam":4,"prof":"Smith"},{"id":"gdeck-ska","head":"Allergy, Cough and Cold Drug Chemistry (Dr. Sikazwe)","exam":4,"prof":"Sikazwe"},{"id":"gdeck-skb","head":"Flu, Fever and Pain Drug Chemistry (Dr. Sikazwe)","exam":4,"prof":"Sikazwe"},{"id":"gdeck-lna","head":"Allergic Rhinitis (Dr. Lam, 12/01)","exam":4,"prof":"Lam"},{"id":"gdeck-lnb","head":"Allergic Reactions and Motion Sickness (Dr. Lam)","exam":4,"prof":"Lam"},{"id":"gdeck-lnc","head":"Cough, Cold and Fever (Dr. Lam)","exam":4,"prof":"Lam"},{"id":"gdeck-ooo","head":"Ear, Mouth and Eye Drug Chemistry (Dr. Sikazwe, 11/18 and 11/19)","exam":3,"prof":"Sikazwe"},{"id":"gdeck-eye","head":"Eye: Glaucoma, Allergic Conjunctivitis, Dry Eye (Dr. Smith, 11/13 and 11/17)","exam":3,"prof":"Smith"},{"id":"gdeck-lam","head":"Glaucoma Drugs and Counseling (Dr. Lam, 11/19)","exam":3,"prof":"Lam"},{"id":"gdeck-lo","head":"Dry Eye, Conjunctivitis and Eye-Drop Use (Dr. Lam, 11/20)","exam":3,"prof":"Lam"},{"id":"gdeck-lr","head":"Mouth: Sensitive Teeth, Canker Sores, Cold Sores, Dry Mouth (Dr. Lam, 11/20)","exam":3,"prof":"Lam"},{"id":"gdeck-lt","head":"Ear: Earwax, Water-Clogged Ear, Ear Drops (Dr. Lam, 11/20)","exam":3,"prof":"Lam"}],"tell":[{"id":"tell-l1-diseases","head":"Skin Pathophysiology (Dr. Smith): the three diseases, slides 15–38, 10/29","exam":1,"prof":"Smith"},{"id":"tell-l1-drugs","head":"Skin Pharmacology (Dr. Smith): nuclear receptor binders, slides 5–14, 10/29","exam":1,"prof":"Smith"},{"id":"tell-l2","head":"Skin Pharmacology (Dr. Smith): slides 16–42, 10/30","exam":1,"prof":"Smith"},{"id":"tell-l3","head":"Skin Pharmacology (Dr. Smith): slides 43–76, 11/03","exam":1,"prof":"Smith"},{"id":"tell-smith-safety","head":"Skin Pharmacology (Dr. Smith): boxed warnings, pregnancy and interactions","exam":1,"prof":"Smith"},{"id":"tell-sun","head":"Sun Exposure and Psoralens (Dr. Smith): Sun slides 2–25, recorded lecture","exam":1,"prof":"Smith"},{"id":"tell-s3","head":"Dermatology Medicinal Chemistry (Dr. Sikazwe): DPAW slides 1–26, 11/03 (slide = PDF page)","exam":1,"prof":"Sikazwe"},{"id":"tell-s4","head":"Dermatology Medicinal Chemistry (Dr. Sikazwe): DPAW slides 27–71, 11/04 (slide = PDF page)","exam":1,"prof":"Sikazwe"},{"id":"tell-ey-glaucoma","head":"Eye, glaucoma pathophysiology (Dr. Smith): slides 11–16, 11/13","exam":3,"prof":"Smith"},{"id":"tell-ey-inflow","head":"Eye, drugs that decrease inflow (Dr. Smith): slides 16–29, 11/13 and 11/17","exam":3,"prof":"Smith"},{"id":"tell-ey-outflow","head":"Eye, drugs that increase outflow (Dr. Smith): slides 30–45, 11/17","exam":3,"prof":"Smith"},{"id":"tell-ey-allergy","head":"Eye, allergic conjunctivitis (Dr. Smith): slides 48–59, 11/17","exam":3,"prof":"Smith"},{"id":"tell-ey-dry","head":"Eye, dry eye (Dr. Smith): slides 62–73, 11/17","exam":3,"prof":"Smith"},{"id":"tell-oo-chem","head":"Ear, mouth and eye drug chemistry (Dr. Sikazwe): slides 5&ndash;51","exam":3,"prof":"Sikazwe"},{"id":"tell-lg-glaucoma","head":"Glaucoma drugs and counseling (Dr. Lam): slides 18&ndash;85","exam":3,"prof":"Lam"},{"id":"tell-ex4-antihistamines","head":"Antihistamines (Dr. Smith, Dr. Sikazwe, Dr. Lam): generations and classes","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"tell-ex4-ar","head":"Allergic rhinitis (Dr. Lam): types, severity and the drug that fits","exam":4,"prof":"Lam"},{"id":"tell-ex4-uri","head":"Cold vs allergic rhinitis vs influenza vs COVID-19 (Dr. Lam)","exam":4,"prof":"Lam"},{"id":"tell-ex4-decon","head":"Decongestants (Dr. Smith, Dr. Sikazwe, Dr. Lam)","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"tell-ex4-cough","head":"Cough products (Dr. Smith, Dr. Sikazwe, Dr. Lam)","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"tell-ex4-antipyretics","head":"Acetaminophen vs NSAIDs (Dr. Smith, Dr. Sikazwe, Dr. Lam)","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"tell-ex4-flu","head":"Influenza antivirals (Dr. Sikazwe)","exam":4,"prof":"Sikazwe"},{"id":"tell-ex4-anaph","head":"Anaphylaxis (Dr. Lam)","exam":4,"prof":"Lam"},{"id":"tell-ex4-motion","head":"Motion sickness products (Dr. Lam)","exam":4,"prof":"Lam"}],"ref":[{"id":"ref-l1-classes","head":"Skin Pathophysiology (Dr. Smith): drug classes by disease, slides 17, 28, 37","exam":1,"prof":"Smith"},{"id":"ref-l1-acnemap","head":"Skin Pathophysiology (Dr. Smith): acne pathology and the drugs aimed at it, slide 36","exam":1,"prof":"Smith"},{"id":"ref-l1-nr","head":"Skin Pharmacology (Dr. Smith): nuclear receptors for DEENT, slide 7","exam":1,"prof":"Smith"},{"id":"ref-l1-steroids","head":"Skin Pharmacology (Dr. Smith): topical corticosteroids, slide 11","exam":1,"prof":"Smith"},{"id":"ref-l2","head":"Skin Pharmacology (Dr. Smith): drugs on slides 16–42 (10/30)","exam":1,"prof":"Smith"},{"id":"ref-l3","head":"Skin Pharmacology (Dr. Smith): drugs on slides 43–76 (11/03)","exam":1,"prof":"Smith"},{"id":"ref-targets","head":"Drug targets: write it first, then check","exam":1,"prof":"Smith"},{"id":"ref-sun","head":"Sun Exposure (Dr. Smith): SPF, skin types and substantivity, slides 15–19","exam":1,"prof":"Smith"},{"id":"ref-s3","head":"Dermatology Medicinal Chemistry (Dr. Sikazwe): DPAW slides 1–26 (11/03)","exam":1,"prof":"Sikazwe"},{"id":"ref-s4","head":"Dermatology Medicinal Chemistry (Dr. Sikazwe): DPAW slides 27–71 (11/04)","exam":1,"prof":"Sikazwe"},{"id":"ref-p5-ftu","head":"Dr. Patel: adult fingertip units and tube sizes, slides 10&ndash;13","exam":2,"prof":"Patel"},{"id":"ref-p5-tcs","head":"Dr. Patel: topical corticosteroid potency, the arrowed products, slide 37","exam":2,"prof":"Patel"},{"id":"ref-p5-drugs","head":"Dr. Patel: atopic dermatitis drugs by line, slides 35&ndash;46","exam":2,"prof":"Patel"},{"id":"ref-p5-diaper","head":"Dr. Patel: diaper dermatitis products and limits, slides 63&ndash;66","exam":2,"prof":"Patel"},{"id":"ref-p6-alg","head":"Dr. Patel: acne grades and treatment by severity, slides 7&ndash;8, 20, 40","exam":2,"prof":"Patel"},{"id":"ref-p6-agents","head":"Dr. Patel: acne agents, OTC and prescription, slides 23&ndash;34","exam":2,"prof":"Patel"},{"id":"ref-p6-ipledge","head":"Dr. Patel: isotretinoin and iPledge, slides 37&ndash;38","exam":2,"prof":"Patel"},{"id":"ref-p7-shampoo","head":"Dr. Patel: dandruff and seborrheic dermatitis, slides 6&ndash;9, 15&ndash;18","exam":2,"prof":"Patel"},{"id":"ref-p7-pso","head":"Dr. Patel: psoriasis severity, algorithms and topicals, slides 31, 35&ndash;37","exam":2,"prof":"Patel"},{"id":"ref-p7-sys","head":"Dr. Patel: psoriasis systemic agents and PUVA, slides 38&ndash;39, 44&ndash;45","exam":2,"prof":"Patel"},{"id":"ref-p7-bio","head":"Dr. Patel: psoriasis biologics by class, slides 40&ndash;43","exam":2,"prof":"Patel"},{"id":"ref-p8-otc","head":"Dr. Patel: topical OTC chart for outdoor exposures, Outdoor Exposures slides 12&ndash;13, 39&ndash;40","exam":2,"prof":"Patel"},{"id":"ref-p8-plant","head":"Dr. Patel: plant contact dermatitis by symptom, Outdoor Exposures slides 7&ndash;16","exam":2,"prof":"Patel"},{"id":"ref-p8-bites","head":"Dr. Patel: insect bites and stings, Outdoor Exposures slides 20&ndash;25, 31, 35&ndash;40","exam":2,"prof":"Patel"},{"id":"ref-p8-vector","head":"Dr. Patel: antibiotic by flea-borne and tick-borne disease, Outdoor Exposures slides 27&ndash;30","exam":2,"prof":"Patel"},{"id":"ref-p8-lice","head":"Dr. Patel: head lice products and scabies, Outdoor Exposures slides 42&ndash;51","exam":2,"prof":"Patel"},{"id":"ref-p8-venom","head":"Dr. Patel: venomous spiders, snake bites, poison control and rabies, Outdoor Exposures slides 52&ndash;65","exam":2,"prof":"Patel"},{"id":"ref-p8-sun","head":"Dr. Patel: sunscreen, sunburn, ABCDE and photoaging, Sun Exposure slides 12&ndash;54","exam":2,"prof":"Patel"},{"id":"ref-p8-smithpatel","head":"Sun exposure: where Dr. Smith&rsquo;s Exam 1 lecture and Dr. Patel&rsquo;s lecture differ","exam":2,"prof":["Smith","Patel"]},{"id":"ref-p8-wound","head":"Dr. Patel: wound stages, self-care limits, burns and topical products, Wound Care slides 5&ndash;20","exam":2,"prof":"Patel"},{"id":"ref-p8-wcc","head":"Dr. Patel: wart, corn or callus, and salicylic acid and cryotherapy directions, Warts, Corns and Calluses slides 5&ndash;17","exam":2,"prof":"Patel"},{"id":"ref-ey-tears","head":"Eye (Dr. Smith): structures and tears, slides 4&ndash;8","exam":3,"prof":"Smith"},{"id":"ref-ey-flow","head":"Eye (Dr. Smith): how aqueous humor is made and drained, slides 13&ndash;16","exam":3,"prof":"Smith"},{"id":"ref-ey-gl","head":"Eye (Dr. Smith): glaucoma drugs by inflow and outflow, slides 17&ndash;45","exam":3,"prof":"Smith"},{"id":"ref-ey-ac","head":"Eye (Dr. Smith): allergic conjunctivitis drugs, slides 48&ndash;59","exam":3,"prof":"Smith"},{"id":"ref-ey-de","head":"Eye (Dr. Smith): dry eye drugs, slides 62&ndash;73","exam":3,"prof":"Smith"},{"id":"ref-oo-otic-oral","head":"Dr. Sikazwe: cerumenolytics, otic slides 5&ndash;9","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-oral","head":"Dr. Sikazwe: oral agents, slides 15&ndash;24","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-classes","head":"Dr. Sikazwe: eye drug classes and their functional groups, slides 27&ndash;57","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-glaucoma","head":"Dr. Sikazwe: glaucoma drug classes, slides 28&ndash;48","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-glaucoma-values","head":"Dr. Sikazwe: glaucoma drugs with brand names and printed values, slides 31&ndash;48","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-eye-route","head":"Dr. Sikazwe: route into the eye, cornea and conjunctiva, slides 29&ndash;30","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-dry-allergy","head":"Dr. Sikazwe: dry eye and allergic conjunctivitis drugs, slides 49&ndash;57","exam":3,"prof":"Sikazwe"},{"id":"ref-oo-steroid","head":"Dr. Sikazwe: glucocorticoid structure, numbering and SAR, slides 58&ndash;60","exam":3,"prof":"Sikazwe"},{"id":"ref-lg-classes","head":"Dr. Lam: the six glaucoma drug classes in one table, slides 18&ndash;62","exam":3,"prof":"Lam"},{"id":"ref-lg-problems","head":"Dr. Lam: what to do when a glaucoma drug is not tolerated or not enough, slides 22&ndash;23, 35&ndash;36, 45&ndash;46, 55&ndash;56, 60&ndash;61, 68","exam":3,"prof":"Lam"},{"id":"ref-lg-pf","head":"Dr. Lam: preservative-free products by class, slide 68","exam":3,"prof":"Lam"},{"id":"ref-lg-combos","head":"Dr. Lam: combination products and dosing, slides 19, 32, 42, 51, 62, 69","exam":3,"prof":"Lam"},{"id":"ref-lg-admin","head":"Dr. Lam: administration, waits, order, contact lenses and storage, slides 71&ndash;85","exam":3,"prof":"Lam"},{"id":"ref-lg-mrp","head":"Dr. Lam: the medication-related problem categories, slides 15&ndash;16","exam":3,"prof":"Lam"},{"id":"ref-lg-sig","head":"Dr. Lam: sig abbreviations, practice reading, slides 4&ndash;5","exam":3,"prof":"Lam"},{"id":"ref-ex4-histamine","head":"Allergy (Dr. Smith): histamine, its receptors and how H1 inverse agonists work, slides 6&ndash;13","exam":4,"prof":"Smith"},{"id":"ref-ex4-ah-gen","head":"Allergy (Dr. Smith): first versus second generation antihistamines, slides 14&ndash;20","exam":4,"prof":"Smith"},{"id":"ref-ex4-ah-chem","head":"Allergy (Dr. Sikazwe): antihistamines and mast cell inhibitors by chemical class, slides 4&ndash;23","exam":4,"prof":"Sikazwe"},{"id":"ref-ex4-ar-drugs","head":"Allergic rhinitis (Dr. Lam): products, onset, doses and counseling, slides 5&ndash;11","exam":4,"prof":"Lam"},{"id":"ref-ex4-mast-lt","head":"Allergy (Dr. Smith): cromolyn, corticosteroids and montelukast, slides 22&ndash;28","exam":4,"prof":"Smith"},{"id":"ref-ex4-decon","head":"Decongestants: receptors (Dr. Smith), chemistry (Dr. Sikazwe), products and limits (Dr. Lam)","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"ref-ex4-cough","head":"Cough: antitussives, expectorants, mucolytics and throat products (Dr. Smith, Dr. Sikazwe, Dr. Lam)","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"ref-ex4-uri","head":"Cold, allergic rhinitis, influenza and COVID-19 (Dr. Lam): the symptom table and when to refer","exam":4,"prof":"Lam"},{"id":"ref-ex4-ar-class","head":"Allergic rhinitis (Dr. Lam): types, severity and the initial regimen, slides 1&ndash;4, 11&ndash;12","exam":4,"prof":"Lam"},{"id":"ref-ex4-antipyretic","head":"Fever and pain: acetaminophen and NSAIDs, mechanism (Dr. Smith, Dr. Sikazwe) and doses (Dr. Lam)","exam":4,"prof":["Smith","Sikazwe","Lam"]},{"id":"ref-ex4-apap-od","head":"Acetaminophen overdose: phases, nomogram and NAC (Dr. Smith) and NAPQI (Dr. Sikazwe)","exam":4,"prof":["Smith","Sikazwe"]},{"id":"ref-ex4-pg-nsaid-chem","head":"Prostaglandins and NSAID chemistry (Dr. Sikazwe), slides 45&ndash;62","exam":4,"prof":"Sikazwe"},{"id":"ref-ex4-flu","head":"Influenza antivirals (Dr. Sikazwe), slides 37&ndash;42","exam":4,"prof":"Sikazwe"},{"id":"ref-ex4-fever","head":"Fever (Dr. Lam): set point, thermometers, referral and non-drug care, slides 18&ndash;23","exam":4,"prof":"Lam"},{"id":"ref-ex4-anaph","head":"Anaphylaxis (Dr. Lam): presentation, epinephrine and the ABC regimen, pages 1&ndash;6","exam":4,"prof":"Lam"},{"id":"ref-ex4-motion","head":"Motion sickness (Dr. Lam): products, doses and counseling, pages 7&ndash;10","exam":4,"prof":"Lam"}]};

const META = JSON.parse(fs.readFileSync(path.join(__dirname, 'module.json'), 'utf8'));
const DEF = Object.fromEntries(Object.entries(META.options).map(([k, v]) => [k, v.default]));
const TABS = ['guide', 'tell', 'ref'];
const TAB_NAME = {guide: 'Guides', tell: 'Tell apart', ref: 'Reference'};
const FILE = 'eg_test_groups.js';
const PRE = 'eg';     // the fixture's lecture ids, prefixed, so they never meet the course's own

/* ---------- the scratch copies ---------- */
// the course's own files that declare EXAM_GROUPS (left out of a scratch copy's `files`, which gets the test's)
const ownGroupFiles = () => fs.readdirSync(L.PAGE.SRC).filter(f => f.endsWith('.js')).filter(f => {
  try { return /^\s*(const|let|var)\s+EXAM_GROUPS\b/m.test(fs.readFileSync(path.join(L.PAGE.SRC, f), 'utf8')); } catch(e){ return false; }
});
const LECTURES = FIX.lectures.map(l => Object.assign({}, l, {id: PRE + l.id}));
// where each fixture section goes, as DEENT has it
const EXPECT = {};
TABS.forEach(t => { EXPECT[t] = {}; FIX[t].forEach(s => { EXPECT[t][s.id] = {exam: s.exam, profs: [].concat(s.prof)}; }); });
// EXAM_GROUPS.sections for the fixture: the lectures, where each professor of the section has a lecture for that exam;
// otherwise said outright ({exam, prof})
function groupsFor(tabs, drop){
  const sections = {}, forms = {lectures: 0, said: 0};
  tabs.forEach(t => FIX[t].forEach(s => {
    if((drop || []).includes(s.id)) return;
    const profs = [].concat(s.prof);
    const lecs = profs.map(p => LECTURES.find(l => l.prof === p && l.exam === s.exam));
    if(lecs.every(Boolean)){ sections[s.id] = lecs.length === 1 ? lecs[0].id : lecs.map(l => l.id); forms.lectures++; }
    else { sections[s.id] = {exam: s.exam, prof: profs.length === 1 ? profs[0] : profs}; forms.said++; }
  }));
  return {sections, forms};
}
const WIDE = id => `<table class="reftab"><thead><tr>${Array.from({length: 8}, (_, i) => `<th style="white-space:nowrap">Column ${i + 1} of the wide test table in ${id}</th>`).join('')}</tr></thead>` +
  `<tbody><tr>${Array.from({length: 8}, (_, i) => `<td style="white-space:nowrap">Cell ${i + 1}, written by the exam-groups test</td>`).join('')}</tr></tbody></table>`;
function readingFiles(guideForm, extra){
  extra = extra || {};
  const g = FIX.guide.map(s => guideForm === 'gdeck'
    ? `<h2 class="gdeck" id="${s.id}">${s.head}</h2>\n<h3>Objective 1 of ${s.id}</h3>\n<p class="prose">Body of ${s.id}, objective 1 (written by the test).</p>\n<h3>Objective 2 of ${s.id}</h3>\n<p class="prose">Body of ${s.id}, objective 2.</p>\n`
    : `<section class="gobj" id="${s.id}">\n<h3>${s.head}</h3>\n<p class="prose">Body of ${s.id} (written by the test).</p>\n</section>\n`).join('\n');
  const t = FIX.tell.map(s => `<h3 id="${s.id}">${s.head}</h3>\n<table class="reftab"><thead><tr><th>Looks alike</th><th>What separates them</th></tr></thead><tbody><tr><td>${s.id}: A vs B</td><td>Written by the test.</td></tr></tbody></table>\n`).join('\n');
  const firstEx1 = FIX.ref.find(s => s.exam === 1).id, lam3 = FIX.ref.find(s => s.exam === 3 && [].concat(s.prof).join() === 'Lam').id;
  // C: an <h2> between two sections, which starts none (the module reports it as stray)
  const r = FIX.ref.map((s, i) => (extra.strayBefore === s.id ? '<h2 id="eg-stray">A group heading written by the exam-groups test</h2>\n' : '') +
    `<h3 id="${s.id}">${s.head}</h3>\n<p class="prose">Body of ${s.id} (written by the test).` +
    (s.id === firstEx1 ? ` See also <a href="#${lam3}" id="eg-inlink">a section of Exam 3</a>.` : '') + `</p>\n` + (i % 9 === 4 ? WIDE(s.id) + '\n' : '')).join('\n');
  const lit = s => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
  return {
    'guide.js': 'const GUIDE_HTML = `\n<h2>Objective guides</h2>\n<p class="sub">DEENT\'s decks (headings from DEENT 955e7ba; bodies by the exam-groups test).</p>\n\n' + lit(g) + '`;\n',
    'tell.js': 'const TELL_HTML = `\n<h2>Tell apart</h2>\n<p class="sub">DEENT\'s Tell apart sections (headings from DEENT 955e7ba).</p>\n\n' + lit(t) + '`;\n',
    'reference.js': 'const REFERENCE_HTML = `\n<h2>Reference</h2>\n<p class="sub">DEENT\'s Reference sections (headings from DEENT 955e7ba).</p>\n\n' + lit(r) + '`;\n',
    lam3, firstEx1,
  };
}
function build(label, o){
  o = o || {};
  const rf = readingFiles(o.guideForm || 'gdeck', o);
  const files = {};
  if(o.groups !== null) files[FILE] = '/* EXAM_GROUPS for DEENT\'s sections, written by the exam-groups test */\nconst EXAM_GROUPS = ' + JSON.stringify(o.groups) + ';\n';
  const own = ownGroupFiles();
  const opts = Object.assign({version: META.version}, DEF, o.opts || {});
  const line = [
    `COURSE.files = (COURSE.files || ['atlas.js', 'diagrams.js', 'q1_topics.js']).filter(f => !${JSON.stringify(own)}.includes(f))${o.groups !== null ? `.concat([${JSON.stringify(FILE)}])` : ''};`,
    `COURSE.professors = ${JSON.stringify(FIX.professors)}.concat(COURSE.professors.filter(p => !${JSON.stringify(FIX.professors)}.includes(p)), ${JSON.stringify(o.moreProfs || [])});`,
    `COURSE.lectures = (COURSE.lectures || []).concat(${JSON.stringify(o.lectures || LECTURES)});`,
    // DEENT's exams by name and date, each with this course's own first exam's blueprint; the active one draws on Exams 1 to 3
    `{ const T0 = JSON.parse(JSON.stringify(COURSE.exams[0])); COURSE.exams = ${JSON.stringify(FIX.exams.map(e => ({id: e.id, name: e.name, date: e.date})))}.map(e => Object.assign(JSON.parse(JSON.stringify(T0)), e, {when: ''}));` +
    ` const A = COURSE.exams.find(e => e.id === ${JSON.stringify(o.active || FIX.activeExam)}); A.pools = A.pools.map((p, i) => i === 0 ? Object.assign({}, p, {filter: {exam: [1, 2, 3]}}) : p);` +
    ` COURSE.activeExam = A.id; }`,
    `COURSE.features = Object.assign({}, COURSE.features, {${JSON.stringify(META.name)}: ${JSON.stringify(opts)}});`,
  ].join('\n');
  const b = L.scratchBuild(label, {files, courseLine: line, edit: src => {
    for(const f of ['guide.js', 'tell.js', 'reference.js']) fs.writeFileSync(path.join(src, f), rf[f]);
    if(o.edit) o.edit(src);
  }});
  b.rf = rf;
  return b;
}

/* ---------- in the page ---------- */
// every storage write, with whether the module's own code was running: one of its functions (all named eg..., none of the
// core's is) on the stack, as V8 ("at egSaveSel (") and WebKit ("egSaveSel@") print it. The list is kept in this browser
// tab's sessionStorage too (through the unwrapped setItem, so not listed itself), so it carries across a reload, writes made
// while the page unloads included
const trap = () => {
  window.__cerr = [];
  const S = Storage.prototype, mod = /(?:\bat |\n|^)eg[A-Z]\w*(?: \(|@)/, set = S.setItem, get = S.getItem, KEEP = '__egTestWrites';
  let w = [];
  try { w = JSON.parse(get.call(sessionStorage, KEEP) || '[]'); } catch(e){ w = []; }
  window.__writes = w;
  for(const f of ['setItem', 'removeItem']){ const o = S[f]; S[f] = function(k){
    try { w.push([f, this === sessionStorage ? 'ss' : 'ls', String(k), mod.test(String(new Error().stack || ''))]); set.call(sessionStorage, KEEP, JSON.stringify(w)); } catch(e){}
    return o.apply(this, arguments); }; }
  const o = console.error; console.error = function(){ try { window.__cerr.push([...arguments].map(String).join(' ')); } catch(e){} return o.apply(this, arguments); };
};
// a tab as drawn: its switch, its folders, the professor folders and the sections in each
const STATE = ([tab, start]) => {
  const pane = document.getElementById('v-' + tab), vis = e => !!e && (e.checkVisibility ? e.checkVisibility() : !!e.offsetParent);
  const sid = s => s.id || ((s.querySelector('h3[id]') || {}).id) || '';
  const starts = box => [...box.children].filter(k => k.matches(start)).map(sid);
  const sw = pane.querySelector(':scope > .egsw');
  const r = rect => ({top: Math.round(rect.top), h: Math.round(rect.height)});
  return {
    sw: sw ? [...sw.querySelectorAll('button')].map(b => ({n: +b.dataset.egN, text: b.textContent, label: b.getAttribute('aria-label'), b: b.querySelector('b').textContent,
      small: (b.querySelector('small') || {}).textContent || '', pressed: b.getAttribute('aria-pressed'), h: r(b.getBoundingClientRect()).h})) : null,
    // shown: the folder's content is on the page (a folder hidden until found, or closed, keeps a box of its own: checkVisibility()
    // is true for the <details> itself in Chromium and WebKit, and false for what is inside it); head: its header is on the page
    folders: [...pane.querySelectorAll(':scope > details.egx')].map(f => ({n: +f.dataset.egExam, open: f.open, hidden: f.getAttribute('hidden'), shown: vis(f.querySelector(':scope > .egbody')),
      head: getComputedStyle(f.querySelector(':scope > summary')).display !== 'none' && vis(f.querySelector(':scope > summary')), name: f.querySelector('.egname').textContent, meta: f.querySelector('.egmeta').textContent,
      cross: (f.querySelector('.egcross') || {}).textContent || '', crossGo: [...f.querySelectorAll('.egcross [data-eg-go]')].map(b => +b.dataset.egGo),
      direct: starts(f.querySelector(':scope > .egbody')),
      profs: [...f.querySelectorAll(':scope > .egbody > details.egp')].map(p => { const pb = p.querySelector(':scope > .egpbody'), b = p.getBoundingClientRect();
        // each section's row: its section id, open or closed, the heading that is its header, the professors it names
        const rows = [...pb.querySelectorAll(':scope > details.egr')].map(r => { const h = r.querySelector(':scope > summary > :is(h1,h2,h3,h4,h5,h6)');
          return {sec: r.dataset.egSec, open: r.open, head: h ? h.id : null, tag: h ? h.tagName.toLowerCase() : null, tags: [...r.querySelectorAll(':scope > summary .egtag')].map(t => t.textContent)}; });
        return {key: p.dataset.egKey, open: p.open, name: p.querySelector('.egpname').textContent, across: p.classList.contains('egpx'),
          line: (p.querySelector('.egpline') || {}).textContent || '', count: p.querySelector('.egpcount').textContent, rows,
          ids: rows.map(r => r.sec).concat(starts(pb)), box: {left: Math.round(b.left), top: Math.round(b.top), w: Math.round(b.width)}}; }),
      bodyW: Math.round(f.querySelector(':scope > .egbody').getBoundingClientRect().width)})),
    outside: starts(pane),
    over: document.documentElement.scrollWidth - innerWidth,
  };
};
// the same tab drawn without the module (VIEW is not a reading tab: the reading hook leaves the HTML as it is), against the pane
const SAME = tab => {
  const src = {guide: GUIDE_HTML, tell: TELL_HTML, ref: REFERENCE_HTML}[tab], v = VIEW;
  let flat; VIEW = 'settings'; try { flat = refFigures(src); } finally { VIEW = v; }
  const d = document.createElement('div'); renderDoc(d, flat, tab);
  const pane = document.getElementById('v-' + tab), ours = /^(egx-|egp-|egsw-)/;
  const ids = el => [...el.querySelectorAll('[id]')].map(e => e.id).filter(i => !ours.test(i)).sort();
  const n = (el, s) => el.querySelectorAll(s).length;
  const a = ids(d), b = ids(pane);
  return {same: JSON.stringify(a) === JSON.stringify(b), ids: a.length, missing: a.filter(i => !b.includes(i)).slice(0, 4), extra: b.filter(i => !a.includes(i)).slice(0, 4),
    counts: ['h2', 'h3', 'table', 'p.prose', 'a[href]'].map(s => [s, n(d, s), n(pane, s)]), navs: n(pane, '.refnav a'), h3: n(pane, 'h3'),
    navOrder: JSON.stringify([...pane.querySelectorAll('.refnav a')].map(a => a.getAttribute('href').slice(1))) === JSON.stringify([...pane.querySelectorAll('h3')].map(h => h.id))};
};
// the first element with an id in the pane that is on screen and visible, and its height on screen
const WHERE = tab => {
  const pane = document.getElementById('v-' + tab), vis = e => e.checkVisibility ? e.checkVisibility() : !!e.offsetParent;
  for(const el of pane.querySelectorAll('[id]')){ const r = el.getBoundingClientRect(); if(r.height && r.top >= 60 && vis(el)) return {id: el.id, top: Math.round(r.top)}; }
  return null;
};
const shown = (page, tab) => page.evaluate(t => [...document.querySelectorAll(`#v-${t} > details.egx`)].filter(f => f.open && !f.hasAttribute('hidden')).map(f => +f.dataset.egExam), tab);
const onScreen = (page, id) => page.evaluate(id => { const e = document.getElementById(id); if(!e) return {none: true};
  const r = e.getBoundingClientRect(), vis = e.checkVisibility ? e.checkVisibility() : !!e.offsetParent;
  return {vis, top: Math.round(r.top), h: Math.round(r.height), inView: vis && r.height > 0 && r.top >= 0 && r.top < innerHeight}; }, id);
const LS = (page, k) => page.evaluate(k => localStorage.getItem(k), k);

async function open(browser, file, width){
  const o = await L.openPage(browser, file, {viewport: {width, height: 844}, reducedMotion: 'reduce'}, trap);
  o.cerr = []; o.page.on('console', m => { if(m.type() === 'error') o.cerr.push(m.text()); });
  return o;
}
async function noErrors(o, tag){
  const fx = await o.page.evaluate(() => (typeof FX === 'undefined' ? [] : FX.errors.slice()));
  const ce = o.cerr.concat(await o.page.evaluate(() => window.__cerr || []));
  check(!o.errors.length && !fx.length && !ce.length, 'no page, module or console error' + tag, o.errors.concat(ce, fx.map(e => JSON.stringify(e))).slice(0, 4));
}

/* ---------- the course's own page ---------- */
async function ownPage(browser){
  console.log('\n=== the course\'s own page ===');
  const o = await open(browser, L.PAGE.PAGE, 390);
  const {page} = o;
  const info = await page.evaluate(() => { const m = FX.modules().find(x => x.name === 'exam-groups'); return {on: !!(m && m.on), opt: m && m.options, errors: FX.errors.slice()}; });
  check(info.on && !info.errors.length, 'the module loads in the course and throws nothing', info.errors);
  if(!info.on){ await o.ctx.close(); return; }
  const startOf = t => (info.opt.start && info.opt.start[t]) || DEF.start[t];
  for(const tab of info.opt.tabs){
    const has = await page.evaluate(t => !!document.querySelector(`#nav button[data-v="${t}"]`), tab);
    if(!has){ L.skip(`${TAB_NAME[tab]} on the course's page`, 'the course has no such tab'); continue; }
    await page.evaluate(t => show(t), tab);
    await page.waitForTimeout(100);
    const st = await page.evaluate(t => FX.api('exam-groups').state(t), tab);
    if(!st.drawn){ check(await page.evaluate(t => !document.querySelector(`#v-${t} > details.egx`), tab), `${TAB_NAME[tab]}: no section starts (${startOf(tab)}), so the tab is drawn as written`); continue; }
    check(!st.unassigned.length && !st.bad.length, `${TAB_NAME[tab]}: each of the ${st.drawn.sections.length} sections has an entry in EXAM_GROUPS (or otherwise) that resolves`,
      {noEntry: st.unassigned.slice(0, 6), bad: st.bad.slice(0, 4)});
    check(!st.stray.length, `${TAB_NAME[tab]}: no heading between sections that starts none (it would be filed with the section before it)`, st.stray.slice(0, 4));
    const s = await page.evaluate(STATE, [tab, startOf(tab)]), same = await page.evaluate(SAME, tab);
    check(!s.outside.length && s.folders.length === st.drawn.exams.length, `${TAB_NAME[tab]}: every section is inside a folder, one folder per exam (${st.drawn.exams.join(', ')})`, s.outside.slice(0, 4));
    check(same.same && same.counts.every(c => c[1] === c[2]), `${TAB_NAME[tab]}: no section, heading, table or id lost or renamed against the tab without the module (${same.ids} ids)`, same);
    check(same.navs === same.h3 && same.navOrder, `${TAB_NAME[tab]}: every heading keeps its jump-list entry, in the page's order (${same.navs})`, {navs: same.navs, h3: same.h3});
    const vis = s.folders.filter(f => f.shown && f.open);
    check(st.drawn.switch ? vis.length === 1 && vis[0].n === st.sel : vis.length >= 1, `${TAB_NAME[tab]}: ${st.drawn.switch ? 'one exam shown, the one the switch names' : 'at least one exam folder open'}`, s.folders.map(f => [f.n, f.open, f.hidden]));
  }
  const un = await page.evaluate(() => FX.api('exam-groups').unused());
  if(!un.complete) L.skip('EXAM_GROUPS entries that name no section start', 'not every tab the module folds is in this course');
  else check(!un.ids.length, 'every entry of EXAM_GROUPS.sections names the id of a section start in the tabs', un.ids.slice(0, 6));
  await noErrors(o, ' (the course\'s page)');
  await o.ctx.close();
}

/* ---------- B: the switch, DEENT's data ---------- */
async function partB(browser){
  console.log('\n=== B: DEENT\'s sections with the switch (scratch copy) ===');
  const G = groupsFor(TABS);
  // five professors with no section added after the course's own, so the course lists more than eight (their colours)
  const b = build('eg-b', {groups: Object.assign({sections: G.sections}, {lines: FIX.lines}), opts: {start: {guide: 'h2.gdeck'}, profNames: FIX.profNames},
    moreProfs: ['egExtraA', 'egExtraB', 'egExtraC', 'egExtraD', 'egExtraE']});
  if(b.code !== 0){ check(false, 'the scratch copy B builds', b.out.split('\n').slice(-3).join(' ')); return; }
  console.log(`        EXAM_GROUPS: ${G.forms.lectures} sections by lecture id, ${G.forms.said} by exam and professor`);
  const start = {guide: 'h2.gdeck', tell: DEF.start.tell, ref: DEF.start.ref};
  const ns = await (async () => { const o = await open(browser, b.page, 390); const n = await o.page.evaluate(() => NS); await o.ctx.close(); return n; })();
  const KSEL = ns + ':readExam', KOPEN = ns + ':readExamOpen';
  const EX = {}; FIX.exams.forEach(e => { EX[+e.id.replace(/\D/g, '')] = e; });
  for(const width of [390, 1280]){
    const tag = ` (${width} px)`;
    const o = await open(browser, b.page, width), {page} = o;
    for(const tab of TABS){
      await page.evaluate(t => show(t), tab); await page.waitForTimeout(150);
      const s = await page.evaluate(STATE, [tab, start[tab]]);
      const want = [...new Set(FIX[tab].map(x => x.exam))].sort((a, c) => a - c);
      check(s.sw && JSON.stringify(s.sw.map(x => x.n)) === JSON.stringify(want), `${TAB_NAME[tab]}: one switch button per exam with sections (${want.join(', ')})` + tag, s.sw && s.sw.map(x => x.n));
      if(!s.sw) continue;
      check(s.sw.every(x => x.b === EX[x.n].name && x.small === EX[x.n].date.split(',')[0].trim()), `${TAB_NAME[tab]}: each button names its exam and date ("${s.sw[0].text}")` + tag, s.sw.map(x => x.text));
      check(s.sw.every(x => x.h >= 43.5), `${TAB_NAME[tab]}: the buttons are at least 44 px tall` + tag, s.sw.map(x => x.h));
      check(s.sw.every(x => x.label === `${x.b}, ${x.small}`), `${TAB_NAME[tab]}: each button's accessible name keeps its name and date apart ("${s.sw[0].label}")` + tag, s.sw.map(x => x.label));
      const vis = s.folders.filter(f => f.shown), act = 4;
      check(vis.length === 1 && vis[0].n === act && vis[0].open && s.folders.filter(f => f.n !== act).every(f => !f.open && f.hidden === 'until-found') &&
            s.sw.every(x => x.pressed === String(x.n === act)), `${TAB_NAME[tab]}: Exam 4 (the active exam) shown, the others closed and hidden until found` + tag, s.folders.map(f => [f.n, f.open, f.hidden, f.shown]));
      check(s.folders.every(f => !f.head), `${TAB_NAME[tab]}: no folder header shown (the switch is the control)` + tag);
      // each section where DEENT puts it
      const bad = [], order = [];
      s.folders.forEach(f => {
        check(!f.direct.length, `${TAB_NAME[tab]} Exam ${f.n}: every section is in a professor's folder` + tag, f.direct);
        f.profs.forEach(p => {
          const k = p.key.split('/')[1];
          order.push(f.n + ':' + k);
          p.ids.forEach(id => { const e = EXPECT[tab][id];
            if(!e || e.exam !== f.n || (e.profs.length > 1 ? k !== '*' : k !== e.profs[0])) bad.push(`${id} in Exam ${f.n} / ${k}`); });
          const want = k === '*' ? 'Across professors' : FIX.profNames[k] || k;
          if(p.name !== want) bad.push(`folder ${p.key} named "${p.name}"`);
          const line = k === '*' ? 'Sections for more than one professor' : ((FIX.lines[f.n] || {})[k] || '');
          if(k === '*' ? !p.line.startsWith(line) : p.line !== line) bad.push(`folder ${p.key} line "${p.line}"`);
          if(p.count !== `${p.ids.length} section${p.ids.length === 1 ? '' : 's'}`) bad.push(`folder ${p.key} count "${p.count}" for ${p.ids.length}`);
        });
      });
      const placed = s.folders.reduce((a, f) => a.concat(...f.profs.map(p => p.ids)), []);
      check(!bad.length && placed.length === FIX[tab].length && !s.outside.length,
            `${TAB_NAME[tab]}: each of the ${FIX[tab].length} sections in its exam's folder and its professor's (several: Across professors), with DEENT's names, lines and counts` + tag, bad.slice(0, 6));
      const ord = s.folders.every(f => { const ks = f.profs.map(p => p.key.split('/')[1]); const rank = k => k === '*' ? -1 : FIX.professors.indexOf(k);
        return ks.every((k, i) => i === 0 || rank(ks[i - 1]) < rank(k)); });
      check(ord, `${TAB_NAME[tab]}: in each exam, Across professors first, then the professors in course.js order` + tag, order);
      // the rows (DEENT's .prow): one per section, closed, its heading the row's header; an Across professors row names its professors
      const rows = s.folders.reduce((a, f) => a.concat(...f.profs.map(p => p.rows.map(r => Object.assign({k: p.key.split('/')[1]}, r)))), []);
      const rowBad = rows.filter(r => r.open || r.head !== r.sec || r.tag !== (tab === 'guide' ? 'h2' : 'h3')).map(r => r.sec);
      check(rows.length === FIX[tab].length && !rowBad.length, `${TAB_NAME[tab]}: each of the ${FIX[tab].length} sections is a closed row whose header is its heading` + tag, {rows: rows.length, bad: rowBad.slice(0, 4)});
      const tagBad = rows.filter(r => { const e = EXPECT[tab][r.sec];
        return JSON.stringify(r.tags) !== JSON.stringify(r.k === '*' ? FIX.professors.filter(p => e.profs.includes(p)).map(p => FIX.profNames[p] || p) : []); }).map(r => [r.sec, r.tags]);
      const across = rows.filter(r => r.k === '*').length;
      check(!tagBad.length, `${TAB_NAME[tab]}: each of the ${across} Across professors rows names its professors in course.js order, and no other row names any` + tag, tagBad.slice(0, 4));
      // the professors' folders of the exam shown: two to a row only when the exam's folder is at least 900 px wide (a
      // container query on the folder's width); the kit's page is at most --maxw (860 px) wide, so on any screen they are
      // in one column, and at 1280 px they stand two to a row once the page is widened
      const cols = s.folders.find(f => f.n === act);
      const oneCol = c => c.profs.every(p => p.box.left === c.profs[0].box.left && p.box.w >= c.bodyW - 1);
      check(cols.bodyW < 900 && oneCol(cols), `${TAB_NAME[tab]}: Exam 4's folder is ${cols.bodyW} px wide (under 900): its professors' folders in one column, each the whole width` + tag,
            {bodyW: cols.bodyW, profs: cols.profs.map(p => [p.key, p.box])});
      if(width >= 1100){
        await page.evaluate(() => document.documentElement.style.setProperty('--maxw', '1240px')); await page.waitForTimeout(150);
        const w = (await page.evaluate(STATE, [tab, start[tab]])).folders.find(f => f.n === act), wsolo = w.profs.filter(p => !p.across);
        const side = wsolo.some((p, i) => wsolo.some((q, j) => j > i && Math.abs(p.box.top - q.box.top) <= 1 && p.box.left !== q.box.left));
        check(w.bodyW >= 900 && side && wsolo.filter(p => p.box.w < w.bodyW * 0.6).length >= 2 && w.profs.filter(p => p.across).every(p => p.box.w >= w.bodyW - 1),
              `${TAB_NAME[tab]}: with the page widened, Exam 4's folder is ${w.bodyW} px wide: its professors' folders stand two to a row, Across professors the whole width` + tag,
              {bodyW: w.bodyW, profs: w.profs.map(p => [p.key, p.box])});
        // a professor's folder with a row open takes the whole width
        const key = await page.evaluate(([t, n]) => { const p = document.querySelector(`#egx-${t}-${n} > .egbody > details.egp:not(.egpx)`); p.querySelector('details.egr').open = true; return p.dataset.egKey; }, [tab, act]);
        await page.waitForTimeout(100);
        const wo = (await page.evaluate(STATE, [tab, start[tab]])).folders.find(f => f.n === act), po = wo.profs.find(p => p.key === key);
        check(po && po.rows.some(r => r.open) && po.box.w >= wo.bodyW - 1, `${TAB_NAME[tab]}: with the page widened, ${key} with a row open takes the whole width` + tag, {bodyW: wo.bodyW, box: po && po.box});
        await page.evaluate(([t, n]) => { document.querySelectorAll(`#egx-${t}-${n} details.egr[open]`).forEach(r => { r.open = false; }); document.documentElement.style.removeProperty('--maxw'); }, [tab, act]);
        await page.waitForTimeout(100);
      }
      const same = await page.evaluate(SAME, tab);
      check(same.same && same.counts.every(c => c[1] === c[2]), `${TAB_NAME[tab]}: no section, heading, table or id lost or renamed against the tab without the module (${same.ids} ids)` + tag, same);
      check(same.navs === same.h3 && same.navOrder, `${TAB_NAME[tab]}: every heading keeps its jump-list entry, in the page's order` + tag, {navs: same.navs, h3: same.h3});
      const nav = await page.evaluate(t => { const p = document.getElementById('v-' + t), vis = e => getComputedStyle(e).display !== 'none';
        return {links: [...p.querySelectorAll('.refnav a')].filter(vis).map(a => +a.dataset.egExam), labels: [...p.querySelectorAll('.refnav .egnavx')].filter(vis).map(x => x.textContent)}; }, tab);
      check(nav.links.length > 0 && nav.links.every(n => n === act) && nav.labels.length === 1 && nav.labels[0].startsWith(EX[act].name),
            `${TAB_NAME[tab]}: the jump list shows Exam 4's sections only (${nav.links.length}), under its name` + tag, nav);
      const f4 = s.folders.find(f => f.n === act), olds = want.filter(n => n < act);
      check(f4.cross.startsWith(`${EX[act].name} also has`) && JSON.stringify(f4.crossGo) === JSON.stringify(olds),
            `${TAB_NAME[tab]}: Exam 4 says it also has questions from ${olds.map(n => 'Exam ' + n).join(', ')}, with a button to each` + tag, f4.cross);
      check(s.over <= 1, `${TAB_NAME[tab]}: no sideways scroll` + tag, s.over);
    }
    if(width === 390) await interactB(page, o, ns, KSEL, KOPEN, start, b);
    await noErrors(o, tag);
    await o.ctx.close();
  }
  b.rm();
}

async function interactB(page, o, ns, KSEL, KOPEN, start, b){
  const tag = ' (390 px)';
  const db = () => page.evaluate(() => JSON.stringify(DB));
  const reload = async () => { await page.reload(); await page.waitForFunction(() => document.querySelectorAll('#nav button').length > 3); };
  // the keys of localStorage before these steps (every write is also kept by the page's trap, across reloads)
  const keys0 = await page.evaluate(() => Object.keys(localStorage));
  const PICK = n => JSON.stringify({ref: {exam: n, active: FIX.activeExam}});

  // the professors' colours: the course lists more than eight (five added with no section); the first eight each have a
  // colour of their own, the ninth starts again at the first's, and the folders drawn wear their professor's
  const col = await page.evaluate(() => { const api = FX.api('exam-groups'), box = document.createElement('div');
    document.getElementById('v-ref').appendChild(box);
    const out = COURSE.professors.map(p => { const d = document.createElement('details'); d.className = 'egp ' + api.colour(p); box.appendChild(d);
      return {p, cls: api.colour(p), c: getComputedStyle(d).borderLeftColor}; });
    box.remove(); return out; });
  const first8 = col.slice(0, 8);
  check(col.length >= 9 && new Set(first8.map(x => x.cls)).size === 8 && new Set(first8.map(x => x.c)).size === 8 && col[8].cls === col[0].cls,
        `the first eight of the course's ${col.length} professors each have a colour of their own, the ninth the first's again` + tag, col.map(x => [x.p, x.cls, x.c]));
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  const worn = await page.evaluate(() => [...document.querySelectorAll('#v-ref details.egp:not(.egpx)')].map(p => [p.dataset.egKey.split('/')[1], [...p.classList].find(c => /^egp-/.test(c))]));
  const wornBad = worn.filter(([p, c]) => c !== col.find(x => x.p === p).cls);
  check(worn.length && !wornBad.length, `Reference: each of the ${worn.length} professors' folders wears its professor's colour` + tag, wornBad.slice(0, 4));

  // a pick stored under another active exam, or in DEENT's shape (a bare number, which names no active exam), is not used
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  for(const [what, v] of [['made while Exam 3 was the active exam', {ref: {exam: 1, active: 'exam3'}}], ['in DEENT\'s shape (a bare number)', {ref: 1}]]){
    await page.evaluate(([k, v]) => { localStorage.setItem(k, JSON.stringify(v)); show('topics'); show('ref'); }, [KSEL, v]); await page.waitForTimeout(100);
    check(JSON.stringify(await shown(page, 'ref')) === '[4]', `Reference: an Exam 1 pick stored ${what} is not used: Exam 4, the active exam, is shown` + tag, await shown(page, 'ref'));
  }
  await page.evaluate(k => { localStorage.removeItem(k); show('topics'); show('ref'); }, KSEL); await page.waitForTimeout(100);

  // a button of Exam 4's note on earlier exams: that exam shown, and the focus on its own button in the switch
  await page.click('#egx-ref-4 .egcross [data-eg-go="2"]'); await page.waitForTimeout(150);
  const fo = await page.evaluate(() => { const a = document.activeElement; return {n: a && a.dataset ? a.dataset.egN || null : null, inSwitch: !!(a && a.closest && a.closest('#egsw-ref'))}; });
  check(JSON.stringify(await shown(page, 'ref')) === '[2]' && fo.inSwitch && fo.n === '2' && await LS(page, KSEL) === PICK(2),
        'Reference: the Exam 2 button of Exam 4\'s note shows Exam 2, stores it, and moves the focus to the switch\'s Exam 2 button' + tag, {shown: await shown(page, 'ref'), fo});

  // the switch, stored per tab with the active exam, nothing in the progress
  const db0 = await db();
  await page.click('#egsw-ref [data-eg-n="1"]');
  check(JSON.stringify(await shown(page, 'ref')) === '[1]', 'Reference: a tap on Exam 1 shows Exam 1 alone' + tag, await shown(page, 'ref'));
  check(await LS(page, KSEL) === PICK(1), `Reference: the choice is stored under ${KSEL} for this tab only, with the active exam (${PICK(1)})` + tag, await LS(page, KSEL));
  check(await db() === db0, 'the switch writes nothing in the progress' + tag);
  const navNow = await page.evaluate(() => [...document.querySelectorAll('#v-ref .refnav a')].filter(a => getComputedStyle(a).display !== 'none').map(a => +a.dataset.egExam));
  check(navNow.length && navNow.every(n => n === 1), 'Reference: the jump list follows the switch (Exam 1\'s sections)' + tag, navNow);
  // a wide table in a row opened in the folder just shown is measured (the row's toggle), then the rows are closed again
  const wide = await page.evaluate(async () => {
    const rs = [...document.querySelectorAll('#egx-ref-1 details.egr')].filter(r => r.querySelector('.tscroll'));
    rs.forEach(r => { r.open = true; });
    await new Promise(x => setTimeout(x, 250));
    const out = [].concat(...rs.map(r => [...r.querySelectorAll('.tscroll')].map(x => ({wide: x.classList.contains('wide'),
      cue: !!(x.previousElementSibling && x.previousElementSibling.classList.contains('tcue') && !x.previousElementSibling.hidden)}))));
    rs.forEach(r => { r.open = false; });
    return out;
  });
  check(wide.length > 0 && wide.every(x => x.wide && x.cue), `Reference: the ${wide.length} wide table(s) in rows opened in Exam 1, shown by the switch, have their side cue` + tag, wide);
  await page.evaluate(() => show('tell')); await page.waitForTimeout(100);
  check(JSON.stringify(await shown(page, 'tell')) === '[4]', 'Tell apart keeps its own exam (Exam 4)' + tag, await shown(page, 'tell'));
  // a professor's folder closed by its header
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  const key = await page.evaluate(() => document.querySelector('#egx-ref-1 details.egp:not(.egpx)').dataset.egKey);
  const sel = `#egx-ref-1 details.egp[data-eg-key="${key}"]`;
  await page.click(`${sel} > summary`);
  check(!(await page.evaluate(s => document.querySelector(s).open, sel)) && JSON.parse(await LS(page, KOPEN) || '{}').ref[key] === false,
        `Reference: a tap on ${key}'s header closes it and stores that under ${KOPEN}` + tag, await LS(page, KOPEN));
  await page.evaluate(() => { show('topics'); show('ref'); }); await page.waitForTimeout(100);
  check(!(await page.evaluate(s => document.querySelector(s).open, sel)) && JSON.stringify(await shown(page, 'ref')) === '[1]', `Reference: drawn again, Exam 1 is shown and ${key} stays closed` + tag);
  await reload();
  await page.evaluate(() => show('ref')); await page.waitForTimeout(150);
  check(JSON.stringify(await shown(page, 'ref')) === '[1]' && !(await page.evaluate(s => document.querySelector(s).open, sel)), `after a reload Reference opens on Exam 1 with ${key} closed` + tag);
  await page.click(`${sel} > summary`);
  check(await page.evaluate(s => document.querySelector(s).open, sel) && JSON.parse(await LS(page, KOPEN)).ref[key] === true, `a second tap opens ${key} again and stores it` + tag);

  // a jump from Topics to a section of a hidden exam, its professor folder stored closed
  const lam3 = b.rf.lam3, lamKey = '3/Lam';
  await page.evaluate(([k, key]) => { const v = JSON.parse(localStorage.getItem(k) || '{}'); v.ref = Object.assign(v.ref || {}, {[key]: false}); localStorage.setItem(k, JSON.stringify(v)); }, [KOPEN, lamKey]);
  const stored0 = [await LS(page, KSEL), await LS(page, KOPEN)];
  await page.evaluate(() => show('topics')); await page.waitForTimeout(100);
  await page.evaluate(id => { const x = document.createElement('button'); x.id = 'egjump'; x.dataset.jump = 'ref:' + id; x.textContent = 'Read it'; document.getElementById('v-topics').prepend(x); }, lam3);
  await page.click('#egjump'); await page.waitForTimeout(400);
  const j = await onScreen(page, lam3), lamOpen = await page.evaluate(id => { const e = document.getElementById(id); return {prof: e.closest('details.egp').open, row: e.closest('details.egr').open}; }, lam3);
  check(JSON.stringify(await shown(page, 'ref')) === '[3]' && lamOpen.prof && lamOpen.row && j.inView && j.top >= 40,
        `a jump from Topics to ${lam3} (Exam 3, hidden) shows Exam 3 with Dr. Lam's folder (stored closed) and the section's row open, and the section on screen` + tag, {shown: await shown(page, 'ref'), lamOpen, j});
  check(JSON.stringify([await LS(page, KSEL), await LS(page, KOPEN)]) === JSON.stringify(stored0), 'the jump stores nothing' + tag);
  await page.click('#backbtn'); await page.waitForTimeout(200);
  check(await page.evaluate(() => VIEW) === 'topics', 'Back returns to Topics' + tag);

  // a jump inside Reference, then Back: the exam, the rows open and the line the reader left
  await page.evaluate(() => show('ref')); await page.waitForTimeout(150);
  check(JSON.stringify(await shown(page, 'ref')) === '[1]', 'Reference opened from its tab again shows the stored exam (Exam 1)' + tag, await shown(page, 'ref'));
  const opened = await page.evaluate(() => { const r = document.querySelector('#egx-ref-1 details.egr'); r.open = true; return r.dataset.egSec; });
  await page.evaluate(() => window.scrollTo(0, 600)); await page.waitForTimeout(150);
  await page.evaluate(id => { const x = document.createElement('button'); x.id = 'egjump2'; x.dataset.jump = 'ref:' + id; x.textContent = 'See Exam 3';
    const h = [...document.querySelectorAll('#egx-ref-1 h3')].find(e => e.getBoundingClientRect().top > 80); (h.closest('details.egr') || h).after(x); }, lam3);
  await page.waitForTimeout(100);
  const y0 = await page.evaluate(() => Math.round(scrollY)), at0 = await page.evaluate(WHERE, 'ref');
  // the button's own click (a tap would first scroll it into view): views.js's click listener and this module's see the same event
  await page.evaluate(() => document.getElementById('egjump2').click()); await page.waitForTimeout(400);
  check(JSON.stringify(await shown(page, 'ref')) === '[3]' && (await onScreen(page, lam3)).inView, 'a jump inside Reference to Exam 3 shows it and lands on the section' + tag);
  await page.click('#backbtn'); await page.waitForTimeout(300);
  const at1 = await page.evaluate(WHERE, 'ref'), rowsBack = await page.evaluate(() => [...document.querySelectorAll('#v-ref details.egr[open]')].map(r => r.dataset.egSec));
  check(JSON.stringify(await shown(page, 'ref')) === '[1]' && await page.evaluate(() => Math.round(scrollY)) === y0 && at1 && at0 && at1.id === at0.id && JSON.stringify(rowsBack) === JSON.stringify([opened]),
        `Back returns to Exam 1 at the same line, with the row the reader opened (${opened}) open and no other` + tag, {y0, y: await page.evaluate(() => Math.round(scrollY)), at0, at1, rowsBack});
  check(await LS(page, KSEL) === PICK(1), 'neither the jump nor Back changes the stored exam' + tag, await LS(page, KSEL));

  // the jump list and an in-page link into a closed folder
  await page.evaluate(() => { show('ref'); window.scrollTo(0, 0); }); await page.waitForTimeout(100);
  await page.evaluate(() => { document.querySelector('#v-ref .refnav-wrap').open = true; });
  const link = await page.evaluate(() => { const a = [...document.querySelectorAll('#v-ref .refnav a')].filter(a => getComputedStyle(a).display !== 'none').pop(); return a.getAttribute('href').slice(1); });
  await page.evaluate(id => { const t = document.getElementById(id), p = t.closest('details.egp'); p.open = false; }, link);
  await page.click(`#v-ref .refnav a[href="#${link}"]`); await page.waitForTimeout(300);
  const lk = await page.evaluate(id => { const t = document.getElementById(id); return {prof: t.closest('details.egp').open, row: t.closest('details.egr').open}; }, link);
  check((await onScreen(page, link)).inView && lk.prof && lk.row, `the jump list's last entry of Exam 1 (${link}), in a closed professor folder, opens it and its row and lands on it` + tag, {at: await onScreen(page, link), lk});
  await page.evaluate(() => window.scrollTo(0, 0));
  // the test's in-page link is in the body of a section of Exam 1: its row is opened first, as the reader would
  const inl = await page.evaluate(() => { const a = document.getElementById('eg-inlink'); if(!a) return false;
    a.closest('details.egp').open = true; a.closest('details.egr').open = true; a.scrollIntoView(); return true; });
  if(inl){
    await page.click('#eg-inlink'); await page.waitForTimeout(300);
    check(JSON.stringify(await shown(page, 'ref')) === '[3]' && (await onScreen(page, lam3)).inView, `an in-page link to ${lam3} in hidden Exam 3 shows it and lands on it` + tag, {shown: await shown(page, 'ref'), at: await onScreen(page, lam3)});
    // the link left #<id> in the address: taken off, so the reload below is not a navigation to that section
    await page.evaluate(() => history.replaceState(null, '', location.pathname + location.search));
  } else check(false, 'the test\'s in-page link is in Exam 1' + tag);

  // find-in-page reaches a hidden exam (the browser fires beforematch on it)
  await page.evaluate(() => FX.api('exam-groups').select('ref', 1));
  await page.evaluate(() => document.getElementById('egx-ref-2').dispatchEvent(new Event('beforematch')));
  const bm = await page.evaluate(() => ({shown: [...document.querySelectorAll('#v-ref > details.egx')].filter(f => f.open && !f.hasAttribute('hidden')).map(f => +f.dataset.egExam),
    pressed: (document.querySelector('#egsw-ref [aria-pressed="true"]') || {}).dataset}));
  check(JSON.stringify(bm.shown) === '[2]' && bm.pressed && bm.pressed.egN === '2' && await LS(page, KSEL) === PICK(1), 'find-in-page on hidden Exam 2 (beforematch) shows it and moves the switch, storing nothing' + tag, bm);

  // the place kept across a reload
  await page.click('#egsw-ref [data-eg-n="2"]');
  await page.evaluate(() => { const h = document.querySelectorAll('#egx-ref-2 h3'); h[Math.min(5, h.length - 1)].scrollIntoView(); window.scrollBy(0, -100); });
  await page.waitForTimeout(800);
  const pl0 = await page.evaluate(WHERE, 'ref');
  await reload(); await page.waitForTimeout(1600);
  const pl1 = await page.evaluate(WHERE, 'ref');
  check(await page.evaluate(() => VIEW) === 'ref' && JSON.stringify(await shown(page, 'ref')) === '[2]' && pl0 && pl1 && pl0.id === pl1.id && Math.abs(pl0.top - pl1.top) <= 4,
        'after a reload Reference comes back on Exam 2 at the same line' + tag, {pl0, pl1, shown: await shown(page, 'ref')});

  // printing (rows have no id: they are named by their section)
  const FOLDS = '#v-ref details.egx, #v-ref details.egp, #v-ref details.egr';
  const snap = s => [...document.querySelectorAll(s)].map(d => [d.id || d.dataset.egSec, d.open, d.getAttribute('hidden')]);
  const before = await page.evaluate(snap, FOLDS);
  const during = await page.evaluate(s => { window.dispatchEvent(new Event('beforeprint'));
    return {shut: [...document.querySelectorAll(s)].filter(d => !d.open || d.hasAttribute('hidden')).length}; }, FOLDS);
  await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
  const after = await page.evaluate(snap, FOLDS);
  await page.waitForTimeout(150);
  check(during.shut === 0 && before.some(d => !d[1]) && JSON.stringify(after) === JSON.stringify(before), `printing opens every folder and row (${before.length}), then puts each back as it was` + tag, {during});
  // in print, the exam folders' own headers (hidden on screen with the switch) are printed as the exams' headings
  await page.emulateMedia({media: 'print'});
  const ph = await page.evaluate(() => [...document.querySelectorAll('#v-ref > details.egx > summary')].map(x => ({head: getComputedStyle(x).display, chev: getComputedStyle(x.querySelector('.egchev')).display})));
  await page.emulateMedia({media: 'screen'});
  check(ph.length > 1 && ph.every(x => x.head !== 'none' && x.chev === 'none'), 'in print, each exam folder\'s header is shown (as the exam\'s heading), its Open/Close mark is not' + tag, ph);

  // the api's resolve: a section whose lectures span two exams goes with the later exam, under both professors
  const two = [LECTURES.find(l => l.exam === 1 && l.prof === 'Smith'), LECTURES.find(l => l.exam === 2 && l.prof === 'Patel')];
  const rs = await page.evaluate(ids => FX.api('exam-groups').resolve(ids), two.map(l => l.id));
  check(rs && rs.exam === 2 && JSON.stringify(rs.profs) === '["Smith","Patel"]', `resolve([${two.map(l => l.id).join(', ')}]), lectures of Exams 1 and 2: Exam 2, professors Smith and Patel` + tag, rs);

  // the reading hook while Reference is on screen: a part of a tab is left as it is; the whole tab, changed by an earlier
  // module's hook (here: a paragraph added at its end), is drawn in folders
  const hk = await page.evaluate(() => { show('ref'); const one = refFigures('<h3 id="eg-frag">A part of a tab</h3>\n<p>Not the whole tab.</p>');
    const all = refFigures(REFERENCE_HTML + '\n<p id="eg-more">Added by an earlier module.</p>');
    return {frag: /class="egx/.test(one), fragKept: one.includes('id="eg-frag"'), whole: /class="egx/.test(all) && all.includes('id="eg-more"')}; });
  check(!hk.frag && hk.fragKept && hk.whole, 'on Reference, the reading hook leaves a part of a tab as it is and folds the whole tab changed by an earlier hook' + tag, hk);

  // the export of the reading tabs from Settings
  const ex = await page.evaluate(() => { show('settings'); const h = readingHtml(); return {folds: /class="egx/.test(h), ids: ['gdeck-pp', 'tell-ex4-ar', 'ref-p8-sun'].every(i => h.includes(`id="${i}"`))}; });
  check(!ex.folds && ex.ids, 'the Settings export of the reading tabs is drawn without folders, every section in it' + tag, ex);

  // what was stored: every write the page's trap kept (it keeps them in sessionStorage, so across the two reloads), and
  // the keys of localStorage new since these steps began
  const W = await page.evaluate(() => window.__writes || []), keys1 = await page.evaluate(() => Object.keys(localStorage));
  const modW = W.filter(w => w[3]), modBad = modW.filter(w => !(w[0] === 'setItem' && w[1] === 'ls' && [KSEL, KOPEN].includes(w[2])));
  check(!modBad.length && modW.some(w => w[2] === KSEL) && modW.some(w => w[2] === KOPEN),
        `each of the ${modW.length} storage writes made by the module's own code is to ${KSEL} or ${KOPEN}, and both are written` + tag, {bad: modBad.slice(0, 4), writes: W.length});
  const fresh = keys1.filter(k => !keys0.includes(k));
  const coreOnly = k => W.some(w => w[2] === k) && W.filter(w => w[2] === k).every(w => !w[3]);
  const other = fresh.filter(k => ![KSEL, KOPEN].includes(k)), notCore = other.filter(k => !coreOnly(k));
  check(fresh.includes(KSEL) && fresh.includes(KOPEN) && !notCore.length,
        `the keys new in localStorage since these steps began are ${KSEL} and ${KOPEN}` + (other.length ? ` and ${other.length} written by the core alone (${other.join(', ')})` : '') + tag, {fresh, notCore});
}

/* ---------- C: no switch ---------- */
async function partC(browser){
  console.log('\n=== C: no switch, Guides as sections, Exam 2 active, two sections without an entry, a stray heading, an unused entry (scratch copy) ===');
  const ref1 = FIX.ref.find(s => s.exam === 2).id, refPrev = FIX.ref[FIX.ref.findIndex(s => s.id === ref1) - 1];
  const tell0 = FIX.tell[0].id, tellNext = FIX.tell[1];
  // an <h2> before the first Reference section of Exam 3: it starts no section, so it is filed with the last of Exam 2
  const ref3 = FIX.ref.find(s => s.exam === 3).id, ref3Prev = FIX.ref[FIX.ref.findIndex(s => s.id === ref3) - 1].id;
  const G = groupsFor(TABS, [ref1, tell0]);
  // guide-0: the id the core gives the first Guides heading (it has none); its section's start is the <section>, whose id is gdeck-...
  const sections = Object.assign({}, G.sections, {'guide-0': LECTURES[0].id});
  const b = build('eg-c', {groups: {sections}, opts: {switch: false}, guideForm: 'section', active: 'exam2', strayBefore: ref3});
  if(b.code !== 0){ check(false, 'the scratch copy C builds', b.out.split('\n').slice(-3).join(' ')); return; }
  const o = await open(browser, b.page, 390), {page} = o, tag = ' (C)';
  const ns = await page.evaluate(() => NS), KOPEN = ns + ':readExamOpen';
  const fold = t => page.evaluate(STATE, [t, DEF.start[t]]);
  for(const tab of TABS){
    await page.evaluate(t => show(t), tab); await page.waitForTimeout(100);
    const s = await fold(tab), want = tab === 'tell' ? 1 : 2;
    check(!s.sw && s.folders.every(f => f.head && !f.hidden && f.shown === f.open) && s.folders.filter(f => f.open).map(f => f.n).join() === String(want),
          `${TAB_NAME[tab]}: every exam folder has its header; ${tab === 'tell' ? 'no Exam 2 here: Exam 1, the latest before it, is' : 'Exam 2, the active exam, is'} the one open` + tag, s.folders.map(f => [f.n, f.open, f.head, f.hidden]));
  }
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  const st = await page.evaluate(() => FX.api('exam-groups').state('ref')), stT = await page.evaluate(() => { show('tell'); return FX.api('exam-groups').state('tell'); });
  const where = (s, id) => s.drawn.sections.find(x => x.id === id);
  const a = where(st, ref1), bb = where(stT, tell0);
  check(JSON.stringify(st.unassigned) === JSON.stringify([ref1]) && a.exam === refPrev.exam && JSON.stringify(a.profs) === JSON.stringify([].concat(refPrev.prof)),
        `Reference: ${ref1} (no entry) goes with the section before it (${refPrev.id}, Exam ${refPrev.exam}) and is reported` + tag, {unassigned: st.unassigned, a});
  check(JSON.stringify(stT.unassigned) === JSON.stringify([tell0]) && bb.exam === tellNext.exam && JSON.stringify(bb.profs) === JSON.stringify([].concat(tellNext.prof)),
        `Tell apart: ${tell0}, the first section, with no entry goes with the next (${tellNext.id}) and is reported` + tag, {unassigned: stT.unassigned, bb});
  check(st.stray.length === 1 && st.stray[0].after === ref3Prev && st.stray[0].tag === 'h2' && st.stray[0].id === 'eg-stray' && !stT.stray.length,
        `Reference: the <h2> written before ${ref3} starts no section, is filed with ${ref3Prev} and is reported as stray` + tag, {stray: st.stray, tell: stT.stray});
  const un = await page.evaluate(() => FX.api('exam-groups').unused());
  check(un.complete && JSON.stringify(un.ids) === '["guide-0"]', 'the entry guide-0 (a heading\'s id, not its section\'s) is reported as naming no section start' + tag, un);
  const gst = await page.evaluate(() => { show('guide'); const r = document.querySelector('#v-guide details.egr'); const h = r && r.querySelector(':scope > summary > h3');
    return {row: !!r, head: h ? h.id : null, moved: r ? r.dataset.egMoved : null, sec: r ? r.dataset.egSec : null, secFirst: r ? (r.querySelector(':scope > section') || {}).id : null}; });
  check(gst.row && gst.head === 'guide-0' && gst.moved === '1' && gst.sec === FIX.guide[0].id && gst.secFirst === FIX.guide[0].id,
        `Guides: a section's first heading (guide-0) is its row's header, the <section> (${FIX.guide[0].id}) under it` + tag, gst);
  // a jump into closed Exam 1 with nothing stored: Exam 1 opens, and Exam 2 (the active exam's, open by default) stays open
  const t1 = FIX.ref.find(s => s.exam === 1 && s.id !== FIX.ref[0].id).id, k00 = await LS(page, KOPEN);
  await page.evaluate(() => show('topics'));
  await page.evaluate(id => { const x = document.createElement('button'); x.id = 'egjumpc0'; x.dataset.jump = 'ref:' + id; x.textContent = 'Read'; document.getElementById('v-topics').prepend(x); }, t1);
  await page.click('#egjumpc0'); await page.waitForTimeout(400);
  const s0 = await fold('ref');
  check(JSON.stringify(s0.folders.filter(f => f.open).map(f => f.n)) === '[1,2]' && (await onScreen(page, t1)).inView && await LS(page, KOPEN) === k00,
        `a jump to ${t1} with nothing stored opens Exam 1 and keeps Exam 2, the active exam's, open; the others closed; nothing stored` + tag, {open: s0.folders.map(f => [f.n, f.open]), at: await onScreen(page, t1)});
  // headers tapped
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  await page.click('#egx-ref-3 > summary'); await page.click('#egx-ref-2 > summary');
  check(JSON.stringify((JSON.parse(await LS(page, KOPEN) || '{}').ref) || {}) === '{"2":false,"3":true}', 'Reference: Exam 3 tapped open and Exam 2 tapped closed are stored' + tag, await LS(page, KOPEN));
  await page.evaluate(() => { show('topics'); show('ref'); }); await page.waitForTimeout(100);
  check(JSON.stringify((await fold('ref')).folders.filter(f => f.open).map(f => f.n)) === '[3]', 'drawn again, Exam 3 is open and Exam 2 closed' + tag);
  // a jump into closed Exam 1
  const k0 = await LS(page, KOPEN);
  await page.evaluate(() => show('topics'));
  await page.evaluate(id => { const x = document.createElement('button'); x.id = 'egjumpc'; x.dataset.jump = 'ref:' + id; x.textContent = 'Read'; document.getElementById('v-topics').prepend(x); }, t1);
  await page.click('#egjumpc'); await page.waitForTimeout(400);
  const s1 = await fold('ref');
  check(JSON.stringify(s1.folders.filter(f => f.open).map(f => f.n)) === '[1,3]' && (await onScreen(page, t1)).inView && await LS(page, KOPEN) === k0,
        `a jump to ${t1} opens closed Exam 1 and lands on it; Exam 3 (stored open) stays open, Exam 2 (stored closed) and Exam 4 closed; nothing stored` + tag, {open: s1.folders.map(f => [f.n, f.open]), at: await onScreen(page, t1)});
  await page.evaluate(() => { show('topics'); }); await L.tab(page, 'ref'); await page.waitForTimeout(100);
  check(!(await fold('ref')).folders.find(f => f.n === 1).open, 'Reference opened from its tab again has Exam 1 closed' + tag);
  // a jump to a Guides section (its <section>, whose heading is now the row's header): the row opens and the header is on screen
  const g1 = FIX.guide.find(x => x.exam === 1).id;
  await page.evaluate(() => show('topics'));
  await page.evaluate(id => { const x = document.createElement('button'); x.id = 'egjumpg'; x.dataset.jump = 'guide:' + id; x.textContent = 'Read the guide'; document.getElementById('v-topics').prepend(x); }, g1);
  await page.click('#egjumpg'); await page.waitForTimeout(500);
  const gl = await page.evaluate(id => { const sec = document.getElementById(id), row = sec.closest('details.egr'), sm = row.querySelector(':scope > summary').getBoundingClientRect();
    return {view: VIEW, exam: sec.closest('details.egx').open, row: row.open, top: Math.round(sm.top), h: Math.round(sm.height), inner: innerHeight}; }, g1);
  check(gl.view === 'guide' && gl.exam && gl.row && gl.h > 0 && gl.top >= 0 && gl.top < gl.inner / 2,
        `a jump to the Guides section ${g1} (Exam 1, closed) opens its exam and row and lands with the row's header, its heading, on screen` + tag, gl);
  check(await page.evaluate(() => (FX.api('exam-groups').state('ref').drawn || {}).switch) === false, 'the switch option off: no switch' + tag);
  await noErrors(o, tag);
  await o.ctx.close();
  b.rm();
}

/* ---------- D: Reference only, no professor folders, `otherwise` ---------- */
async function partD(browser){
  console.log('\n=== D: Reference only, no professor folders, otherwise (scratch copy) ===');
  const half = FIX.ref.filter((s, i) => i % 2 === 0).map(s => s.id);
  const G = groupsFor(['ref'], half);
  const other = LECTURES.find(l => l.exam === 1);
  const b = build('eg-d', {groups: {sections: G.sections, otherwise: other.id}, opts: {tabs: ['ref'], byProfessor: false}});
  if(b.code !== 0){ check(false, 'the scratch copy D builds', b.out.split('\n').slice(-3).join(' ')); return; }
  const o = await open(browser, b.page, 390), {page} = o, tag = ' (D)';
  for(const tab of ['guide', 'tell']){
    await page.evaluate(t => show(t), tab);
    check(await page.evaluate(t => !document.querySelector(`#v-${t} details.egx`), tab), `${TAB_NAME[tab]}: not in the option tabs, drawn without folders` + tag);
  }
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  const s = await page.evaluate(STATE, ['ref', DEF.start.ref]), st = await page.evaluate(() => FX.api('exam-groups').state('ref'));
  const direct = s.folders.reduce((a, f) => a.concat(f.direct), []);
  const wrong = st.drawn.sections.filter(x => half.includes(x.id) ? !(x.exam === other.exam && JSON.stringify(x.profs) === JSON.stringify([other.prof])) : x.exam !== EXPECT.ref[x.id].exam);
  check(s.folders.every(f => !f.profs.length) && direct.length === FIX.ref.length, `Reference: no professor folders; all ${FIX.ref.length} sections directly in their exams' folders` + tag, {direct: direct.length});
  check(!st.unassigned.length && !wrong.length, `Reference: the ${half.length} sections not named go where otherwise (${other.id}) says; none reported` + tag, {wrong: wrong.slice(0, 4), unassigned: st.unassigned.slice(0, 4)});
  await noErrors(o, tag);
  await o.ctx.close();
  b.rm();
}

/* ---------- E: the folders cannot be drawn ---------- */
async function partE(browser){
  console.log('\n=== E: a start selector the browser refuses (scratch copy) ===');
  const b = build('eg-e', {groups: {sections: groupsFor(TABS).sections}, opts: {start: {ref: 'h3['}}});
  if(b.code !== 0){ check(false, 'the scratch copy E builds', b.out.split('\n').slice(-3).join(' ')); return; }
  const o = await open(browser, b.page, 390), {page} = o;
  await page.evaluate(() => show('ref')); await page.waitForTimeout(100);
  const r = await page.evaluate(() => ({folds: document.querySelectorAll('#v-ref details.egx').length, h3: document.querySelectorAll('#v-ref h3').length,
    errs: FX.errors.filter(e => e.module === 'exam-groups').map(e => e.where), on: FX.on('exam-groups')}));
  check(r.folds === 0 && r.h3 === FIX.ref.length && r.errs.includes('reading') && !r.on && !o.errors.length,
        `the tab is drawn flat with all ${FIX.ref.length} sections, the module off for the visit with its error in FX.errors (E)`, r);
  await o.ctx.close();
  b.rm();
}

/* ---------- the build step ---------- */
function refusals(){
  console.log('\n=== the build step refuses ===');
  const G = groupsFor(TABS).sections, id0 = FIX.ref[0].id;
  for(const [what, o, re] of [
    ['no EXAM_GROUPS', {groups: null}, /EXAM_GROUPS is not declared/],
    ['a lecture course.js does not list', {groups: {sections: Object.assign({}, G, {[id0]: 'egNoSuchLecture'})}}, /names "egNoSuchLecture", which course\.js `lectures` does not list/],
    ['a section id no tab has', {groups: {sections: Object.assign({}, G, {'ref-no-such-section': LECTURES[0].id})}}, /names "ref-no-such-section", which no reading tab/],
    ['an exam that is not a whole number from 1', {groups: {sections: Object.assign({}, G, {[id0]: {exam: 0, prof: 'Smith'}})}}, /has exam 0, not a whole number from 1/],
    ['a professor course.js `professors` does not list, said outright', {groups: {sections: Object.assign({}, G, {[id0]: {exam: 1, prof: 'Nobody'}})}},
     /names professor "Nobody", which course\.js `professors` does not list/],
    ['a professor course.js `professors` does not list, as a lecture\'s prof', {groups: {sections: G}, lectures: LECTURES.map(l => l.id === G[id0] ? Object.assign({}, l, {prof: 'Nobody'}) : l)},
     new RegExp(`lecture ${G[id0]} names professor "Nobody", which course\\.js \`professors\` does not list`)],
    ['a tab that is not a reading tab', {groups: {sections: G}, opts: {tabs: ['ref', 'quiz']}}, /option tabs/],
    ['an empty start selector', {groups: {sections: G}, opts: {start: {ref: ''}}}, /option start/],
  ]){
    const b = build('eg-bad', o);
    check(b.code !== 0 && re.test(b.out) && !fs.existsSync(b.page), `${what}: the build stops with its message`, b.out.split('\n').pop());
    b.rm();
  }
}

(async () => {
  L.PAGE.need(NAME);
  if(!FIX || !Array.isArray(FIX.ref)) { console.log(`FAIL: ${NAME}: the fixture line is missing`); process.exit(1); }
  refusals();
  const {browser} = await L.launch(NAME);
  try {
    await ownPage(browser);
    await partB(browser);
    await partC(browser);
    await partD(browser);
    await partE(browser);
  } finally { await browser.close(); }
  L.finish(NAME);
})().catch(e => { console.log('FAIL: ' + NAME + ': crashed: ' + (e && e.stack || e)); process.exit(1); });
