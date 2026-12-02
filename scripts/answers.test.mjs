// node scripts/answers.test.mjs
// Sentence counter, draft generator and payload format for the guided letter form.
import assert from 'node:assert/strict'
import { MIN_SENTENCES, buildContent, countSentences, questionFromParam, questionParam, validateAnswers } from '../src/lib/answers.ts'
import { generateDraft } from '../src/lib/draft.ts'
import { FEELINGS, POLICY_OPTIONS, QUESTION_CATEGORIES } from '../src/content/guided.ts'
import { riskTerms } from '../src/lib/safeguarding.ts'

// Sentence counter
assert.equal(countSentences(''), 0)
assert.equal(countSentences('   \n '), 0)
assert.equal(countSentences('...'), 0)
assert.equal(countSentences('Yes.'), 1)
assert.equal(countSentences('No punctuation at all'), 1)
assert.equal(countSentences('One. Two! Three? Four.'), 4)
assert.equal(countSentences('One. Two! Three? Four. Five'), 5)
assert.equal(countSentences('I wish it were easier... but it is not.'), 1)
assert.equal(countSentences('First line\nSecond line'), 2)

// Draft: deterministic, 3 to 4 sentences, specific to the picks, addressed to the recipient
const base = { recipient: 'legislators', options: ['exams', 'voice'], feelings: ['stressed', 'unheard'] }
const d = generateDraft(base)
assert.equal(d, generateDraft(base))
assert.match(d, /^Dear legislators, /)
assert.match(d, /feel stressed and unheard\./)
assert.match(d, /limits on how many major exams students can have in one day and a rule that schools ask students/)
assert.equal(countSentences(d), 4)
assert.match(generateDraft({ ...base, recipient: 'school_board' }), /^Dear members of the school board, /)
const own = generateDraft({ ...base, own: 'Last week I had three tests in one day' })
assert.match(own, /Last week I had three tests in one day\./)
assert.doesNotMatch(own, /I think this would help because/)
assert.equal(countSentences(own), 4)
assert.equal(generateDraft({ ...base, feelings: [] }).startsWith('Dear legislators, I am a student, and I am writing to you'), true)
assert.equal(generateDraft({ ...base, options: [] }), '') // needs at least one option
assert.equal(generateDraft({ ...base, options: POLICY_OPTIONS.map((o) => o.id) }).split('support ')[1].split(', ').length, 3) // capped at three
// Every option and every feeling produces a draft that meets the minimum
for (const o of POLICY_OPTIONS) assert.ok(countSentences(generateDraft({ ...base, options: [o.id], feelings: [...FEELINGS] })) >= MIN_SENTENCES, o.id)

// No question text may trip the safeguarding scan: the DB trigger reads the whole content, "Question:" lines included.
for (const c of QUESTION_CATEGORIES) for (const q of c.questions) assert.deepEqual(riskTerms(`Question: ${q}`), [], q)
assert.deepEqual(riskTerms(d), [])

// Payload format
const q1 = QUESTION_CATEGORIES[0].questions[1]
const q2 = QUESTION_CATEGORIES[1].questions[1]
assert.equal(buildContent('self', [{ question: q1, text: ' A quiet room. ' }]), `Question: ${q1}\nPath: I wrote it myself\n\nA quiet room.`)
assert.equal(
  buildContent('help', [{ question: q1, text: 'One.' }, { question: q2, text: '' }, { question: q2, text: 'Two.' }]),
  `Question: ${q1}\nPath: Help me write it\n\nOne.\n\nQuestion: ${q2}\n\nTwo.`,
)

// Validation
const a = (text, question = q1) => ({ question, text })
const four = 'One. Two. Three. Four.'
assert.equal(validateAnswers('self', [a('Short is not enough.')], false)?.index, 0)
assert.equal(validateAnswers('self', [a('One. Two. Three.')], false)?.index, 0)
assert.equal(validateAnswers('self', [a(four)], false), null)
assert.equal(validateAnswers('self', [a(four + ' Five. Six. Seven. Eight. Nine. Ten.')], false), null) // no maximum
assert.equal(validateAnswers('self', [a(four), a('Only one.', q2)], false)?.index, 1) // a started extra answer needs 4 too
assert.equal(validateAnswers('self', [a(four), a(four, q2)], false), null)
assert.equal(validateAnswers('self', [a(four), a('', q2)], false), null) // blank extra answers are dropped
assert.ok(validateAnswers('self', [a('')], false)) // first answer is required
assert.ok(validateAnswers('self', [a('Hi.', '')], false)) // no question yet
assert.ok(validateAnswers(null, [a('Hi.')], false)) // no path yet
assert.ok(validateAnswers('help', [a('')], false)) // survey not run yet

// ?q= links (home quick-pick, QR): every question round-trips; junk gives ''
for (const c of QUESTION_CATEGORIES) for (const q of c.questions) assert.equal(questionFromParam(questionParam(q)), q)
assert.equal(questionParam(QUESTION_CATEGORIES[1].questions[1]), `${QUESTION_CATEGORIES[1].id}-2`)
for (const bad of [null, '', 'pressure', 'pressure-0', 'pressure-99', 'nope-1', 'pressure-1x']) assert.equal(questionFromParam(bad), '')
console.log('answers ok')
