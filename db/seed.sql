-- Optional starter TOEIC content for your Cloudflare D1 database
-- Run after schema.sql:
--   npx wrangler d1 execute <YOUR_DB_NAME> --remote --file=db/seed.sql

INSERT INTO practice_sets (title, description, section, parts, time_limit_minutes)
VALUES (
  'Part 5 — Business Grammar & Connectors Drill',
  'High-frequency TOEIC Part 5 incomplete sentences covering word forms, verb tenses, and prepositions.',
  'reading',
  '5',
  8
);

INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, NULL, 5, 1,
  'Ms. Takahashi will review the quarterly budget report _______ she returns from the Osaka conference.',
  'as soon as', 'during', 'despite', 'until to', 'A',
  '''As soon as'' introduces a time clause with a subject and verb. ''During'' and ''despite'' require a noun phrase.'
FROM practice_sets WHERE title = 'Part 5 — Business Grammar & Connectors Drill' LIMIT 1;

INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, NULL, 5, 2,
  'The newly renovated conference hall can comfortably _______ up to 450 attendees.',
  'accommodation', 'accommodating', 'accommodate', 'accommodated', 'C',
  'After the modal verb ''can'', use the base verb form: ''accommodate''.'
FROM practice_sets WHERE title = 'Part 5 — Business Grammar & Connectors Drill' LIMIT 1;

INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
SELECT id, NULL, 5, 3,
  'All reimbursement requests must be submitted with original receipts _______ than five business days after the trip.',
  'no late', 'no later', 'not latest', 'never late', 'B',
  'The fixed TOEIC deadline expression is ''no later than + [time]''.'
FROM practice_sets WHERE title = 'Part 5 — Business Grammar & Connectors Drill' LIMIT 1;

INSERT OR IGNORE INTO vocab_cards (word, phonetic, part_of_speech, meaning, example, category) VALUES
  ('reimburse', '/ˌriː.ɪmˈbɜːrs/', 'verb', 'To pay back money spent for business or travel.', 'The company will reimburse employees for approved travel expenses.', 'Finance'),
  ('itinerary', '/aɪˈtɪn.ə.rer.i/', 'noun', 'A detailed plan or schedule of a journey.', 'Please review the attached itinerary before your flight.', 'Travel'),
  ('mandatory', '/ˈmæn.də.tɔːr.i/', 'adjective', 'Required by rules or law; compulsory.', 'Attendance at the safety orientation is mandatory.', 'Office Policy'),
  ('preliminary', '/prɪˈlɪm.ə.ner.i/', 'adjective', 'Happening before a more important action; initial.', 'Preliminary sales figures show a 12% increase.', 'Management'),
  ('complimentary', '/ˌkɑːm.pləˈmen.tər.i/', 'adjective', 'Provided free of charge as a courtesy.', 'Hotel guests receive a complimentary breakfast.', 'Hospitality'),
  ('discrepancy', '/dɪˈskrep.ən.si/', 'noun', 'An unexpected difference between two figures or accounts.', 'The auditor found a discrepancy between the receipt and invoice.', 'Finance'),
  ('expedite', '/ˈek.spə.daɪt/', 'verb', 'To make an action or process happen sooner.', 'We paid extra to expedite shipping for the banners.', 'Logistics');

-- Starter TOEIC Writing prompts (all 13 sub-types across Parts 1, 2, and 3)
INSERT INTO writing_prompts (part, sub_type, title, instructions, prompt_body, keywords_json, directions_json, image_url, time_limit_minutes, min_words, sample_answer, tips) VALUES
  -- ==================== PART 1: Picture Sentences (4 sub-types) ====================
  (
    1,
    'noun_verb',
    'Part 1 (Noun + Verb) — Sales Chart Presentation',
    'Write ONE grammatically correct sentence based on the picture. You must use BOTH given words (you may change their forms and order).',
    'Scene: A woman stands in front of a bar-chart screen and points at the data while two colleagues listen at a table.',
    '["woman","present"]',
    '[]',
    '/writing/part1-presentation.svg',
    2,
    5,
    'A woman is presenting quarterly sales charts to her colleagues in a meeting room.',
    'Use Present Continuous (is presenting) to describe actions happening right now in a photo.'
  ),
  (
    1,
    'prep_adverb',
    'Part 1 (Preposition / Adverb) — Office Lobby Waiting Area',
    'Write ONE grammatically correct sentence based on the picture using BOTH given words/phrases.',
    'Scene: A man sits on a lobby bench holding a folder right beside a tall potted plant.',
    '["sit","next to"]',
    '[]',
    '/writing/part1-lobby.svg',
    2,
    5,
    'A man is sitting next to a potted plant while holding a folder in the lobby.',
    'Pay attention to spelling when adding -ing (''sit'' -> ''sitting'') and keep the preposition phrase ''next to + noun'' intact.'
  ),
  (
    1,
    'adj_noun',
    'Part 1 (Adjective / Noun Pair) — Conference Room Setup',
    'Write ONE grammatically correct sentence based on the picture using BOTH given words.',
    'Scene: Several unoccupied office chairs are arranged neatly around a long wooden conference table with notebooks on top.',
    '["empty","chair"]',
    '[]',
    '/writing/part1-conference.svg',
    2,
    5,
    'Several empty chairs are neatly arranged around the conference room table.',
    'When no people are in the photo, passive voice (''are arranged'', ''have been placed'') or ''There are...'' works very naturally.'
  ),
  (
    1,
    'conjunction',
    'Part 1 (Conjunction Clause) — Coworkers Reviewing Documents',
    'Write ONE complex sentence based on the picture using BOTH given words.',
    'Scene: Two colleagues sit across a shared desk looking over paper documents with a laptop and a hot mug of coffee on the table.',
    '["while","review"]',
    '[]',
    '/writing/part1-review.svg',
    2,
    6,
    'Two coworkers are sitting at a desk while reviewing printed documents together.',
    'After ''while'', you can use either a full clause (''while they are reviewing...'') or a participle phrase (''while reviewing...'') when the subject is the same.'
  ),

  -- ==================== PART 2: Respond to a Written Request (5 sub-types) ====================
  (
    2,
    'inquiry',
    'Part 2 (Information Inquiry) — Annual Marketing Conference',
    'Respond to the e-mail as an employee who wants to attend the conference. In your e-mail, ask TWO questions, give ONE piece of information, and make ONE request.',
    'From: Events Team <events@pacificsummit.org>
To: Prospective Attendees
Subject: Early Registration Open — Pacific Marketing Summit

Dear Colleague,

Registration is now open for the annual Pacific Marketing Summit, taking place on November 14–15 at the Harborview Convention Center. Early-bird discounts are available for groups of three or more attendees from the same company.

Please reply to this e-mail if you need any additional information before completing your registration.

Best regards,
Hannah Lin
Events Coordinator',
    '[]',
    '["Ask TWO questions about the conference or discount","Give ONE piece of information about your team","Make ONE request (e.g., brochure, invoice, or registration form)"]',
    NULL,
    10,
    60,
    'Dear Ms. Lin,

Thank you for letting us know about the upcoming Pacific Marketing Summit. Four members of our marketing department are planning to attend this year, so we would like to take advantage of the group early-bird discount.

Before we register, I have two quick questions. First, what is the exact deadline for receiving the early-bird rate? Second, does the registration fee include lunch and access to the afternoon workshop materials?

Could you also send me a copy of the detailed session schedule so our manager can approve the trip?

Best regards,
Alex Nguyen',
    'Keep your reply structured in 3 short paragraphs: (1) Greeting + context/information, (2) Questions, (3) Request + polite sign-off.'
  ),
  (
    2,
    'request_order',
    'Part 2 (Request / Order) — Adjusting a Catering Order',
    'Respond to the e-mail as the office coordinator. In your e-mail, give TWO pieces of information, make ONE request, and ask ONE question.',
    'From: Marcus Bell <orders@freshbitecatering.com>
To: Office Coordinator
Subject: Confirmation — Client Lunch Order #4821

Hello,

We are writing to confirm your lunch order for 25 boxed meals scheduled for delivery this Thursday at 12:00 P.M. to your main reception desk.

If you need to update the headcount, dietary preferences, or delivery instructions, please let us know at least 24 hours in advance.

Sincerely,
Marcus Bell
FreshBite Catering',
    '[]',
    '["Give TWO pieces of information (e.g., updated guest count and dietary need)","Make ONE request regarding delivery time or location","Ask ONE question about pricing or billing"]',
    NULL,
    10,
    60,
    'Dear Mr. Bell,

Thank you for confirming Order #4821 for Thursday''s client lunch. I am writing to share two updates to our order. First, our final guest count has increased from 25 to 32 people. Second, six of those meals need to be vegetarian and nut-free.

Could you please deliver the food slightly earlier at 11:30 A.M. directly to Conference Room B on the fourth floor instead of the main reception desk?

Also, will the updated invoice be sent electronically after delivery, or do we need to pay the difference in advance?

Best regards,
Minh Tran',
    'Mirror key details from the incoming email (Order #4821, Thursday) so your response feels grounded and natural.'
  ),
  (
    2,
    'complaint_solution',
    'Part 2 (Complaint / Solution) — Damaged Office Printer Delivery',
    'Respond to the e-mail as the customer. In your e-mail, explain TWO problems with the delivery, give ONE piece of information, and make ONE request.',
    'From: Customer Care <support@officetechsupply.com>
To: Valued Customer
Subject: Delivery Follow-Up — Order #9034

Dear Customer,

Our records show that your new LaserPro 500 office printer (Order #9034) was delivered yesterday afternoon. We hope everything arrived in excellent condition.

If you experienced any issues with your shipment or setup, please reply directly to this message and our support team will assist you right away.

Kind regards,
Rachel Ortiz
Customer Care Specialist',
    '[]',
    '["Explain TWO problems with the printer or shipment","Give ONE piece of information (e.g., when you need it or your availability)","Make ONE request (e.g., replacement, refund, or technician visit)"]',
    NULL,
    10,
    60,
    'Dear Ms. Ortiz,

Thank you for following up on Order #9034. Unfortunately, we encountered two problems when the LaserPro 500 printer arrived yesterday. First, the paper tray on the lower unit was cracked during shipping, so it does not close properly. Second, the extra black toner cartridges we paid for were missing from the box.

Our accounting department needs a working printer before our quarterly audit starts next Monday.

Could you please arrange a free replacement printer and send the missing toner cartridges by this Friday? I have attached photos of the damaged tray for your reference.

Sincerely,
David Park',
    'Stay polite and professional even when making a complaint—use phrases like ''Unfortunately,'' and ''Could you please arrange...''.'
  ),
  (
    2,
    'invitation_event',
    'Part 2 (Invitation / Event) — Leadership Workshop Invitation',
    'Respond to the e-mail as a team lead. In your e-mail, express thanks, ask TWO questions, and make ONE suggestion.',
    'From: Claire Novak <hr@northbridge.com>
To: Department Team Leads
Subject: Invitation — Q4 Leadership & Communication Workshop

Hi everyone,

Human Resources is hosting a half-day Leadership & Communication Workshop on Friday, October 24, from 1:00 P.M. to 5:00 P.M. in the main auditorium. The session will cover cross-team collaboration and effective feedback.

Please reply by Tuesday if you plan to attend or have any ideas for topics we should include.

Warm regards,
Claire Novak
HR Director',
    '[]',
    '["Express thanks for the invitation and confirm attendance","Ask TWO questions about the workshop","Make ONE suggestion for a topic or activity"]',
    NULL,
    10,
    60,
    'Dear Claire,

Thank you very much for organizing the Q4 Leadership & Communication Workshop. I would be happy to attend on Friday, October 24.

Before the session, could you let me know whether we need to complete any reading materials in advance? Also, will remote team leads be able to join the workshop via video conference?

For the agenda, I would like to suggest adding a short role-play activity on giving constructive feedback during performance reviews, as many new managers on my team have asked for practical examples.

Best regards,
Linh Pham',
    'Use polite suggestion structures such as ''I would like to suggest adding...'' or ''It might be helpful to include...''.'
  ),
  (
    2,
    'feedback_application',
    'Part 2 (Application / Feedback) — Job Interview Follow-Up',
    'Respond to the e-mail as the applicant. In your e-mail, give TWO pieces of information, ask ONE question, and express appreciation.',
    'From: Kenji Sato <recruiting@solarismedia.com>
To: Applicant
Subject: Interview Scheduling — Junior Project Coordinator

Dear Applicant,

Thank you for applying for the Junior Project Coordinator position at Solaris Media. Our hiring team was impressed by your background and would like to invite you to a 45-minute interview next week.

Please reply with your availability and let us know if you need any details before the interview.

Best regards,
Kenji Sato
Talent Acquisition',
    '[]',
    '["Express appreciation for the interview opportunity","Give TWO pieces of information (your available times + a relevant detail)","Ask ONE question about the interview format or preparation"]',
    NULL,
    10,
    60,
    'Dear Mr. Sato,

Thank you very much for inviting me to interview for the Junior Project Coordinator position. I am very excited about the opportunity to speak with the Solaris Media team.

I am available for an interview next Tuesday between 9:00 A.M. and 1:00 P.M., or any time on Thursday afternoon. In addition, I have attached an updated copy of my portfolio summarizing two recent product launches I coordinated.

Could you please let me know whether the interview will be conducted in person at your downtown office or online via video call?

Sincerely,
Mai Hoang',
    'Check off every single direction as you write—missing even one bullet point caps your Part 2 score.'
  ),

  -- ==================== PART 3: Write an Opinion Essay (4 sub-types) ====================
  (
    3,
    'agree_disagree',
    'Part 3 (Agree / Disagree) — Remote Work & Team Collaboration',
    'Read the question below. You have 30 minutes to plan, write, and revise your essay. Typically, an effective response will contain a minimum of 300 words.',
    'Do you agree or disagree with the following statement?

"Allowing employees to work from home several days a week improves overall company productivity."

Use specific reasons and examples to support your opinion.',
    '[]',
    '["State a clear opinion (Agree or Disagree) in your introduction","Develop 2–3 distinct body paragraphs with specific workplace examples","Conclude by restating your thesis and key reasons (~300+ words)"]',
    NULL,
    30,
    300,
    'In recent years, flexible work policies have transformed how modern organizations operate. I strongly agree that allowing employees to work from home several days a week improves overall company productivity, primarily because it eliminates stressful commuting, supports deeper concentration, and boosts employee morale and retention.

First of all, working remotely saves employees valuable time and energy that would otherwise be lost in daily traffic. In major metropolitan areas, workers often spend two or more hours commuting each day. By the time they arrive at the office, they are already fatigued. When staff can work from home two or three days a week, they begin their workday refreshed and focused. For example, after my previous company introduced a hybrid schedule, team members consistently finished weekly reports earlier because they were able to start focused tasks right at 8:30 A.M. instead of recovering from a crowded train ride.

Second, a home workspace often provides a quieter environment for complex, independent work. Traditional open-plan offices are useful for brainstorming, yet they are filled with frequent interruptions, phone calls, and impromptu meetings. Tasks such as writing financial analyses, coding software, or designing client proposals require uninterrupted concentration. Under a hybrid model, employees can reserve in-office days for team collaboration and use remote days to complete high-focus deliverables with fewer errors.

Finally, offering remote flexibility increases job satisfaction and reduces costly employee turnover. Workers who feel trusted to manage their schedules tend to demonstrate stronger loyalty and commitment to company goals. Moreover, companies that retain experienced staff spend far less time and money recruiting and training replacements, which directly strengthens long-term organizational performance.

In conclusion, letting employees work from home several days per week is a practical strategy that enhances productivity. By reducing commuting fatigue, protecting deep-focus time, and fostering stronger employee engagement, hybrid schedules benefit both workers and employers alike.',
    'Structure: Intro (hook + clear thesis) -> Body 1 (Reason 1 + concrete example) -> Body 2 (Reason 2 + example) -> Body 3 or Concession -> Conclusion.'
  ),
  (
    3,
    'preference_choice',
    'Part 3 (Preference / Choice) — Large Corporation vs. Small Startup',
    'Read the question below. You have 30 minutes to write an opinion essay of at least 300 words.',
    'Some people prefer to work for a large, well-established company, while others prefer to work for a small, growing business. Which do you prefer? Give specific reasons and examples to support your choice.',
    '[]',
    '["Clearly state which option you prefer in the opening paragraph","Compare the two options briefly while emphasizing your chosen preference","Support each point with concrete reasons or examples (~300+ words)"]',
    NULL,
    30,
    300,
    'Choosing the right workplace environment is one of the most important decisions in a person''s career. While large corporations offer brand recognition and structured benefits, I strongly prefer working for a small, growing business because it provides broader hands-on learning, faster decision-making, and a stronger sense of personal impact.

First, employees at a small company gain diverse skills much more rapidly than those at large firms. In a multinational corporation, roles are often narrowly specialized, meaning a junior employee may spend years performing only one small part of a workflow. In contrast, a growing business requires team members to wear multiple hats. For instance, a marketing coordinator at a twenty-person startup might analyze customer data, manage social media campaigns, and participate directly in client pitches. This broad exposure accelerates professional growth and builds versatility that is valuable throughout one''s career.

Second, small organizations tend to operate with less bureaucracy and greater agility. When an employee at a large corporation proposes an improvement, the idea may require approval from several layers of management and take months to implement. At a smaller business, staff can discuss ideas directly with founders or department heads and test new solutions within days. This responsive culture encourages creativity and motivates workers to take initiative.

Admittedly, large companies often provide greater financial stability and formal training programs. However, the direct visibility and meaningful contribution found in a small business outweigh those advantages for me. Seeing how your daily work directly helps a customer or wins a new contract creates a level of fulfillment that is difficult to replicate in a massive organization.

In summary, although large corporations have clear strengths, I prefer working for a small, growing company. The rapid skill development, agile decision-making, and tangible impact make it the most rewarding environment for building a dynamic career.',
    'Including one short concession paragraph (''Admittedly, large companies offer... However,...'') shows mature critical thinking and boosts your TOEIC score.'
  ),
  (
    3,
    'advantages_disadvantages',
    'Part 3 (Advantages / Disadvantages) — AI Tools in the Workplace',
    'Read the question below. You have 30 minutes to write an opinion essay of at least 300 words.',
    'Many companies are adopting artificial intelligence (AI) and automation tools to handle everyday office tasks. What are the advantages and disadvantages of this trend? Do you think the advantages outweigh the disadvantages?',
    '[]',
    '["Address BOTH advantages and disadvantages","Clearly answer whether the advantages outweigh the disadvantages","Use concrete workplace examples and transition words (~300+ words)"]',
    NULL,
    30,
    300,
    'Artificial intelligence and automation software have rapidly become standard tools in offices around the world. While this technological shift introduces valid concerns regarding job security and over-reliance on machines, I believe that the advantages of adopting AI tools in the workplace clearly outweigh the disadvantages.

On the positive side, AI dramatically increases efficiency by automating repetitive, time-consuming tasks. Activities such as sorting invoices, scheduling meetings, transcribing calls, and summarizing lengthy reports used to consume hours of employee time every week. With automated tools handling routine work, professionals can dedicate more energy to strategic planning, creative problem-solving, and building strong client relationships. For example, customer service teams that use automated assistants to answer basic shipping questions can spend far more time resolving complex cases that genuinely require human empathy and judgment. Furthermore, software tools reduce human calculation mistakes in data entry and financial forecasting, improving overall accuracy.

Nevertheless, there are notable drawbacks that businesses must manage carefully. First, rapid automation can cause anxiety among employees whose roles consist primarily of routine administrative work. Without proper retraining, some workers risk being displaced. Second, over-reliance on AI outputs without human verification can lead to factual errors or data privacy breaches if confidential company records are mishandled.

Despite these risks, both drawbacks can be effectively addressed through responsible management. Companies can invest in upskilling programs so employees learn to supervise and collaborate with AI systems rather than compete against them, while establishing clear security guidelines for reviewing automated outputs.

In conclusion, although AI adoption requires thoughtful training and oversight, its ability to eliminate tedious work, reduce errors, and empower employees to focus on higher-value projects makes it overwhelmingly beneficial for modern organizations.',
    'Make sure you answer BOTH parts of the prompt: discuss advantages AND disadvantages, AND take a clear final stance on which outweighs the other.'
  ),
  (
    3,
    'open_opinion',
    'Part 3 (Open Opinion) — Qualities of an Effective Manager',
    'Read the question below. You have 30 minutes to write an opinion essay of at least 300 words.',
    'What do you think are the most important qualities of an effective manager in a modern workplace? Support your answer with specific reasons and examples.',
    '[]',
    '["Pick 2–3 clear qualities and preview them in your introduction","Dedicate one body paragraph to each quality with a concrete example","Wrap up with a concise conclusion (~300+ words)"]',
    NULL,
    30,
    300,
    'Strong management plays a decisive role in determining whether a team thrives or struggles. In a fast-paced modern workplace, I believe the three most important qualities of an effective manager are clear communication, empathy, and the ability to delegate trustfully.

First and foremost, an effective manager must communicate expectations and priorities clearly. Confusion over deadlines or project goals is one of the primary causes of wasted effort and workplace frustration. A skilled leader translates high-level business objectives into actionable milestones and keeps everyone informed when plans change. For example, a project manager who holds brief Monday check-ins and summarizes key deliverables in writing ensures that every team member understands both their individual responsibilities and how their work supports the broader team.

Second, genuine empathy is essential for building loyalty and psychological safety. Employees perform at their best when they feel respected as individuals rather than treated solely as numbers on a spreadsheet. Empathetic managers listen actively to concerns, recognize hard work publicly, and offer constructive coaching instead of harsh blame when mistakes happen. When staff know their manager supports their well-being and career growth, they are far more willing to go the extra mile during demanding periods.

Finally, great managers know how to delegate effectively instead of micromanaging. Hovering over every minor detail slows down progress and signals a lack of confidence in the team. By assigning meaningful ownership of tasks and stepping in mainly to remove obstacles, a manager empowers employees to develop independent problem-solving skills and take pride in their achievements.

In conclusion, technical knowledge alone does not make someone a great leader. Managers who combine clear communication, empathy, and trustful delegation create motivated, resilient teams capable of delivering outstanding results.',
    'For open ''What...'' questions, choosing 2 or 3 distinct qualities and dedicating one body paragraph to each makes your essay super clear and easy to grade highly.'
  );
