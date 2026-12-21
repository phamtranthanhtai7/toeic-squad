import type { WritingPart } from "./types";

export interface WritingSubTypeMeta {
  id: string;
  label: string;
  description: string;
  example: string;
}

export interface WritingPartMeta {
  part: WritingPart;
  title: string;
  shortTitle: string;
  questionRange: string;
  officialTime: string;
  defaultMinutes: number;
  maxScore: number;
  recommendedMinWords: number;
  description: string;
  rubric: Array<{ score: number; label: string; detail: string }>;
  subTypes: WritingSubTypeMeta[];
}

export const WRITING_PARTS: Record<WritingPart, WritingPartMeta> = {
  1: {
    part: 1,
    title: "Part 1 — Write a Sentence Based on a Picture",
    shortTitle: "Part 1 · Picture",
    questionRange: "Questions 1–5",
    officialTime: "8 min for 5 pictures",
    defaultMinutes: 2,
    maxScore: 3,
    recommendedMinWords: 5,
    description:
      "Write ONE grammatically correct sentence describing the picture using both given words or phrases (you may change word forms and order).",
    rubric: [
      {
        score: 3,
        label: "3 / 3 — Excellent",
        detail:
          "No grammatical errors; uses both keywords naturally and accurately describes the picture.",
      },
      {
        score: 2,
        label: "2 / 3 — Good",
        detail:
          "Minor grammar error that does not interfere with meaning; includes both keywords and fits the photo.",
      },
      {
        score: 1,
        label: "1 / 3 — Fair",
        detail:
          "Noticeable grammar errors, missing one keyword, or weak connection to the picture.",
      },
      {
        score: 0,
        label: "0 / 3 — Needs Work",
        detail: "Blank, off-topic, or not a valid sentence.",
      },
    ],
    subTypes: [
      {
        id: "noun_verb",
        label: "Noun + Verb",
        description: "Describe the main action taking place in the photo.",
        example: "woman / present",
      },
      {
        id: "prep_adverb",
        label: "Preposition / Adverb",
        description: "Describe location, position, or manner of an action.",
        example: "sit / next to",
      },
      {
        id: "adj_noun",
        label: "Adjective / Noun Pair",
        description: "Describe objects, people, or relationships in the scene.",
        example: "empty / chair",
      },
      {
        id: "conjunction",
        label: "Conjunction Clause",
        description:
          "Connect two ideas using a subordinating or coordinating conjunction.",
        example: "while / review",
      },
    ],
  },
  2: {
    part: 2,
    title: "Part 2 — Respond to a Written Request (Email)",
    shortTitle: "Part 2 · Email",
    questionRange: "Questions 6–7",
    officialTime: "10 min per email",
    defaultMinutes: 10,
    maxScore: 4,
    recommendedMinWords: 60,
    description:
      "Read a workplace email and write a clear, polite response that fulfills every direction in the prompt.",
    rubric: [
      {
        score: 4,
        label: "4 / 4 — Strong",
        detail:
          "Addresses all directions completely with varied sentences, natural business tone, and clear organization.",
      },
      {
        score: 3,
        label: "3 / 4 — Good",
        detail:
          "Addresses all directions with minor grammar/vocabulary slips; well-organized email format.",
      },
      {
        score: 2,
        label: "2 / 4 — Developing",
        detail:
          "Misses or only partially addresses one direction, or has repetitive/awkward phrasing.",
      },
      {
        score: 1,
        label: "1 / 4 — Limited",
        detail:
          "Fails to cover most directions or has frequent errors that obscure meaning.",
      },
      {
        score: 0,
        label: "0 / 4 — No Credit",
        detail: "Blank or completely unrelated to the email.",
      },
    ],
    subTypes: [
      {
        id: "inquiry",
        label: "Information Inquiry",
        description:
          "Ask for or provide details about schedules, policies, or products.",
        example: "Ask 2 questions, give 1 detail",
      },
      {
        id: "request_order",
        label: "Request / Order",
        description:
          "Place, adjust, or confirm an order, reservation, or service request.",
        example: "Give 2 details, make 1 request",
      },
      {
        id: "complaint_solution",
        label: "Complaint / Solution",
        description:
          "Explain a problem, apologize, or request a replacement/refund.",
        example: "Explain 2 problems, make 1 request",
      },
      {
        id: "invitation_event",
        label: "Invitation / Event",
        description:
          "Respond to a meeting, seminar, workshop, or company announcement.",
        example: "Express thanks, ask 2 questions, suggest 1 idea",
      },
      {
        id: "feedback_application",
        label: "Application / Feedback",
        description:
          "Follow up on a job/internship application or give recommendations.",
        example: "Give 2 details, ask 1 question",
      },
    ],
  },
  3: {
    part: 3,
    title: "Part 3 — Write an Opinion Essay",
    shortTitle: "Part 3 · Essay",
    questionRange: "Question 8",
    officialTime: "30 min (~300+ words)",
    defaultMinutes: 30,
    maxScore: 5,
    recommendedMinWords: 300,
    description:
      "Write a well-structured multi-paragraph essay stating, explaining, and supporting your opinion with specific reasons and examples.",
    rubric: [
      {
        score: 5,
        label: "5 / 5 — Superior",
        detail:
          "Clear thesis, well-developed reasons and specific examples, varied syntax, rich vocabulary, strong transitions (~300+ words).",
      },
      {
        score: 4,
        label: "4 / 5 — Good",
        detail:
          "Well-organized with solid support and occasional minor grammar or word-choice errors.",
      },
      {
        score: 3,
        label: "3 / 5 — Competent",
        detail:
          "States an opinion with basic reasons, but examples are general or language has noticeable errors.",
      },
      {
        score: 2,
        label: "2 / 5 — Developing",
        detail:
          "Underdeveloped ideas, weak organization, or frequent grammar issues.",
      },
      {
        score: 1,
        label: "1 / 5 — Limited",
        detail: "Very short, unclear stance, or severe language errors.",
      },
      {
        score: 0,
        label: "0 / 5 — No Credit",
        detail: "Blank or off-topic.",
      },
    ],
    subTypes: [
      {
        id: "agree_disagree",
        label: "Agree / Disagree",
        description:
          "Take a clear stance on whether you agree or disagree with a statement.",
        example: "Do you agree or disagree that...?",
      },
      {
        id: "preference_choice",
        label: "Preference / Choice",
        description:
          "Compare two or more options and argue why you prefer one.",
        example: "Which do you prefer: A or B?",
      },
      {
        id: "advantages_disadvantages",
        label: "Advantages / Disadvantages",
        description:
          "Weigh benefits and drawbacks and state which side is stronger.",
        example: "Do the advantages outweigh the disadvantages?",
      },
      {
        id: "open_opinion",
        label: "Open Opinion (What / Why)",
        description:
          "Explain key qualities, causes, or recommendations on a workplace topic.",
        example: "What qualities make a good manager?",
      },
    ],
  },
};

export function getSubTypeLabel(part: WritingPart, subType: string): string {
  const meta = WRITING_PARTS[part];
  const found = meta?.subTypes.find((s) => s.id === subType);
  return found ? found.label : subType.replace(/_/g, " ");
}

export function isValidSubType(part: WritingPart, subType: string): boolean {
  return Boolean(WRITING_PARTS[part]?.subTypes.some((s) => s.id === subType));
}

const LEGACY_STARTER_SVG_TO_JPG: Record<string, string> = {
  "/writing/part1-presentation.svg": "/writing/part1-presentation.jpg",
  "/writing/part1-lobby.svg": "/writing/part1-lobby.jpg",
  "/writing/part1-conference.svg": "/writing/part1-conference.jpg",
  "/writing/part1-review.svg": "/writing/part1-review.jpg",
};

export function resolveWritingImageUrl(url: string | null): string | null {
  if (!url) return null;
  return LEGACY_STARTER_SVG_TO_JPG[url] ?? url;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function countParagraphs(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean).length;
}

/**
 * Checks whether a keyword (or simple inflected form, e.g. present -> presenting/presented)
 * appears in the learner's response.
 */
export function hasKeywordMatch(text: string, keyword: string): boolean {
  const hay = text.toLowerCase();
  const needle = keyword.trim().toLowerCase();
  if (!needle) return true;

  // Multi-word phrase (e.g. "next to", "in front of")
  if (needle.includes(" ")) {
    const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(hay);
  }

  // Build simple stem to catch plural/verb inflections (e.g. sit/sitting, carry/carrying/carried, chair/chairs)
  const stems = new Set<string>([needle]);
  if (needle.endsWith("e") && needle.length > 3) {
    stems.add(needle.slice(0, -1));
  }
  if (needle.endsWith("y") && needle.length > 3) {
    stems.add(needle.slice(0, -1) + "i");
  }
  // Double final consonant for short verbs like sit -> sitting, run -> running
  if (needle.length >= 3 && needle.length <= 5) {
    stems.add(needle + needle[needle.length - 1]);
  }

  for (const stem of stems) {
    const escaped = stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (
      new RegExp(`\\b${escaped}(s|es|ed|d|ing|er|est|ly)?\\b`, "i").test(hay)
    ) {
      return true;
    }
  }
  return false;
}

export interface AutoCheckItem {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

export function runAutoChecks(params: {
  part: WritingPart;
  text: string;
  keywords: string[];
  directions: string[];
  minWords: number;
}): AutoCheckItem[] {
  const { part, text, keywords, directions, minWords } = params;
  const trimmed = text.trim();
  const words = countWords(trimmed);

  if (part === 1) {
    const sentenceEndings = (trimmed.match(/[.!?]+(?=\s|$)/g) ?? []).length;
    const startsWithCapital = /^[A-Z]/.test(trimmed);
    const endsWithPunctuation = /[.!?]$/.test(trimmed);
    const items: AutoCheckItem[] = [
      {
        id: "single_sentence",
        label: "Exactly ONE complete sentence",
        passed:
          words >= 4 &&
          startsWithCapital &&
          endsWithPunctuation &&
          sentenceEndings <= 1,
        hint: "Start with a capital letter and end with a single period (no second sentence).",
      },
    ];
    for (const kw of keywords) {
      items.push({
        id: `kw_${kw}`,
        label: `Includes keyword "${kw}"`,
        passed: hasKeywordMatch(trimmed, kw),
        hint: `Use "${kw}" (or a valid grammatical form of it) in your sentence.`,
      });
    }
    return items;
  }

  if (part === 2) {
    const hasGreeting = /^(dear|hi|hello|good\s+(morning|afternoon|evening))/im.test(
      trimmed
    );
    const hasSignoff =
      /(best\s+regards|kind\s+regards|sincerely|regards|thank\s+you|thanks|best,)[\s,!]*$/im.test(
        trimmed
      ) ||
      /\n\s*(best\s+regards|kind\s+regards|sincerely|regards|warm\s+regards|best)/i.test(
        trimmed
      );
    const expectsQuestion = directions.some((d) =>
      /question/i.test(d)
    );
    const questionCount = (trimmed.match(/\?/g) ?? []).length;

    const items: AutoCheckItem[] = [
      {
        id: "greeting",
        label: "Includes a polite greeting",
        passed: hasGreeting,
        hint: "Start with 'Dear [Name],' or 'Hello [Name],'.",
      },
      {
        id: "signoff",
        label: "Includes a professional closing",
        passed: hasSignoff,
        hint: "End with 'Best regards,' or 'Sincerely,' followed by your name.",
      },
      {
        id: "word_target",
        label: `Meets recommended length (${minWords || 60}+ words)`,
        passed: words >= (minWords || 60),
        hint: `Currently ${words} words. Aim for 60–150 concise, well-developed words.`,
      },
    ];
    if (expectsQuestion) {
      items.push({
        id: "has_questions",
        label: "Contains question mark(s) for required questions",
        passed: questionCount > 0,
        hint: `Detected ${questionCount} question mark(s). Make sure you asked every required question.`,
      });
    }
    return items;
  }

  // Part 3: Opinion Essay
  const paragraphs = countParagraphs(trimmed);
  const transitionPattern =
    /\b(firstly|first of all|secondly|moreover|furthermore|in addition|however|on the other hand|for example|for instance|therefore|as a result|in conclusion|to sum up|overall)\b/gi;
  const transitionMatches = new Set(
    (trimmed.match(transitionPattern) ?? []).map((m) => m.toLowerCase())
  );

  return [
    {
      id: "word_target",
      label: `Reaches target essay length (${minWords || 300}+ words)`,
      passed: words >= (minWords || 300),
      hint: `Currently ${words} / ${minWords || 300} words.`,
    },
    {
      id: "paragraphs",
      label: "Organized into 4+ clear paragraphs",
      passed: paragraphs >= 4,
      hint: `Detected ${paragraphs} paragraph(s). Aim for Intro + 2 Body paragraphs + Conclusion.`,
    },
    {
      id: "transitions",
      label: "Uses linking / transition expressions (3+)",
      passed: transitionMatches.size >= 3,
      hint: `Found ${transitionMatches.size} unique connectors (e.g., Firstly, For example, However, In conclusion).`,
    },
  ];
}
