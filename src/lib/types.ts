export interface User {
  id: number;
  username: string;
  email: string;
  display_name: string;
  role: "admin" | "member";
  target_score: number;
  created_at: string;
}

export interface PracticeSetSummary {
  id: number;
  title: string;
  description: string;
  section: "listening" | "reading" | "mixed";
  parts: string;
  time_limit_minutes: number;
  created_at: string;
  question_count: number;
  answered_count: number;
  correct_count: number;
}

export interface Passage {
  id: number;
  set_id: number;
  part: number;
  title: string;
  content: string;
  audio_url: string | null;
  image_url: string | null;
  transcript: string;
  order_index: number;
}

export interface Question {
  id: number;
  set_id: number;
  passage_id: number | null;
  part: number;
  question_number: number;
  prompt: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: "A" | "B" | "C" | "D";
  explanation: string;
  bookmarked?: boolean;
  last_selected?: "A" | "B" | "C" | "D" | null;
  last_correct?: boolean | null;
}

export interface QuestionComment {
  id: number;
  question_id: number;
  user_id: number;
  display_name: string;
  username: string;
  body: string;
  created_at: string;
}

export interface VocabCard {
  id: number;
  word: string;
  phonetic: string;
  part_of_speech: string;
  meaning: string;
  example: string;
  category: string;
  audio_url: string | null;
  repetitions: number;
  interval_days: number;
  ease_factor: number;
  next_review_at: string | null;
  is_due: boolean;
}

export type WritingPart = 1 | 2 | 3;

export interface WritingPrompt {
  id: number;
  part: WritingPart;
  sub_type: string;
  title: string;
  instructions: string;
  prompt_body: string;
  keywords: string[];
  directions: string[];
  image_url: string | null;
  time_limit_minutes: number;
  min_words: number;
  sample_answer: string;
  tips: string;
  created_at: string;
  my_submission_count?: number;
  my_best_score?: number | null;
  group_submission_count?: number;
}

export interface WritingReview {
  id: number;
  submission_id: number;
  reviewer_id: number;
  reviewer_name: string;
  reviewer_username: string;
  score: number;
  feedback: string;
  created_at: string;
}

export interface WritingSubmission {
  id: number;
  prompt_id: number;
  user_id: number;
  display_name: string;
  username: string;
  response_text: string;
  word_count: number;
  duration_seconds: number;
  self_score: number | null;
  checklist: Record<string, boolean>;
  created_at: string;
  reviews: WritingReview[];
}
