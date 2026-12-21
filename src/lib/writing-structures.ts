import type { WritingPart } from "./types";

export interface StructureBlock {
  step: string;
  formula: string;
  note?: string;
}

export interface SubTypeStructureGuide {
  part: WritingPart;
  subType: string;
  label: string;
  goal: string;
  structures: StructureBlock[];
  usefulPhrases: string[];
  example: string;
  watchOut: string;
}

export interface PartReferenceOverview {
  part: WritingPart;
  headline: string;
  universalSkeleton: StructureBlock[];
  extraBankTitle?: string;
  extraBank?: Array<{ category: string; items: string[] }>;
}

export const PART_REFERENCE_OVERVIEWS: Record<
  WritingPart,
  PartReferenceOverview
> = {
  1: {
    part: 1,
    headline:
      "Write 1 complete, grammatical sentence using both keywords (you may change verb tense, plural form, and word order).",
    universalSkeleton: [
      {
        step: "Active Action (People)",
        formula: "[Subject] + is/are + [V-ing] + [Object] + [Preposition + Place].",
        note: "Best for describing people doing something right now in the photo.",
      },
      {
        step: "Passive State (Objects / Places)",
        formula: "[Object(s)] + is/are + [V-ed / past participle] + [Preposition + Place].",
        note: "Best when no people are shown (e.g., chairs arranged, boxes stacked).",
      },
      {
        step: "Existence ('There is / are')",
        formula: "There + is/are + [Adjective + Noun] + [Preposition + Place].",
        note: "Great fallback when describing items positioned in a room or street.",
      },
    ],
    extraBankTitle: "High-Frequency Part 1 Grammar Checks",
    extraBank: [
      {
        category: "Articles & Agreement",
        items: [
          "Use a / an / the before singular countable nouns (a woman, the table)",
          "Singular subject → is / has; Plural subject → are / have",
        ],
      },
      {
        category: "Safe Tenses for Photos",
        items: [
          "Present Continuous: is holding, are reviewing, is sitting",
          "Present Passive: are arranged, is displayed, has been placed",
        ],
      },
    ],
  },
  2: {
    part: 2,
    headline:
      "Write a concise, polite workplace email (60–150 words) in 4 clear parts that covers EVERY direction in the prompt.",
    universalSkeleton: [
      {
        step: "1. Greeting",
        formula: "Dear Mr./Ms. [Last Name],  /  Dear [Team/First Name],",
        note: "Match the formality of the incoming email.",
      },
      {
        step: "2. Opening + Context",
        formula: "Thank you for your e-mail regarding [topic]. I am writing to [purpose].",
        note: "Acknowledge the sender and reference the subject/order number.",
      },
      {
        step: "3. Body (Directions)",
        formula: "1–2 short paragraphs covering EVERY required direction clearly.",
        note: "Use clear markers: 'First, ... Second, ... Also, ...'.",
      },
      {
        step: "4. Closing + Sign-off",
        formula: "I look forward to hearing from you soon. / Best regards, [Your Name]",
        note: "Always include a polite closing line and your name.",
      },
    ],
    extraBankTitle: "6 Direction Phrase Templates (Mix & Match)",
    extraBank: [
      {
        category: "1. Ask Questions",
        items: [
          "Could you please let me know whether [clause]?",
          "First, what is the exact [deadline / cost / schedule] for [topic]?",
          "Second, does the [fee / package] include [item]?",
        ],
      },
      {
        category: "2. Give Information",
        items: [
          "I would like to let you know that [detail].",
          "For your reference, [fact 1]. In addition, [fact 2].",
          "Our team currently consists of [number] people who plan to [action].",
        ],
      },
      {
        category: "3. Make a Request",
        items: [
          "Could you please send me [document / updated invoice] by [day]?",
          "Would it be possible to [reschedule / replace / deliver] [item]?",
          "I would appreciate it if you could [action].",
        ],
      },
      {
        category: "4. Make a Suggestion",
        items: [
          "I would like to suggest [V-ing / adding X] so that [benefit].",
          "It might be helpful to [action] during the [event/meeting].",
          "Why don't we consider [option] as an alternative?",
        ],
      },
      {
        category: "5. Explain a Problem",
        items: [
          "Unfortunately, we encountered a problem with [order/item].",
          "First, [issue 1]. Second, [issue 2].",
          "Because of this issue, our team is unable to [task].",
        ],
      },
      {
        category: "6. Thanks / Confirmation",
        items: [
          "Thank you very much for [inviting me / your quick update].",
          "I am pleased to confirm that I will attend [event] on [date].",
          "I really appreciate your time and assistance with this matter.",
        ],
      },
    ],
  },
  3: {
    part: 3,
    headline:
      "Write a 4–5 paragraph opinion essay (~300+ words) with a clear thesis, specific workplace/life examples, and strong transitions.",
    universalSkeleton: [
      {
        step: "1. Introduction (~50 words)",
        formula: "[Hook / Background] + [Clear Thesis Statement + 2–3 Main Reasons]",
        note: "Directly answer the prompt in the last sentence of paragraph 1.",
      },
      {
        step: "2. Body Paragraph 1 (~90 words)",
        formula: "[Topic Sentence (Reason 1)] → [Explanation] → [Specific Example] → [Mini-link]",
        note: "Use the P-E-E method: Point → Explain → Example.",
      },
      {
        step: "3. Body Paragraph 2 (~90 words)",
        formula: "[Topic Sentence (Reason 2)] → [Explanation] → [Specific Example] → [Mini-link]",
        note: "Introduce a distinct second reason, not a repetition of Reason 1.",
      },
      {
        step: "4. Body 3 or Concession (~60 words)",
        formula: "[Reason 3] OR [Admittedly, opposing view... However, rebuttal...]",
        note: "A short concession + rebuttal boosts critical-thinking scores.",
      },
      {
        step: "5. Conclusion (~40 words)",
        formula: "[In conclusion, restate thesis in new words] + [Summarize key points]",
        note: "Never introduce brand-new arguments in the conclusion.",
      },
    ],
    extraBankTitle: "High-Scoring Essay Transition Bank",
    extraBank: [
      {
        category: "Sequencing & Adding",
        items: [
          "First and foremost,",
          "Second / Furthermore / Moreover,",
          "In addition to this,",
          "Finally,",
        ],
      },
      {
        category: "Giving Specific Examples",
        items: [
          "For example, ...",
          "For instance, in my previous workplace, ...",
          "To illustrate this point, consider ...",
        ],
      },
      {
        category: "Contrast & Concession",
        items: [
          "Admittedly, some people argue that ...",
          "However, / Nevertheless, / On the other hand,",
          "While it is true that [X], [Y] is far more important.",
        ],
      },
      {
        category: "Cause, Result & Conclusion",
        items: [
          "Therefore, / As a result, / Consequently,",
          "In conclusion, / To sum up, / Overall,",
        ],
      },
    ],
  },
};

export const WRITING_SUBTYPE_GUIDES: SubTypeStructureGuide[] = [
  // ==================== PART 1 ====================
  {
    part: 1,
    subType: "noun_verb",
    label: "Noun + Verb",
    goal: "Describe the main visible action using a clear subject, verb tense, and context.",
    structures: [
      {
        step: "Pattern A (Ongoing Action)",
        formula: "A/The [noun] + is/are + [verb-ing] + [object] + [place].",
      },
      {
        step: "Pattern B (Two Actions)",
        formula: "A/The [noun] + is/are + [verb-ing] + [object] + to/for + [person].",
      },
    ],
    usefulPhrases: [
      "A woman is presenting [charts/data] to her colleagues.",
      "A man is carrying [a box / a briefcase] into the building.",
      "Two employees are discussing [a project] at a desk.",
    ],
    example:
      "Keywords: woman / present → A woman is presenting quarterly sales charts to her colleagues in a meeting room.",
    watchOut:
      "Don't forget 'is/are' before a '-ing' verb ('A woman presenting...' is a fragment, not a full sentence!).",
  },
  {
    part: 1,
    subType: "prep_adverb",
    label: "Preposition / Adverb",
    goal: "Show exact location (preposition) or how an action is done (adverb).",
    structures: [
      {
        step: "Pattern A (Verb + Preposition)",
        formula: "[Subject] + is/are + [verb-ing] + [preposition] + [noun phrase].",
      },
      {
        step: "Pattern B (Verb + Adverb)",
        formula: "[Subject] + is/are + [adverb] + [verb-ing] + [object]  (or [adverb] at end).",
      },
      {
        step: "Pattern C (Object Location)",
        formula: "[Object] + is/are + located / placed + [preposition] + [landmark].",
      },
    ],
    usefulPhrases: [
      "... is sitting next to / beside / across from [noun].",
      "... is walking across / along / through [place].",
      "... are neatly arranged / carefully examining [object].",
    ],
    example:
      "Keywords: sit / next to → A man is sitting next to a potted plant while holding a folder in the lobby.",
    watchOut:
      "Keep multi-word prepositions intact ('next to', 'in front of') and double-check -ing spelling ('sit' → 'sitting').",
  },
  {
    part: 1,
    subType: "adj_noun",
    label: "Adjective / Noun Pair",
    goal: "Describe people, scenes, or unoccupied spaces accurately with modifiers.",
    structures: [
      {
        step: "Pattern A (Passive Scene)",
        formula: "[Several/Many/The] + [adj] + [noun(s)] + is/are + [V-ed] + [place].",
      },
      {
        step: "Pattern B (There is / are)",
        formula: "There + is/are + [adj] + [noun(s)] + [preposition + place].",
      },
      {
        step: "Pattern C (Person + Adj Noun)",
        formula: "[Person] + is/are + wearing/holding/looking at + a/the + [adj] + [noun].",
      },
    ],
    usefulPhrases: [
      "Several empty chairs are neatly arranged around the table.",
      "There is a large display near the store entrance.",
      "A customer is standing at the crowded counter.",
    ],
    example:
      "Keywords: empty / chair → Several empty chairs are neatly arranged around the conference room table.",
    watchOut:
      "Make sure singular vs. plural matches both the verb and article ('an empty chair is...' vs. 'empty chairs are...').",
  },
  {
    part: 1,
    subType: "conjunction",
    label: "Conjunction Clause",
    goal: "Join two related ideas cleanly into ONE complex or compound sentence.",
    structures: [
      {
        step: "Pattern A (Subordinator in Middle)",
        formula: "[Main Clause] + while / because / before / after / although + [Clause 2].",
        note: "Usually no comma needed when the conjunction is in the middle.",
      },
      {
        step: "Pattern B (Subordinator at Start)",
        formula: "While / Before / Because / Although + [Clause 1], + [Main Clause].",
        note: "Always put a comma after the introductory clause.",
      },
      {
        step: "Pattern C (Reduced 'while' Clause)",
        formula: "[Subject] + is/are + [V-ing] + while + [V-ing] + [object].",
        note: "Valid only when both actions have the same subject.",
      },
    ],
    usefulPhrases: [
      "... are sitting at a desk while reviewing printed documents.",
      "Although the street is busy, pedestrians are crossing safely.",
      "She is holding an umbrella because it is raining outside.",
    ],
    example:
      "Keywords: while / review → Two coworkers are sitting at a desk while reviewing printed documents together.",
    watchOut:
      "Never write only the dependent clause ('While reviewing documents at a desk.' is incomplete — always include a main clause!).",
  },

  // ==================== PART 2 ====================
  {
    part: 2,
    subType: "inquiry",
    label: "Information Inquiry",
    goal: "Politely ask specific questions while giving brief context and making a clear follow-up request.",
    structures: [
      {
        step: "Paragraph 1 — Greeting + Info",
        formula: "Dear [Name], Thank you for the update about [event/product]. [Give required information about your team/situation].",
      },
      {
        step: "Paragraph 2 — Questions",
        formula: "Before we [proceed/register], I have two questions. First, [Question 1]? Second, [Question 2]?",
      },
      {
        step: "Paragraph 3 — Request + Closing",
        formula: "Could you also send me [brochure/schedule/details]? Thank you in advance. Best regards, [Name]",
      },
    ],
    usefulPhrases: [
      "Before we finalize our registration, I have two quick questions.",
      "First, what is the exact deadline for [discount/submission]?",
      "Could you also send me a copy of the detailed [schedule/price list]?",
    ],
    example:
      "Dear Ms. Lin, Thank you for letting us know about the summit. Four members of our team plan to attend. First, what is the early-bird deadline? Second, is lunch included? Could you also send the session schedule? Best regards, Alex",
    watchOut:
      "Use indirect question word order after 'Could you tell me...' ('Could you tell me what the deadline is?' — NOT 'what is the deadline?').",
  },
  {
    part: 2,
    subType: "request_order",
    label: "Request / Order",
    goal: "Clearly state order/booking updates, specify exact changes, and confirm logistics or billing.",
    structures: [
      {
        step: "Paragraph 1 — Confirm + Details",
        formula: "Dear [Name], Thank you for confirming [Order # / booking]. I am writing to share [two updates / details]: First, ... Second, ...",
      },
      {
        step: "Paragraph 2 — Specific Request",
        formula: "Could you please [deliver/change/reserve] [item] at [time/location] instead of [old detail]?",
      },
      {
        step: "Paragraph 3 — Question + Closing",
        formula: "Also, will [billing/fee/confirmation question]? Thank you for your help. Best regards, [Name]",
      },
    ],
    usefulPhrases: [
      "Thank you for confirming Order #[number] for [day].",
      "I am writing to request two changes to our reservation.",
      "Could you please deliver the order to [location] by [time]?",
      "Will the updated invoice be sent electronically after delivery?",
    ],
    example:
      "Dear Mr. Bell, Thank you for confirming Order #4821. Our guest count increased from 25 to 32, and six meals must be vegetarian. Could you deliver at 11:30 A.M. to Room B? Also, will the revised invoice be emailed? Best regards, Minh",
    watchOut:
      "Reference specific details from the prompt email (order number, date, product name) so your reply directly connects to the scenario.",
  },
  {
    part: 2,
    subType: "complaint_solution",
    label: "Complaint / Solution",
    goal: "Report problems clearly and professionally, explain impact/context, and request a specific remedy.",
    structures: [
      {
        step: "Paragraph 1 — Polite Opening + Problems",
        formula: "Dear [Name], Thank you for following up on [Order #]. Unfortunately, we encountered two problems. First, [Problem 1]. Second, [Problem 2].",
      },
      {
        step: "Paragraph 2 — Context / Urgency",
        formula: "[Give required info: e.g., Our department needs this item before Monday's audit / I am available to speak after 2 P.M.].",
      },
      {
        step: "Paragraph 3 — Solution Request + Closing",
        formula: "Could you please arrange [a replacement / refund / technician visit] by [date]? I appreciate your prompt assistance. Sincerely, [Name]",
      },
    ],
    usefulPhrases: [
      "Unfortunately, we noticed two issues when [item] arrived yesterday.",
      "First, [part] was damaged during shipping. Second, [item] was missing.",
      "Could you please arrange a free replacement by [day]?",
      "I have attached photos of the damage for your reference.",
    ],
    example:
      "Dear Ms. Ortiz, Unfortunately, our printer arrived with a cracked paper tray and missing toner cartridges. We need it before Monday's audit. Could you arrange a replacement by Friday? Sincerely, David",
    watchOut:
      "Avoid angry or rude wording—TOEIC rewards calm, polite, professional business English even in complaints.",
  },
  {
    part: 2,
    subType: "invitation_event",
    label: "Invitation / Event",
    goal: "Thank the host, confirm attendance (or politely decline), ask relevant event questions, and contribute a helpful suggestion.",
    structures: [
      {
        step: "Paragraph 1 — Thanks + RSVP",
        formula: "Dear [Name], Thank you very much for organizing/inviting me to [Event]. I would be delighted to attend on [Date].",
      },
      {
        step: "Paragraph 2 — Questions",
        formula: "Before the event, could you let me know [Question 1]? Also, [Question 2]?",
      },
      {
        step: "Paragraph 3 — Suggestion + Closing",
        formula: "For the agenda, I would like to suggest [V-ing / adding topic], as [brief reason]. Best regards, [Name]",
      },
    ],
    usefulPhrases: [
      "Thank you very much for the invitation to [event].",
      "I would be happy to attend on [date].",
      "Do we need to prepare any materials in advance?",
      "I would like to suggest adding a short [activity/topic] because [reason].",
    ],
    example:
      "Dear Claire, Thank you for organizing the Q4 workshop—I would be happy to attend. Do we need any pre-reading, and can remote leads join online? I suggest adding a role-play on performance feedback. Best regards, Linh",
    watchOut:
      "After 'suggest', use a gerund ('suggest adding...') or a that-clause ('suggest that we add...'), NEVER 'suggest to add'.",
  },
  {
    part: 2,
    subType: "feedback_application",
    label: "Application / Feedback",
    goal: "Express appreciation, share structured personal/professional details, and ask a thoughtful follow-up question.",
    structures: [
      {
        step: "Paragraph 1 — Appreciation",
        formula: "Dear [Name], Thank you very much for [inviting me to interview / asking for my feedback] regarding [role/topic].",
      },
      {
        step: "Paragraph 2 — Two Pieces of Info",
        formula: "[Info 1: e.g., I am available on Tuesday morning or Thursday afternoon]. In addition, [Info 2: e.g., I have attached my updated portfolio].",
      },
      {
        step: "Paragraph 3 — Question + Closing",
        formula: "Could you please let me know [format/preparation/next-step question]? I look forward to speaking with you. Sincerely, [Name]",
      },
    ],
    usefulPhrases: [
      "Thank you very much for the opportunity to interview for [position].",
      "I am available on [Day 1] between [time], or any time on [Day 2].",
      "In addition, I have attached an updated copy of my [resume/portfolio].",
      "Could you please let me know whether the interview will be in person or online?",
    ],
    example:
      "Dear Mr. Sato, Thank you for inviting me to interview. I am available Tuesday morning or Thursday afternoon, and I have attached my updated portfolio. Will the interview be in person or via video call? Sincerely, Mai",
    watchOut:
      "Count your directions before submitting—if the prompt says 'Give TWO pieces of information', make both facts unmistakably distinct.",
  },

  // ==================== PART 3 ====================
  {
    part: 3,
    subType: "agree_disagree",
    label: "Agree / Disagree",
    goal: "Take one clear stance (Agree OR Disagree) and defend it with 2–3 concrete reasons and examples.",
    structures: [
      {
        step: "Intro (~50w)",
        formula: "[Background trend]. I strongly agree / disagree that [paraphrase statement], primarily because [Reason 1], [Reason 2], and [Reason 3].",
      },
      {
        step: "Body 1 (~90w)",
        formula: "First of all, [Reason 1]. [Explain why/how]. For example, [concrete workplace/personal example]. [Result].",
      },
      {
        step: "Body 2 (~90w)",
        formula: "Second, [Reason 2]. [Explain contrast or impact]. For instance, [specific example]. As a result, [outcome].",
      },
      {
        step: "Body 3 / Concession (~60w)",
        formula: "Finally, [Reason 3]  OR  Admittedly, some argue [counterpoint]. However, [why your stance still wins].",
      },
      {
        step: "Conclusion (~40w)",
        formula: "In conclusion, [restate agreement/disagreement]. By [Reason 1] and [Reason 2], [final takeaway].",
      },
    ],
    usefulPhrases: [
      "I strongly agree / disagree with the statement that ...",
      "First of all, [action] eliminates / improves ...",
      "For example, after my previous company introduced ..., team members ...",
      "In conclusion, [topic] is a practical strategy that clearly benefits ...",
    ],
    example:
      "Thesis: I strongly agree that allowing employees to work from home several days a week improves overall company productivity, primarily because it eliminates stressful commuting, supports deeper concentration, and boosts retention.",
    watchOut:
      "Don't sit on the fence ('I partly agree and partly disagree' often feels weak). Choose one clear side and optionally add a brief concession.",
  },
  {
    part: 3,
    subType: "preference_choice",
    label: "Preference / Choice",
    goal: "Compare Option A vs. Option B while making a convincing case for why your chosen option is better.",
    structures: [
      {
        step: "Intro (~50w)",
        formula: "[Context of choice]. While [Other Option] offers [brief merit], I strongly prefer [My Choice] because of [Reason 1] and [Reason 2].",
      },
      {
        step: "Body 1 (~90w)",
        formula: "First, [My Choice] provides [Advantage 1]. In [Other Option], [limitation]. In contrast, [My Choice] allows [benefit + example].",
      },
      {
        step: "Body 2 (~90w)",
        formula: "Second, [My Choice] leads to [Advantage 2]. When [scenario in Other Option], [problem]. At/With [My Choice], [better outcome + example].",
      },
      {
        step: "Concession (~60w)",
        formula: "Admittedly, [Other Option] has strengths such as [X]. However, [why My Choice outweighs X for you].",
      },
      {
        step: "Conclusion (~40w)",
        formula: "In summary, although [Other Option] has clear advantages, I prefer [My Choice] due to [Reason 1] and [Reason 2].",
      },
    ],
    usefulPhrases: [
      "While [Option A] offers [benefit], I strongly prefer [Option B] because ...",
      "In contrast to [Option A], [Option B] enables employees to ...",
      "Admittedly, [Option A] often provides greater [stability/resources]. However, ...",
    ],
    example:
      "Thesis: While large corporations offer brand recognition and structured benefits, I strongly prefer working for a small, growing business because it provides broader hands-on learning, faster decision-making, and greater personal impact.",
    watchOut:
      "Actively compare BOTH options in your body paragraphs using contrast words ('In contrast,', 'Whereas', 'Unlike') instead of ignoring the other option.",
  },
  {
    part: 3,
    subType: "advantages_disadvantages",
    label: "Advantages / Disadvantages",
    goal: "Analyze BOTH benefits and drawbacks, then clearly state whether the advantages outweigh the disadvantages.",
    structures: [
      {
        step: "Intro (~50w)",
        formula: "[Topic has become widespread]. While this trend brings valid concerns about [Drawback], I believe the advantages clearly outweigh the disadvantages.",
      },
      {
        step: "Body 1 — Advantages (~100w)",
        formula: "On the positive side, [Advantage 1 + concrete example]. Furthermore, [Advantage 2 + impact].",
      },
      {
        step: "Body 2 — Disadvantages (~80w)",
        formula: "Nevertheless, there are notable drawbacks. First, [Disadvantage 1]. Second, [Disadvantage 2].",
      },
      {
        step: "Body 3 — Why One Side Wins (~60w)",
        formula: "Despite these risks, both drawbacks can be managed through [solution/mitigation], leaving the core benefits intact.",
      },
      {
        step: "Conclusion (~40w)",
        formula: "In conclusion, although [topic] requires [careful management], its benefits in [X] and [Y] far outweigh its drawbacks.",
      },
    ],
    usefulPhrases: [
      "While [trend] introduces valid concerns regarding [X], I believe its advantages clearly outweigh the disadvantages.",
      "On the positive side, [topic] dramatically increases efficiency by ...",
      "Nevertheless, there are notable drawbacks that organizations must manage carefully.",
      "Despite these risks, these challenges can be effectively addressed through ...",
    ],
    example:
      "Thesis: While AI adoption introduces valid concerns regarding job security and over-reliance on machines, I believe that the advantages of adopting AI tools in the workplace clearly outweigh the disadvantages.",
    watchOut:
      "Always check if the prompt asks a second question ('Do the advantages outweigh the disadvantages?'). Missing that stance costs points!",
  },
  {
    part: 3,
    subType: "open_opinion",
    label: "Open Opinion (What / Why)",
    goal: "Answer an open-ended question by selecting 2–3 distinct points and devoting one developed body paragraph to each.",
    structures: [
      {
        step: "Intro (~50w)",
        formula: "[Why topic matters]. In my view, the three most important [qualities/ways/factors] are [Point 1], [Point 2], and [Point 3].",
      },
      {
        step: "Body 1 — Point 1 (~85w)",
        formula: "First and foremost, [Point 1] is essential because [explanation]. For example, [concrete workplace scenario].",
      },
      {
        step: "Body 2 — Point 2 (~85w)",
        formula: "Second, [Point 2] plays a vital role in [outcome]. When [situation], [positive impact].",
      },
      {
        step: "Body 3 — Point 3 (~75w)",
        formula: "Finally, [Point 3] empowers/helps [group] to [result]. By [concrete habit], [benefit].",
      },
      {
        step: "Conclusion (~40w)",
        formula: "In conclusion, [Point 1], [Point 2], and [Point 3] work together to [restate main goal].",
      },
    ],
    usefulPhrases: [
      "I believe the three most important [qualities / ways] are [A], [B], and [C].",
      "First and foremost, [Point 1] is essential for ...",
      "Second, genuine [Point 2] plays a decisive role in ...",
      "Finally, [Point 3] empowers team members to ...",
    ],
    example:
      "Thesis: In a fast-paced modern workplace, I believe the three most important qualities of an effective manager are clear communication, empathy, and the ability to delegate trustfully.",
    watchOut:
      "Don't list 6–7 shallow ideas in one paragraph. Picking 2–3 strong points and explaining each deeply with an example scores much higher.",
  },
];

export function getSubTypeGuide(
  part: WritingPart,
  subType: string
): SubTypeStructureGuide | undefined {
  return WRITING_SUBTYPE_GUIDES.find(
    (g) => g.part === part && g.subType === subType
  );
}
