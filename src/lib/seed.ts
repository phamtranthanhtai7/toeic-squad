import crypto from "crypto";
import type { SqlParam } from "./db";

function hashSeedPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export async function seedInitialData(runner: {
  exec: (sql: string, params?: SqlParam[]) => number;
}) {
  // 1. Seed a default local admin user so you can log in right away in local dev
  const adminId = runner.exec(
    `INSERT INTO users (username, email, display_name, password_hash, role, target_score)
     VALUES (?, ?, ?, ?, 'admin', 850)`,
    ["admin", "admin@toeicgroup.local", "Group Admin", hashSeedPassword("admin1234")]
  );

  // 2. Practice Set 1: Part 5 Business Grammar Sprint
  const set1Id = runner.exec(
    `INSERT INTO practice_sets (title, description, section, parts, time_limit_minutes, created_by)
     VALUES (?, ?, 'reading', '5', 8, ?)`,
    [
      "Part 5 — Business Grammar & Connectors Drill",
      "High-frequency TOEIC Part 5 incomplete sentences covering word forms, verb tenses, and prepositions.",
      adminId,
    ]
  );

  const part5Questions = [
    {
      num: 1,
      prompt:
        "Ms. Takahashi will review the quarterly budget report _______ she returns from the Osaka conference.",
      a: "as soon as",
      b: "during",
      c: "despite",
      d: "until to",
      correct: "A",
      explanation:
        "'As soon as' is a subordinating conjunction that introduces a time clause with a subject and verb ('she returns'). 'During' and 'despite' are prepositions and require a noun phrase.",
    },
    {
      num: 2,
      prompt:
        "The newly renovated conference hall can comfortably _______ up to 450 attendees.",
      a: "accommodation",
      b: "accommodating",
      c: "accommodate",
      d: "accommodated",
      correct: "C",
      explanation:
        "After the modal verb 'can' (even with an adverb like 'comfortably' in between), use the base form of the verb: 'accommodate'.",
    },
    {
      num: 3,
      prompt:
        "All reimbursement requests must be submitted with original receipts _______ than five business days after the trip.",
      a: "no late",
      b: "no later",
      c: "not latest",
      d: "never late",
      correct: "B",
      explanation:
        "The fixed TOEIC deadline expression is 'no later than + [time]', meaning by or before that deadline.",
    },
    {
      num: 4,
      prompt:
        "Because of unexpected supply chain delays, the warehouse team had to _______ the launch of the autumn catalog.",
      a: "postpone",
      b: "comply",
      c: "attend",
      d: "reimburse",
      correct: "A",
      explanation:
        "'Postpone' means to delay an event to a later time, which matches 'unexpected supply chain delays'.",
    },
    {
      num: 5,
      prompt:
        "The client expressed complete _______ with the turnaround time and quality of the translation project.",
      a: "satisfy",
      b: "satisfied",
      c: "satisfactory",
      d: "satisfaction",
      correct: "D",
      explanation:
        "After the adjective 'complete' (and as the object of 'expressed'), a noun is required: 'satisfaction'.",
    },
    {
      num: 6,
      prompt:
        "Employees who wish to enroll in the leadership workshop should register online _______ Friday at 5:00 P.M.",
      a: "among",
      b: "by",
      c: "within",
      d: "throughout",
      correct: "B",
      explanation:
        "Use 'by' before a specific point-in-time deadline ('Friday at 5:00 P.M.'). 'Within' is used with a duration (e.g., 'within five days').",
    },
  ];

  for (const q of part5Questions) {
    runner.exec(
      `INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
       VALUES (?, NULL, 5, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [set1Id, q.num, q.prompt, q.a, q.b, q.c, q.d, q.correct, q.explanation]
    );
  }

  // 3. Practice Set 2: Part 7 Reading Passage (Company Memo)
  const set2Id = runner.exec(
    `INSERT INTO practice_sets (title, description, section, parts, time_limit_minutes, created_by)
     VALUES (?, ?, 'reading', '7', 10, ?)`,
    [
      "Part 7 — Internal Memo & Schedule Change",
      "Practice scanning business memos for specific details, inference, and NOT-questions.",
      adminId,
    ]
  );

  const passage2Id = runner.exec(
    `INSERT INTO passages (set_id, part, title, content, audio_url, image_url, transcript, order_index)
     VALUES (?, 7, ?, ?, NULL, NULL, '', 1)`,
    [
      set2Id,
      "MEMORANDUM — Office IT Maintenance",
      `TO: All Northbridge Logistics Staff
FROM: Daniel Park, IT Operations Manager
DATE: October 14
SUBJECT: Scheduled Network Upgrade

Please be advised that the IT department will upgrade our central file servers this Saturday, October 18, from 8:00 A.M. to 2:00 P.M. During this maintenance window, remote VPN access and the internal invoice portal will be temporarily unavailable. Company e-mail, however, will continue to operate normally on both desktop and mobile devices.

Before leaving the office on Friday, October 17, all employees must save open documents to their local drives and log out of the shared ERP system. Any unsaved work remaining in the ERP portal after 11:00 P.M. on Friday will be automatically closed.

Team leads who require urgent client files on Saturday morning should download them in advance or contact the help desk at ext. 4410 by 4:00 P.M. on Thursday so our technicians can arrange temporary cloud access.`,
    ]
  );

  const part7Questions = [
    {
      num: 1,
      prompt: "What is the main purpose of the memorandum?",
      a: "To announce a new mobile e-mail application",
      b: "To notify staff of upcoming server maintenance",
      c: "To recruit technicians for the IT help desk",
      d: "To explain how to submit client invoices",
      correct: "B",
      explanation:
        "The first paragraph states that the IT department will upgrade central file servers on Saturday, October 18.",
    },
    {
      num: 2,
      prompt: "Which service will remain available during the upgrade on Saturday?",
      a: "Remote VPN access",
      b: "The internal invoice portal",
      c: "The shared ERP system",
      d: "Company e-mail",
      correct: "D",
      explanation:
        "The memo explicitly notes: 'Company e-mail, however, will continue to operate normally on both desktop and mobile devices.'",
    },
    {
      num: 3,
      prompt: "By when should team leads contact the help desk if they need temporary cloud access?",
      a: "Thursday at 4:00 P.M.",
      b: "Friday at 11:00 P.M.",
      c: "Saturday at 8:00 A.M.",
      d: "Saturday at 2:00 P.M.",
      correct: "A",
      explanation:
        "The final paragraph states team leads should contact the help desk at ext. 4410 by 4:00 P.M. on Thursday.",
    },
  ];

  for (const q of part7Questions) {
    runner.exec(
      `INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
       VALUES (?, ?, 7, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [set2Id, passage2Id, q.num, q.prompt, q.a, q.b, q.c, q.d, q.correct, q.explanation]
    );
  }

  // 4. Practice Set 3: Part 3 Listening Conversation (with transcript & TTS fallback when no MP3 attached yet)
  const set3Id = runner.exec(
    `INSERT INTO practice_sets (title, description, section, parts, time_limit_minutes, created_by)
     VALUES (?, ?, 'listening', '3', 6, ?)`,
    [
      "Part 3 — Short Workplace Conversation (Sample)",
      "Includes transcript reveal and supports uploading your own MP3 listening tracks to Cloudflare R2 via the Admin panel.",
      adminId,
    ]
  );

  const passage3Id = runner.exec(
    `INSERT INTO passages (set_id, part, title, content, audio_url, image_url, transcript, order_index)
     VALUES (?, 3, ?, ?, NULL, NULL, ?, 1)`,
    [
      set3Id,
      "Conversation: Catering Order for Client Seminar",
      "Listen to the conversation between two colleagues preparing for a seminar. (Tip: Upload an MP3 in the Admin panel to attach real audio, or click 'Play Sample Voice' to hear the transcript.)",
      `Woman: Hi Marcus, did the catering company confirm our lunch order for Wednesday's client seminar?
Man: Yes, they sent the revised invoice this morning. However, they noticed we requested forty vegetarian boxes instead of twenty.
Woman: Oh, that was my typo! We only have thirty-five guests in total, and about twelve requested vegetarian meals. Could you call them to adjust it?
Man: Sure thing. I'll call them right after the 10 o'clock design review and ask them to deliver everything to Conference Room B by 11:45.`,
    ]
  );

  const part3Questions = [
    {
      num: 1,
      prompt: "What problem does the man mention about the catering order?",
      a: "The delivery will arrive late.",
      b: "The invoice has not been sent yet.",
      c: "Too many vegetarian meals were ordered.",
      d: "Conference Room B is already booked.",
      correct: "C",
      explanation:
        "The man says they requested 40 vegetarian boxes instead of 20, and the woman confirms it was a typo.",
    },
    {
      num: 2,
      prompt: "What will the man do after his 10 o'clock meeting?",
      a: "Meet with the thirty-five seminar guests",
      b: "Phone the caterer to update the order",
      c: "Set up chairs in Conference Room B",
      d: "Send out the design review notes",
      correct: "B",
      explanation:
        "He says: 'I'll call them right after the 10 o'clock design review and ask them to deliver everything to Conference Room B by 11:45.'",
    },
  ];

  for (const q of part3Questions) {
    runner.exec(
      `INSERT INTO questions (set_id, passage_id, part, question_number, prompt, option_a, option_b, option_c, option_d, correct_option, explanation)
       VALUES (?, ?, 3, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [set3Id, passage3Id, q.num, q.prompt, q.a, q.b, q.c, q.d, q.correct, q.explanation]
    );
  }

  // 5. Seed Shared TOEIC Business Vocabulary Cards
  const vocabList = [
    {
      word: "reimburse",
      phonetic: "/ˌriː.ɪmˈbɜːrs/",
      pos: "verb",
      meaning: "To pay back money that someone has spent for business or travel.",
      example: "The company will reimburse employees for all approved travel expenses.",
      category: "Finance",
    },
    {
      word: "itinerary",
      phonetic: "/aɪˈtɪn.ə.rer.i/",
      pos: "noun",
      meaning: "A detailed plan or schedule of a journey or business trip.",
      example: "Please review the attached itinerary before your flight to Singapore.",
      category: "Travel",
    },
    {
      word: "mandatory",
      phonetic: "/ˈmæn.də.tɔːr.i/",
      pos: "adjective",
      meaning: "Required by rules or law; compulsory.",
      example: "Attendance at the annual safety orientation is mandatory for all staff.",
      category: "Office Policy",
    },
    {
      word: "preliminary",
      phonetic: "/prɪˈlɪm.ə.ner.i/",
      pos: "adjective",
      meaning: "Happening before a more important action or event; initial.",
      example: "Preliminary sales figures suggest a 12% increase this quarter.",
      category: "Management",
    },
    {
      word: "complimentary",
      phonetic: "/ˌkɑːm.pləˈmen.tər.i/",
      pos: "adjective",
      meaning: "Provided free of charge as a courtesy.",
      example: "Hotel guests receive a complimentary breakfast buffet every morning.",
      category: "Hospitality",
    },
    {
      word: "discrepancy",
      phonetic: "/dɪˈskrep.ən.si/",
      pos: "noun",
      meaning: "An unexpected difference between two figures, reports, or accounts.",
      example: "The auditor discovered a discrepancy between the receipt and the invoice.",
      category: "Finance",
    },
    {
      word: "expedite",
      phonetic: "/ˈek.spə.daɪt/",
      pos: "verb",
      meaning: "To make an action or process happen sooner or more quickly.",
      example: "We paid an extra fee to expedite shipping for the trade show banners.",
      category: "Logistics",
    },
    {
      word: "subsequent",
      phonetic: "/ˈsʌb.sɪ.kwənt/",
      pos: "adjective",
      meaning: "Coming after something in time; following.",
      example: "Details of the merger will be shared in a subsequent announcement.",
      category: "Business",
    },
    {
      word: "prospective",
      phonetic: "/prəˈspek.tɪv/",
      pos: "adjective",
      meaning: "Likely or expected to become something in the future; potential.",
      example: "Our sales directors hosted a dinner for prospective clients from Europe.",
      category: "Marketing",
    },
    {
      word: "renovation",
      phonetic: "/ˌren.əˈveɪ.ʃən/",
      pos: "noun",
      meaning: "The process of repairing and improving a building or space.",
      example: "The main lobby will remain closed during the two-week renovation.",
      category: "Facilities",
    },
  ];

  for (const v of vocabList) {
    runner.exec(
      `INSERT INTO vocab_cards (word, phonetic, part_of_speech, meaning, example, category, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [v.word, v.phonetic, v.pos, v.meaning, v.example, v.category, adminId]
    );
  }

  seedWritingPrompts(runner, adminId);
}

export function seedWritingPrompts(
  runner: { exec: (sql: string, params?: SqlParam[]) => number },
  createdBy: number | null = null
) {
  const writingPrompts = [
    // ==================== PART 1: Picture Sentences (4 sub-types) ====================
    {
      part: 1,
      sub_type: "noun_verb",
      title: "Part 1 (Noun + Verb) — Sales Chart Presentation",
      instructions:
        "Write ONE grammatically correct sentence based on the picture. You must use BOTH given words (you may change their forms and order).",
      prompt_body:
        "Scene: A woman stands in front of a bar-chart screen and points at the data while two colleagues listen at a table.",
      keywords: ["woman", "present"],
      directions: [],
      image_url: "/writing/part1-presentation.svg",
      time_limit_minutes: 2,
      min_words: 5,
      sample_answer:
        "A woman is presenting quarterly sales charts to her colleagues in a meeting room.",
      tips: "Use Present Continuous (is presenting) to describe actions happening right now in a photo.",
    },
    {
      part: 1,
      sub_type: "prep_adverb",
      title: "Part 1 (Preposition / Adverb) — Office Lobby Waiting Area",
      instructions:
        "Write ONE grammatically correct sentence based on the picture using BOTH given words/phrases.",
      prompt_body:
        "Scene: A man sits on a lobby bench holding a folder right beside a tall potted plant.",
      keywords: ["sit", "next to"],
      directions: [],
      image_url: "/writing/part1-lobby.svg",
      time_limit_minutes: 2,
      min_words: 5,
      sample_answer:
        "A man is sitting next to a potted plant while holding a folder in the lobby.",
      tips: "Pay attention to spelling when adding -ing ('sit' -> 'sitting') and keep the preposition phrase 'next to + noun' intact.",
    },
    {
      part: 1,
      sub_type: "adj_noun",
      title: "Part 1 (Adjective / Noun Pair) — Conference Room Setup",
      instructions:
        "Write ONE grammatically correct sentence based on the picture using BOTH given words.",
      prompt_body:
        "Scene: Several unoccupied office chairs are arranged neatly around a long wooden conference table with notebooks on top.",
      keywords: ["empty", "chair"],
      directions: [],
      image_url: "/writing/part1-conference.svg",
      time_limit_minutes: 2,
      min_words: 5,
      sample_answer:
        "Several empty chairs are neatly arranged around the conference room table.",
      tips: "When no people are in the photo, passive voice ('are arranged', 'have been placed') or 'There are...' works very naturally.",
    },
    {
      part: 1,
      sub_type: "conjunction",
      title: "Part 1 (Conjunction Clause) — Coworkers Reviewing Documents",
      instructions:
        "Write ONE complex sentence based on the picture using BOTH given words.",
      prompt_body:
        "Scene: Two colleagues sit across a shared desk looking over paper documents with a laptop and a hot mug of coffee on the table.",
      keywords: ["while", "review"],
      directions: [],
      image_url: "/writing/part1-review.svg",
      time_limit_minutes: 2,
      min_words: 6,
      sample_answer:
        "Two coworkers are sitting at a desk while reviewing printed documents together.",
      tips: "After 'while', you can use either a full clause ('while they are reviewing...') or a participle phrase ('while reviewing...') when the subject is the same.",
    },

    // ==================== PART 2: Respond to a Written Request (5 sub-types) ====================
    {
      part: 2,
      sub_type: "inquiry",
      title: "Part 2 (Information Inquiry) — Annual Marketing Conference",
      instructions:
        "Respond to the e-mail as an employee who wants to attend the conference. In your e-mail, ask TWO questions, give ONE piece of information, and make ONE request.",
      prompt_body: `From: Events Team <events@pacificsummit.org>
To: Prospective Attendees
Subject: Early Registration Open — Pacific Marketing Summit

Dear Colleague,

Registration is now open for the annual Pacific Marketing Summit, taking place on November 14–15 at the Harborview Convention Center. Early-bird discounts are available for groups of three or more attendees from the same company.

Please reply to this e-mail if you need any additional information before completing your registration.

Best regards,
Hannah Lin
Events Coordinator`,
      keywords: [],
      directions: [
        "Ask TWO questions about the conference or discount",
        "Give ONE piece of information about your team",
        "Make ONE request (e.g., brochure, invoice, or registration form)",
      ],
      image_url: null,
      time_limit_minutes: 10,
      min_words: 60,
      sample_answer: `Dear Ms. Lin,

Thank you for letting us know about the upcoming Pacific Marketing Summit. Four members of our marketing department are planning to attend this year, so we would like to take advantage of the group early-bird discount.

Before we register, I have two quick questions. First, what is the exact deadline for receiving the early-bird rate? Second, does the registration fee include lunch and access to the afternoon workshop materials?

Could you also send me a copy of the detailed session schedule so our manager can approve the trip?

Best regards,
Alex Nguyen`,
      tips: "Keep your reply structured in 3 short paragraphs: (1) Greeting + context/information, (2) Questions, (3) Request + polite sign-off.",
    },
    {
      part: 2,
      sub_type: "request_order",
      title: "Part 2 (Request / Order) — Adjusting a Catering Order",
      instructions:
        "Respond to the e-mail as the office coordinator. In your e-mail, give TWO pieces of information, make ONE request, and ask ONE question.",
      prompt_body: `From: Marcus Bell <orders@freshbitecatering.com>
To: Office Coordinator
Subject: Confirmation — Client Lunch Order #4821

Hello,

We are writing to confirm your lunch order for 25 boxed meals scheduled for delivery this Thursday at 12:00 P.M. to your main reception desk.

If you need to update the headcount, dietary preferences, or delivery instructions, please let us know at least 24 hours in advance.

Sincerely,
Marcus Bell
FreshBite Catering`,
      keywords: [],
      directions: [
        "Give TWO pieces of information (e.g., updated guest count and dietary need)",
        "Make ONE request regarding delivery time or location",
        "Ask ONE question about pricing or billing",
      ],
      image_url: null,
      time_limit_minutes: 10,
      min_words: 60,
      sample_answer: `Dear Mr. Bell,

Thank you for confirming Order #4821 for Thursday's client lunch. I am writing to share two updates to our order. First, our final guest count has increased from 25 to 32 people. Second, six of those meals need to be vegetarian and nut-free.

Could you please deliver the food slightly earlier at 11:30 A.M. directly to Conference Room B on the fourth floor instead of the main reception desk?

Also, will the updated invoice be sent electronically after delivery, or do we need to pay the difference in advance?

Best regards,
Minh Tran`,
      tips: "Mirror key details from the incoming email (Order #4821, Thursday) so your response feels grounded and natural.",
    },
    {
      part: 2,
      sub_type: "complaint_solution",
      title: "Part 2 (Complaint / Solution) — Damaged Office Printer Delivery",
      instructions:
        "Respond to the e-mail as the customer. In your e-mail, explain TWO problems with the delivery, give ONE piece of information, and make ONE request.",
      prompt_body: `From: Customer Care <support@officetechsupply.com>
To: Valued Customer
Subject: Delivery Follow-Up — Order #9034

Dear Customer,

Our records show that your new LaserPro 500 office printer (Order #9034) was delivered yesterday afternoon. We hope everything arrived in excellent condition.

If you experienced any issues with your shipment or setup, please reply directly to this message and our support team will assist you right away.

Kind regards,
Rachel Ortiz
Customer Care Specialist`,
      keywords: [],
      directions: [
        "Explain TWO problems with the printer or shipment",
        "Give ONE piece of information (e.g., when you need it or your availability)",
        "Make ONE request (e.g., replacement, refund, or technician visit)",
      ],
      image_url: null,
      time_limit_minutes: 10,
      min_words: 60,
      sample_answer: `Dear Ms. Ortiz,

Thank you for following up on Order #9034. Unfortunately, we encountered two problems when the LaserPro 500 printer arrived yesterday. First, the paper tray on the lower unit was cracked during shipping, so it does not close properly. Second, the extra black toner cartridges we paid for were missing from the box.

Our accounting department needs a working printer before our quarterly audit starts next Monday.

Could you please arrange a free replacement printer and send the missing toner cartridges by this Friday? I have attached photos of the damaged tray for your reference.

Sincerely,
David Park`,
      tips: "Stay polite and professional even when making a complaint—use phrases like 'Unfortunately,' and 'Could you please arrange...'.",
    },
    {
      part: 2,
      sub_type: "invitation_event",
      title: "Part 2 (Invitation / Event) — Leadership Workshop Invitation",
      instructions:
        "Respond to the e-mail as a team lead. In your e-mail, express thanks, ask TWO questions, and make ONE suggestion.",
      prompt_body: `From: Claire Novak <hr@northbridge.com>
To: Department Team Leads
Subject: Invitation — Q4 Leadership & Communication Workshop

Hi everyone,

Human Resources is hosting a half-day Leadership & Communication Workshop on Friday, October 24, from 1:00 P.M. to 5:00 P.M. in the main auditorium. The session will cover cross-team collaboration and effective feedback.

Please reply by Tuesday if you plan to attend or have any ideas for topics we should include.

Warm regards,
Claire Novak
HR Director`,
      keywords: [],
      directions: [
        "Express thanks for the invitation and confirm attendance",
        "Ask TWO questions about the workshop",
        "Make ONE suggestion for a topic or activity",
      ],
      image_url: null,
      time_limit_minutes: 10,
      min_words: 60,
      sample_answer: `Dear Claire,

Thank you very much for organizing the Q4 Leadership & Communication Workshop. I would be happy to attend on Friday, October 24.

Before the session, could you let me know whether we need to complete any reading materials in advance? Also, will remote team leads be able to join the workshop via video conference?

For the agenda, I would like to suggest adding a short role-play activity on giving constructive feedback during performance reviews, as many new managers on my team have asked for practical examples.

Best regards,
Linh Pham`,
      tips: "Use polite suggestion structures such as 'I would like to suggest adding...' or 'It might be helpful to include...'.",
    },
    {
      part: 2,
      sub_type: "feedback_application",
      title: "Part 2 (Application / Feedback) — Job Interview Follow-Up",
      instructions:
        "Respond to the e-mail as the applicant. In your e-mail, give TWO pieces of information, ask ONE question, and express appreciation.",
      prompt_body: `From: Kenji Sato <recruiting@solarismedia.com>
To: Applicant
Subject: Interview Scheduling — Junior Project Coordinator

Dear Applicant,

Thank you for applying for the Junior Project Coordinator position at Solaris Media. Our hiring team was impressed by your background and would like to invite you to a 45-minute interview next week.

Please reply with your availability and let us know if you need any details before the interview.

Best regards,
Kenji Sato
Talent Acquisition`,
      keywords: [],
      directions: [
        "Express appreciation for the interview opportunity",
        "Give TWO pieces of information (your available times + a relevant detail)",
        "Ask ONE question about the interview format or preparation",
      ],
      image_url: null,
      time_limit_minutes: 10,
      min_words: 60,
      sample_answer: `Dear Mr. Sato,

Thank you very much for inviting me to interview for the Junior Project Coordinator position. I am very excited about the opportunity to speak with the Solaris Media team.

I am available for an interview next Tuesday between 9:00 A.M. and 1:00 P.M., or any time on Thursday afternoon. In addition, I have attached an updated copy of my portfolio summarizing two recent product launches I coordinated.

Could you please let me know whether the interview will be conducted in person at your downtown office or online via video call?

Sincerely,
Mai Hoang`,
      tips: "Check off every single direction as you write—missing even one bullet point caps your Part 2 score.",
    },

    // ==================== PART 3: Write an Opinion Essay (4 sub-types) ====================
    {
      part: 3,
      sub_type: "agree_disagree",
      title: "Part 3 (Agree / Disagree) — Remote Work & Team Collaboration",
      instructions:
        "Read the question below. You have 30 minutes to plan, write, and revise your essay. Typically, an effective response will contain a minimum of 300 words.",
      prompt_body:
        "Do you agree or disagree with the following statement?\n\n\"Allowing employees to work from home several days a week improves overall company productivity.\"\n\nUse specific reasons and examples to support your opinion.",
      keywords: [],
      directions: [
        "State a clear opinion (Agree or Disagree) in your introduction",
        "Develop 2–3 distinct body paragraphs with specific workplace examples",
        "Conclude by restating your thesis and key reasons (~300+ words)",
      ],
      image_url: null,
      time_limit_minutes: 30,
      min_words: 300,
      sample_answer: `In recent years, flexible work policies have transformed how modern organizations operate. I strongly agree that allowing employees to work from home several days a week improves overall company productivity, primarily because it eliminates stressful commuting, supports deeper concentration, and boosts employee morale and retention.

First of all, working remotely saves employees valuable time and energy that would otherwise be lost in daily traffic. In major metropolitan areas, workers often spend two or more hours commuting each day. By the time they arrive at the office, they are already fatigued. When staff can work from home two or three days a week, they begin their workday refreshed and focused. For example, after my previous company introduced a hybrid schedule, team members consistently finished weekly reports earlier because they were able to start focused tasks right at 8:30 A.M. instead of recovering from a crowded train ride.

Second, a home workspace often provides a quieter environment for complex, independent work. Traditional open-plan offices are useful for brainstorming, yet they are filled with frequent interruptions, phone calls, and impromptu meetings. Tasks such as writing financial analyses, coding software, or designing client proposals require uninterrupted concentration. Under a hybrid model, employees can reserve in-office days for team collaboration and use remote days to complete high-focus deliverables with fewer errors.

Finally, offering remote flexibility increases job satisfaction and reduces costly employee turnover. Workers who feel trusted to manage their schedules tend to demonstrate stronger loyalty and commitment to company goals. Moreover, companies that retain experienced staff spend far less time and money recruiting and training replacements, which directly strengthens long-term organizational performance.

In conclusion, letting employees work from home several days per week is a practical strategy that enhances productivity. By reducing commuting fatigue, protecting deep-focus time, and fostering stronger employee engagement, hybrid schedules benefit both workers and employers alike.`,
      tips: "Structure: Intro (hook + clear thesis) -> Body 1 (Reason 1 + concrete example) -> Body 2 (Reason 2 + example) -> Body 3 or Concession -> Conclusion.",
    },
    {
      part: 3,
      sub_type: "preference_choice",
      title: "Part 3 (Preference / Choice) — Large Corporation vs. Small Startup",
      instructions:
        "Read the question below. You have 30 minutes to write an opinion essay of at least 300 words.",
      prompt_body:
        "Some people prefer to work for a large, well-established company, while others prefer to work for a small, growing business. Which do you prefer? Give specific reasons and examples to support your choice.",
      keywords: [],
      directions: [
        "Clearly state which option you prefer in the opening paragraph",
        "Compare the two options briefly while emphasizing your chosen preference",
        "Support each point with concrete reasons or examples (~300+ words)",
      ],
      image_url: null,
      time_limit_minutes: 30,
      min_words: 300,
      sample_answer: `Choosing the right workplace environment is one of the most important decisions in a person's career. While large corporations offer brand recognition and structured benefits, I strongly prefer working for a small, growing business because it provides broader hands-on learning, faster decision-making, and a stronger sense of personal impact.

First, employees at a small company gain diverse skills much more rapidly than those at large firms. In a multinational corporation, roles are often narrowly specialized, meaning a junior employee may spend years performing only one small part of a workflow. In contrast, a growing business requires team members to wear multiple hats. For instance, a marketing coordinator at a twenty-person startup might analyze customer data, manage social media campaigns, and participate directly in client pitches. This broad exposure accelerates professional growth and builds versatility that is valuable throughout one's career.

Second, small organizations tend to operate with less bureaucracy and greater agility. When an employee at a large corporation proposes an improvement, the idea may require approval from several layers of management and take months to implement. At a smaller business, staff can discuss ideas directly with founders or department heads and test new solutions within days. This responsive culture encourages creativity and motivates workers to take initiative.

Admittedly, large companies often provide greater financial stability and formal training programs. However, the direct visibility and meaningful contribution found in a small business outweigh those advantages for me. Seeing how your daily work directly helps a customer or wins a new contract creates a level of fulfillment that is difficult to replicate in a massive organization.

In summary, although large corporations have clear strengths, I prefer working for a small, growing company. The rapid skill development, agile decision-making, and tangible impact make it the most rewarding environment for building a dynamic career.`,
      tips: "Including one short concession paragraph ('Admittedly, large companies offer... However,...') shows mature critical thinking and boosts your TOEIC score.",
    },
    {
      part: 3,
      sub_type: "advantages_disadvantages",
      title: "Part 3 (Advantages / Disadvantages) — AI Tools in the Workplace",
      instructions:
        "Read the question below. You have 30 minutes to write an opinion essay of at least 300 words.",
      prompt_body:
        "Many companies are adopting artificial intelligence (AI) and automation tools to handle everyday office tasks. What are the advantages and disadvantages of this trend? Do you think the advantages outweigh the disadvantages?",
      keywords: [],
      directions: [
        "Address BOTH advantages and disadvantages",
        "Clearly answer whether the advantages outweigh the disadvantages",
        "Use concrete workplace examples and transition words (~300+ words)",
      ],
      image_url: null,
      time_limit_minutes: 30,
      min_words: 300,
      sample_answer: `Artificial intelligence and automation software have rapidly become standard tools in offices around the world. While this technological shift introduces valid concerns regarding job security and over-reliance on machines, I believe that the advantages of adopting AI tools in the workplace clearly outweigh the disadvantages.

On the positive side, AI dramatically increases efficiency by automating repetitive, time-consuming tasks. Activities such as sorting invoices, scheduling meetings, transcribing calls, and summarizing lengthy reports used to consume hours of employee time every week. With automated tools handling routine work, professionals can dedicate more energy to strategic planning, creative problem-solving, and building strong client relationships. For example, customer service teams that use automated assistants to answer basic shipping questions can spend far more time resolving complex cases that genuinely require human empathy and judgment. Furthermore, software tools reduce human calculation mistakes in data entry and financial forecasting, improving overall accuracy.

Nevertheless, there are notable drawbacks that businesses must manage carefully. First, rapid automation can cause anxiety among employees whose roles consist primarily of routine administrative work. Without proper retraining, some workers risk being displaced. Second, over-reliance on AI outputs without human verification can lead to factual errors or data privacy breaches if confidential company records are mishandled.

Despite these risks, both drawbacks can be effectively addressed through responsible management. Companies can invest in upskilling programs so employees learn to supervise and collaborate with AI systems rather than compete against them, while establishing clear security guidelines for reviewing automated outputs.

In conclusion, although AI adoption requires thoughtful training and oversight, its ability to eliminate tedious work, reduce errors, and empower employees to focus on higher-value projects makes it overwhelmingly beneficial for modern organizations.`,
      tips: "Make sure you answer BOTH parts of the prompt: discuss advantages AND disadvantages, AND take a clear final stance on which outweighs the other.",
    },
    {
      part: 3,
      sub_type: "open_opinion",
      title: "Part 3 (Open Opinion) — Qualities of an Effective Manager",
      instructions:
        "Read the question below. You have 30 minutes to write an opinion essay of at least 300 words.",
      prompt_body:
        "What do you think are the most important qualities of an effective manager in a modern workplace? Support your answer with specific reasons and examples.",
      keywords: [],
      directions: [
        "Pick 2–3 clear qualities and preview them in your introduction",
        "Dedicate one body paragraph to each quality with a concrete example",
        "Wrap up with a concise conclusion (~300+ words)",
      ],
      image_url: null,
      time_limit_minutes: 30,
      min_words: 300,
      sample_answer: `Strong management plays a decisive role in determining whether a team thrives or struggles. In a fast-paced modern workplace, I believe the three most important qualities of an effective manager are clear communication, empathy, and the ability to delegate trustfully.

First and foremost, an effective manager must communicate expectations and priorities clearly. Confusion over deadlines or project goals is one of the primary causes of wasted effort and workplace frustration. A skilled leader translates high-level business objectives into actionable milestones and keeps everyone informed when plans change. For example, a project manager who holds brief Monday check-ins and summarizes key deliverables in writing ensures that every team member understands both their individual responsibilities and how their work supports the broader team.

Second, genuine empathy is essential for building loyalty and psychological safety. Employees perform at their best when they feel respected as individuals rather than treated solely as numbers on a spreadsheet. Empathetic managers listen actively to concerns, recognize hard work publicly, and offer constructive coaching instead of harsh blame when mistakes happen. When staff know their manager supports their well-being and career growth, they are far more willing to go the extra mile during demanding periods.

Finally, great managers know how to delegate effectively instead of micromanaging. Hovering over every minor detail slows down progress and signals a lack of confidence in the team. By assigning meaningful ownership of tasks and stepping in mainly to remove obstacles, a manager empowers employees to develop independent problem-solving skills and take pride in their achievements.

In conclusion, technical knowledge alone does not make someone a great leader. Managers who combine clear communication, empathy, and trustful delegation create motivated, resilient teams capable of delivering outstanding results.`,
      tips: "For open 'What...' questions, choosing 2 or 3 distinct qualities and dedicating one body paragraph to each makes your essay super clear and easy to grade highly.",
    },
  ];

  for (const p of writingPrompts) {
    runner.exec(
      `INSERT INTO writing_prompts (part, sub_type, title, instructions, prompt_body, keywords_json, directions_json, image_url, time_limit_minutes, min_words, sample_answer, tips, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        p.part,
        p.sub_type,
        p.title,
        p.instructions,
        p.prompt_body,
        JSON.stringify(p.keywords),
        JSON.stringify(p.directions),
        p.image_url,
        p.time_limit_minutes,
        p.min_words,
        p.sample_answer,
        p.tips,
        createdBy,
      ]
    );
  }
}
