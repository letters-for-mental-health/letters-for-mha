// "Help me write it": a draft from fixed templates. No network, no model, same input gives the same draft.
import { DRAFT_ADDRESS, FEELINGS, MAX_POLICY_OPTIONS, POLICY_OPTIONS } from '../content/guided.ts';

export type DraftInput = {
  /** Recipient key, e.g. "legislators". */
  recipient: string;
  /** Policy option ids, in the order the student picked them. */
  options: string[];
  feelings: string[];
  /** One sentence in the student's own words. Replaces the generic reason when given. */
  own?: string;
};

const join = (items: string[]) =>
  items.length < 3 ? items.join(' and ') : `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;

/** Always four sentences (the minimum for an answer): who it is for and how the student feels, what they ask for, why, and thanks. */
export function generateDraft(input: DraftInput): string {
  const picked = input.options.flatMap((id) => POLICY_OPTIONS.find((o) => o.id === id) ?? []).slice(0, MAX_POLICY_OPTIONS);
  if (!picked.length) return '';
  const feelings = input.feelings.filter((f) => (FEELINGS as readonly string[]).includes(f));
  const to = DRAFT_ADDRESS[input.recipient] ?? DRAFT_ADDRESS.other;

  const opening = feelings.length
    ? `Dear ${to}, I am a student, and when I think about mental health at school I feel ${join(feelings)}.`
    : `Dear ${to}, I am a student, and I am writing to you about mental health at school.`;
  const ask = `I am asking you to support ${join(picked.map((o) => o.ask))}.`;
  const own = input.own?.replace(/\s+/g, ' ').trim();
  const why = own ? (/[.!?]$/.test(own) ? own : `${own}.`) : picked[0].because;
  return [opening, ask, why, 'Thank you for taking the time to listen to students.'].join(' ');
}
