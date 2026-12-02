import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FEELINGS, MAX_POLICY_OPTIONS, POLICY_OPTIONS, QUESTION_CATEGORIES, guided as g } from '../content/guided';
import { MAX_ANSWERS, MIN_SENTENCES, countSentences, type Answer, type AnswerError, type GuidedState, type Path } from '../lib/answers';
import { generateDraft } from '../lib/draft';
import { track } from '../lib/analytics';

const categoryOf = (question: string) => QUESTION_CATEGORIES.find((c) => c.questions.includes(question));

const chip =
  'inline-flex min-h-[44px] items-center rounded-full border border-ink/25 px-4 py-2 font-comfortaa text-[0.8rem] font-semibold text-ink transition-colors duration-150 hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-cream peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink peer-disabled:cursor-not-allowed peer-disabled:opacity-50';
const smallBtn = 'btn-ghost min-h-[44px] !py-2.5';

type Props = {
  idPrefix: string;
  /** Recipient key and its label, for the draft's greeting. */
  recipient: string;
  recipientLabel: string;
  state: GuidedState;
  onChange: (next: GuidedState) => void;
  /** Called on every edit to an answer, for the "letter started" events. */
  onEdit: () => void;
  error: AnswerError | null;
  statusId: string;
};

export function GuidedAnswers({ idPrefix, recipient, recipientLabel, state, onChange, onEdit, error, statusId }: Props) {
  const { path, answers, drafted } = state;
  const p = idPrefix;
  const [changing, setChanging] = useState<number | null>(null); // block whose question list is open again
  const [editingSurvey, setEditingSurvey] = useState(false);
  const [options, setOptions] = useState<string[]>([]);
  const [feelings, setFeelings] = useState<string[]>([]);
  const [own, setOwn] = useState('');
  const [surveyMsg, setSurveyMsg] = useState('');
  const focusAfter = useRef<string | null>(null);

  // Focus moves to the next sensible control after a step unmounts the one that had it.
  useEffect(() => {
    if (!focusAfter.current) return;
    document.getElementById(`${p}-${focusAfter.current}`)?.focus();
    focusAfter.current = null;
  });

  const setAnswer = (i: number, patch: Partial<Answer>) => onChange({ ...state, answers: answers.map((a, j) => (j === i ? { ...a, ...patch } : a)) });

  const pick = (i: number, question: string) => {
    const cat = categoryOf(question);
    track('chose_question', { category: cat?.id ?? 'unknown', index: cat ? cat.questions.indexOf(question) : -1, answer: i + 1 });
    setChanging(null);
    focusAfter.current = i > 0 || path === 'self' ? `text-${i}` : 'path-self';
    setAnswer(i, { question });
  };

  const choosePath = (next: Path) => {
    track('chose_path', { path: next });
    focusAfter.current = next === 'self' ? 'text-0' : 'generate';
    onChange({ ...state, path: next });
  };

  const toggle = (list: string[], set: (v: string[]) => void, v: string, max = Infinity) => {
    setSurveyMsg('');
    set(list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);
  };

  const makeDraft = () => {
    const ownText = own.trim();
    if (!options.length) return setSurveyMsg(g.needOption);
    if (countSentences(ownText) > 1) return setSurveyMsg(g.ownTooLong);
    const text = generateDraft({ recipient, options, feelings, own: ownText });
    track('generated_draft', { options: options.length, feelings: feelings.length, own: ownText !== '' });
    setSurveyMsg('');
    setEditingSurvey(false);
    focusAfter.current = 'text-0';
    onChange({ ...state, drafted: true, answers: answers.map((a, i) => (i === 0 ? { ...a, text } : a)) });
    onEdit();
  };

  const addAnother = () => {
    focusAfter.current = `q-${answers.length}`;
    onChange({ ...state, answers: [...answers, { question: '', text: '' }] });
  };
  const removeAt = (i: number) => {
    focusAfter.current = 'add';
    onChange({ ...state, answers: answers.filter((_, j) => j !== i) });
  };

  const first = answers[0];
  const showSurvey = path === 'help' && first.question && (!drafted || editingSurvey);
  const boxVisible = (i: number) => !!answers[i].question && (i > 0 || path === 'self' || (path === 'help' && drafted));
  const takenBy = (i: number) => answers.filter((_, j) => j !== i).map((a) => a.question);
  const matching = categoryOf(first.question)?.id;
  const sortedOptions = [...POLICY_OPTIONS].sort((a, b) => Number(b.category === matching) - Number(a.category === matching));

  return (
    <div className="space-y-8">
      {answers.map((a, i) => (
        <div key={i} className="space-y-6">
          {i > 0 && (
            <div className="flex items-center justify-between gap-3 border-t border-ink/15 pt-6">
              <p className="label text-ink-muted">{g.moreCount(i + 1)}</p>
              <button type="button" onClick={() => removeAt(i)} className="min-h-[44px] px-2 font-comfortaa text-[0.8rem] font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4 hover:decoration-ink">
                {g.remove}
              </button>
            </div>
          )}

          {a.question && changing !== i ? (
            <div>
              <p className="label text-ink-muted">{g.yourQuestion}</p>
              <p id={`${p}-question-${i}`} className="mt-2 border-l-2 border-green-deep pl-4 font-serif text-[1.05rem] leading-snug text-ink">
                {a.question}
              </p>
              <button
                type="button"
                id={`${p}-change-${i}`}
                onClick={() => { setChanging(i); focusAfter.current = `q-${i}`; }}
                className={`${smallBtn} mt-3`}
              >
                {g.changeQuestion}
              </button>
            </div>
          ) : (
            <QuestionPicker prefix={`${p}-q-${i}`} value={a.question} taken={takenBy(i)} onPick={(q) => pick(i, q)} onKeep={() => { setChanging(null); focusAfter.current = `change-${i}`; }} />
          )}

          {i === 0 && a.question && changing !== 0 && (
            <button
              type="button"
              id={`${p}-path-${path === 'help' ? 'self' : 'help'}`}
              onClick={() => choosePath(path === 'help' ? 'self' : 'help')}
              className="min-h-[44px] font-comfortaa text-[0.85rem] font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4 hover:decoration-ink"
            >
              {path === 'help' ? g.pathSelf : g.pathHelp}
            </button>
          )}

          {i === 0 && showSurvey && changing !== 0 && (
            <div className="space-y-6 border border-ink/15 bg-ink/[0.03] p-5">
              <p className="text-[0.92rem] leading-relaxed text-ink-muted">{g.helpIntro}</p>

              <fieldset className="min-w-0">
                <legend className="font-serif text-[1.02rem] font-semibold">1. {g.optionsLegend}</legend>
                <p className="mt-1 text-[0.85rem] text-ink-muted">{g.optionsHint(MAX_POLICY_OPTIONS)}</p>
                <div className="mt-2">
                  {sortedOptions.map((o) => {
                    const checked = options.includes(o.id);
                    return (
                      <label key={o.id} className="flex min-h-[44px] cursor-pointer items-start gap-3 py-2 text-[0.95rem] leading-snug text-ink">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!checked && options.length >= MAX_POLICY_OPTIONS}
                          onChange={() => toggle(options, setOptions, o.id, MAX_POLICY_OPTIONS)}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-ink"
                        />
                        {o.label}
                      </label>
                    );
                  })}
                </div>
                <p role="status" className="text-[0.85rem] text-ink-muted">{options.length >= MAX_POLICY_OPTIONS ? g.optionsFull : ''}</p>
              </fieldset>

              <fieldset className="min-w-0">
                <legend className="font-serif text-[1.02rem] font-semibold">2. {g.feelingsLegend}</legend>
                <p className="mt-1 text-[0.85rem] text-ink-muted">{g.feelingsHint}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {FEELINGS.map((f) => (
                    <label key={f} className="cursor-pointer">
                      <input type="checkbox" checked={feelings.includes(f)} onChange={() => toggle(feelings, setFeelings, f)} className="peer sr-only" />
                      <span className={chip}>{f}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div>
                <label htmlFor={`${p}-own`} className="font-serif text-[1.02rem] font-semibold">3. {g.ownLabel}</label>
                <input
                  id={`${p}-own`}
                  className="field ph-no-capture mt-2"
                  value={own}
                  maxLength={250}
                  onChange={(e) => { setOwn(e.target.value); setSurveyMsg(''); }}
                  aria-describedby={`${p}-own-hint`}
                />
                <p id={`${p}-own-hint`} className="mt-1.5 text-[0.82rem] text-ink-muted">{g.ownHint}</p>
              </div>

              <p className="text-[0.85rem] text-ink-muted">{g.addressedTo(recipientLabel)}</p>
              <div className="flex flex-wrap items-center gap-4">
                <button type="button" id={`${p}-generate`} onClick={makeDraft} className="btn-primary min-h-[44px]">
                  {drafted ? g.regenerate : g.generate}
                </button>
                <p role="status" aria-live="polite" className="text-[0.9rem] font-semibold text-ink-deep">{surveyMsg}</p>
              </div>
            </div>
          )}

          {i === 0 && path === 'help' && drafted && !editingSurvey && changing !== 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <p role="status" className="text-[0.9rem] text-ink-muted">{g.draftReady}</p>
              <button type="button" onClick={() => { setEditingSurvey(true); focusAfter.current = 'generate'; }} className={smallBtn}>
                {g.editChoices}
              </button>
            </div>
          )}

          {boxVisible(i) && changing !== i && (
            <AnswerBox
              id={`${p}-text-${i}`}
              describedBy={`${p}-question-${i}`}
              value={a.text}
              onChange={(text) => { setAnswer(i, { text }); onEdit(); }}
              invalid={error?.index === i}
              statusId={statusId}
              note={i === 0 && path === 'help' ? g.draftNote : ''}
            />
          )}
        </div>
      ))}

      {boxVisible(0) && changing === null && answers.length < MAX_ANSWERS && (
        <div>
          <button type="button" id={`${p}-add`} onClick={addAnother} className="min-h-[44px] font-comfortaa text-[0.85rem] font-semibold text-ink underline decoration-green-deep/50 decoration-2 underline-offset-4 hover:decoration-ink">{g.another}</button>
          <span className="ml-2 text-[0.82rem] text-ink-muted">({g.anotherNote})</span>
        </div>
      )}
    </div>
  );
}

function QuestionPicker({ prefix, value, taken, onPick, onKeep }: { prefix: string; value: string; taken: string[]; onPick: (q: string) => void; onKeep: () => void }) {
  const current = categoryOf(value)?.id;
  return (
    <fieldset className="min-w-0">
      <legend className="font-serif text-[1.02rem] font-semibold">{g.pickHeading}</legend>
      <p className="mt-1 text-[0.88rem] text-ink-muted">{g.pickHint}</p>
      <div className="mt-3 border-t border-ink/15">
        {QUESTION_CATEGORIES.map((c, ci) => (
          <details key={c.id} open={c.id === current} className="group border-b border-ink/15">
            <summary
              id={ci === 0 ? prefix : undefined}
              className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink [&::-webkit-details-marker]:hidden"
            >
              <span className="font-serif text-[1rem] font-semibold text-ink">
                {c.title}
                {c.optional && ' '}
                {c.optional && <span className="ml-1 align-middle font-comfortaa text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-ink-muted">{g.optionalTag}</span>}
              </span>
              <span className="flex shrink-0 items-center gap-2 text-[0.8rem] text-ink-muted">
                {g.groupCount(c.questions.length)}
                <ChevronDown size={18} strokeWidth={1.5} aria-hidden="true" className="transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none" />
              </span>
            </summary>
            {c.note && (
              <div className="mb-2 space-y-2 text-[0.88rem] leading-relaxed text-ink-muted">
                <p>{c.note}</p>
                <p>{g.personalExtra}</p>
              </div>
            )}
            <div className="pb-3">
              {c.questions.map((q) => {
                const used = taken.includes(q);
                // Buttons, not radios: arrow keys on a radio would pick (and lock) a question while someone is only reading the list.
                return (
                  <button
                    key={q}
                    type="button"
                    disabled={used}
                    aria-current={q === value || undefined}
                    onClick={() => onPick(q)}
                    className="flex min-h-[44px] w-full items-start gap-3 py-2.5 text-left text-[0.95rem] leading-snug text-ink hover:bg-ink/[0.04] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <span aria-hidden="true" className={`mt-0.5 h-5 w-5 shrink-0 rounded-full border-2 border-ink ${q === value ? 'bg-ink' : ''}`} />
                    <span>
                      {q}
                      {used && <span className="ml-2 text-[0.8rem] text-ink-muted">({g.usedQuestion})</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </details>
        ))}
      </div>
      {value && <button type="button" onClick={onKeep} className="btn-ghost mt-4 min-h-[44px] !py-2.5">{g.keepQuestion}</button>}
    </fieldset>
  );
}

function AnswerBox({ id, describedBy, value, onChange, invalid, statusId, note }: { id: string; describedBy: string; value: string; onChange: (v: string) => void; invalid: boolean; statusId: string; note: string }) {
  const n = countSentences(value);
  const short = n > 0 && n < MIN_SENTENCES;
  const msg = short ? g.keepGoing(n, MIN_SENTENCES) : '';
  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="font-serif text-[1.02rem] font-semibold">{g.answerLabel}</label>
        <span className={`font-comfortaa text-[0.75rem] tabular-nums text-ink-muted`}>{n > 0 ? g.sentenceCount(n, MIN_SENTENCES) : ''}</span>
      </div>
      <textarea
        id={id}
        className="field ph-no-capture mt-2 min-h-[12rem] resize-y"
        value={value}
        aria-invalid={invalid || undefined}
        aria-describedby={`${describedBy} ${id}-hint ${id}-msg${invalid ? ` ${statusId}` : ''}`}
        onChange={(e) => onChange(e.target.value)}
        required
      />
      <p id={`${id}-hint`} className="mt-1.5 text-[0.82rem] text-ink-muted">{note ? `${note} ${g.answerHint}` : g.answerHint}</p>
      <p id={`${id}-msg`} role="status" aria-live="polite" className={`mt-1 text-[0.9rem] text-ink-muted`}>{msg}</p>
    </div>
  );
}
