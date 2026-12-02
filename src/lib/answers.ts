// Sentence minimum and payload format for guided letters. Pure, so scripts/answers.test.mjs can load it.
import { QUESTION_CATEGORIES, guided } from '../content/guided.ts';

export const MIN_SENTENCES = 4; // no maximum: the whole letter is capped at LIMITS.contentMax in letters.ts
export const MAX_ANSWERS = 3;

export type Path = 'self' | 'help';
export const PATH_LABEL: Record<Path, string> = { self: 'I wrote it myself', help: 'Help me write it' };

export type Answer = { question: string; text: string };

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('en', { granularity: 'sentence' }) : null;

/** Sentences in a piece of text. A line break ends a sentence; pieces with no letters or digits ("...") don't count. */
export function countSentences(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  // ponytail: Intl.Segmenter can split "U.S. Senate" in two; that errs on the strict side. The regex fallback is for old browsers.
  const parts = segmenter ? Array.from(segmenter.segment(t), (s) => s.segment) : t.split(/(?<=[.!?…])\s+|\n+/);
  return parts.filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

/**
 * The text stored in nlmha_letters.content (existing column, no schema change):
 *   Question: <first question>
 *   Path: <how it was written>
 *
 *   <answer>
 * then, for each extra answer: a blank line, "Question: ...", a blank line, the answer. Empty extra answers are dropped.
 */
export function buildContent(path: Path | null, answers: Answer[]): string {
  const filled = answers.filter((a, i) => a.question && (i === 0 || a.text.trim()));
  return filled
    .map((a, i) => `Question: ${a.question}\n${i === 0 && path ? `Path: ${PATH_LABEL[path]}\n` : ''}\n${a.text.trim()}`)
    .join('\n\n')
    .trim();
}

export type AnswerError = { index: number; message: string };

/** First problem with the answers, or null. Only the first answer is required; blank extra answers are dropped by buildContent. */
export function validateAnswers(path: Path | null, answers: Answer[], drafted: boolean): AnswerError | null {
  const first = answers[0];
  if (!first?.question) return { index: 0, message: guided.errNoQuestion };
  if (!path) return { index: 0, message: guided.errNoPath };
  if (path === 'help' && !drafted && !first.text.trim()) return { index: 0, message: guided.errNoDraft };
  for (const [index, a] of answers.entries()) {
    if (index > 0 && !a.text.trim()) continue;
    const n = countSentences(a.text);
    if (n < MIN_SENTENCES) return { index, message: guided.errTooFew(MIN_SENTENCES) };
  }
  return null;
}

export type GuidedState = { path: Path | null; answers: Answer[]; drafted: boolean };
/** The answer box opens as soon as a question is picked, so the path starts as "self". */
export const initialGuided = (question = ''): GuidedState => ({ path: 'self', answers: [{ question, text: '' }], drafted: false });

/** ?q=<category id>-<n> (n from 1) for a question, so the home quick-pick and QR links can preselect one. */
export const questionParam = (question: string) => {
  const c = QUESTION_CATEGORIES.find((cat) => cat.questions.includes(question));
  return c ? `${c.id}-${c.questions.indexOf(question) + 1}` : '';
};
export function questionFromParam(param: string | null): string {
  const m = /^([a-z]+)-(\d+)$/.exec(param ?? '');
  return (m && QUESTION_CATEGORIES.find((c) => c.id === m[1])?.questions[Number(m[2]) - 1]) || '';
}

/** Focus the first thing that shows the problem: the answer box, the draft button, the path choice, then the question list. */
export function focusProblem(prefix: string, error: AnswerError) {
  const ids = [`text-${error.index}`, 'generate', error.index === 0 ? 'path-self' : '', `q-${error.index}`].filter(Boolean);
  for (const i of ids) {
    const el = document.getElementById(`${prefix}-${i}`);
    if (el) return el.focus();
  }
}
