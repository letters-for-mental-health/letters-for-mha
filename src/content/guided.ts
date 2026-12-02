// Words for the guided letter form: the question bank, the "Help me write it" options and the form text.
// Questions are verbatim from Tanvi's "Letters Guiding Qs" doc. Keep this file free of imports so scripts/answers.test.mjs can load it.

export type QuestionCategory = {
  id: string;
  title: string;
  /** Shown inside the group when it is open. */
  note?: string;
  /** Category 6: clearly optional and personal. */
  optional?: boolean;
  questions: string[];
};

export const QUESTION_CATEGORIES: QuestionCategory[] = [
  {
    id: 'resources',
    title: 'School mental health resources',
    questions: [
      'Have you ever needed mental health support at school but didn’t know where to go or how to access it? What could your school or state change to make that process easier?',
      'If every California public school were required to provide one additional mental health resource, what should it be, and why?',
      'What prevents students from reaching out to school counselors, and what policies could address those barriers?',
      'Should schools be required to inform students about available mental health resources at the beginning of every semester? Would that be enough?',
    ],
  },
  {
    id: 'pressure',
    title: 'Academic pressure and student well-being',
    questions: [
      'Think about a time when academic expectations interfered with your well-being. What specific school rule or practice contributed to that pressure, and how would you change it?',
      'Should schools have limits on how many major exams or assignments students can be given in a single day or week? Why or why not?',
      'How could California change its education policies to encourage academic achievement without making students feel that their worth depends on their grades?',
      'If you could change one requirement related to homework, grading, or attendance to better support students’ mental health, what would it be?',
    ],
  },
  {
    id: 'voice',
    title: 'Student voice in education policy',
    questions: [
      'Have you ever felt that a school policy negatively affected students but that you had no way to challenge it? What would an effective student feedback system look like?',
      'Should California schools be required to consult students before implementing policies that directly affect their mental health?',
      'What would make you feel that school administrators and lawmakers were genuinely listening to students rather than simply collecting their opinions?',
      'If legislators could hear one thing about the realities of being a student today, what would you want them to understand, and what action should they take?',
    ],
  },
  {
    id: 'social',
    title: 'Social media and digital well-being',
    questions: [
      'What is one feature of social media platforms that you believe negatively affects students’ mental health? Should California require companies to change it?',
      'Should schools be required to teach students how algorithms, social comparison, and digital content can affect mental health?',
      'What protections should students have against online harassment, and who should be responsible for enforcing them?',
      'How can policymakers protect young people’s mental health online without unnecessarily restricting their independence or privacy?',
    ],
  },
  {
    id: 'education',
    title: 'Mental health education and prevention',
    questions: [
      'Do you think your school teaches students how to recognize when they or someone else might need mental health support? What should California require schools to teach?',
      'Should mental health education be a graduation requirement, similar to other health education requirements?',
      'What is one warning sign that a student may be struggling that adults at school frequently overlook? What training or procedures could help educators respond?',
      'How could schools evaluate whether their mental health programs are actually helping students rather than simply checking a box?',
    ],
  },
  {
    id: 'personal',
    title: 'Personal experiences and perspectives',
    optional: true,
    note: 'These questions are completely optional. You do not need to have personally experienced mental health challenges to contribute. We welcome perspectives from students with different backgrounds, experiences, and opinions.',
    questions: [
      'If you’ve personally experienced mental health challenges and feel comfortable sharing, how have your school, community, or existing support systems helped or failed to help you? What specific changes could policymakers make to improve those experiences for other students?',
      'Have you ever encountered barriers to accessing mental health support, whether because of cost, availability, cultural stigma, language, or fear of judgment? What could California do to address these barriers?',
      'Do you feel that existing school mental health programs reflect the needs of students from different cultural, socioeconomic, and family backgrounds? What perspectives or experiences are currently being overlooked?',
      'Have you witnessed a friend, classmate, or community member struggle to access support? Without sharing anyone else’s private information, what did that experience teach you about gaps in the current system?',
      'Are there mental health policies or initiatives that you believe are ineffective, unnecessary, or potentially harmful? What would you recommend instead?',
      'If you haven’t personally experienced mental health challenges, what issues have you observed in your school or community that you believe deserve greater attention from lawmakers?',
      'How might a policy intended to improve student mental health affect different groups of students differently? What should legislators consider to ensure their solutions are equitable?',
    ],
  },
];

// "Help me write it": what a student can ask for. `ask` finishes "I am asking you to support ..."; `because` is one sentence of reasoning.
export type PolicyOption = { id: string; label: string; category: string; ask: string; because: string };

export const POLICY_OPTIONS: PolicyOption[] = [
  {
    id: 'resource',
    label: 'One more mental health resource in every school',
    category: 'resources',
    ask: 'one more mental health resource in every school',
    because: 'I think this would help because students should not have to guess where to go when they need support.',
  },
  {
    id: 'counselors',
    label: 'Easier access to counselors',
    category: 'resources',
    ask: 'easier access to school counselors',
    because: 'I think this would help because asking for help is hard enough without a long wait on top of it.',
  },
  {
    id: 'exams',
    label: 'Limits on how many exams students can have in one day',
    category: 'pressure',
    ask: 'limits on how many major exams students can have in one day',
    because: 'I think this would help because too many big tests at once leave students with little time to rest or recover.',
  },
  {
    id: 'voice',
    label: 'Asking students before mental health policies are made',
    category: 'voice',
    ask: 'a rule that schools ask students before they make policies that affect mental health',
    because: 'I think this would help because students live with these policies every day and know best what is working.',
  },
  {
    id: 'algorithms',
    label: 'Teaching how algorithms affect mental health',
    category: 'social',
    ask: 'lessons that teach students how algorithms and social media can affect mental health',
    because: 'I think this would help because students spend so much time online and deserve to understand what it does to them.',
  },
  {
    id: 'education',
    label: 'Mental health education as a graduation requirement',
    category: 'education',
    ask: 'mental health education as a graduation requirement',
    because: 'I think this would help because every student should learn how to notice when they or a friend need support.',
  },
];

export const MAX_POLICY_OPTIONS = 3;

export const FEELINGS = ['stressed', 'unheard', 'hopeful', 'overwhelmed', 'supported', 'tired', 'worried', 'motivated'] as const;

/** How the draft addresses each recipient: "Dear <this>,". Keys match Recipient in src/lib/letters.ts. */
export const DRAFT_ADDRESS: Record<string, string> = {
  school_board: 'members of the school board',
  legislators: 'legislators',
  community: 'community leaders',
  society: 'everyone',
  other: 'reader',
};

export const guided = {
  pickHeading: 'Pick one question to answer',
  pickHint: 'Tap a topic, then the question that speaks to you. One is enough.',
  groupCount: (n: number) => `${n} ${n === 1 ? 'question' : 'questions'}`,
  optionalTag: 'Optional',
  personalExtra: 'Share only what you feel comfortable sharing, and leave out other people’s private details. If this feels heavy, 988 is there any time.',
  yourQuestion: 'Your question',
  changeQuestion: 'Change question',
  keepQuestion: 'Keep my question',
  usedQuestion: 'Already answered',

  // The answer box opens straight away ("self"); this link swaps to the "Help me write it" draft steps and back.
  pathSelf: 'Write it myself instead',
  pathHelp: 'Stuck? Help me write it',

  helpIntro: 'This happens on your device. Nothing is sent until you press Send letter, and you can change every word.',
  optionsLegend: 'What would you like to see change?',
  optionsHint: (max: number) => `Pick 1 to ${max}.`,
  optionsFull: 'That is the most you can pick. Uncheck one to choose a different one.',
  feelingsLegend: 'How do you feel about it?',
  feelingsHint: 'Pick any that fit. You can skip this.',
  ownLabel: 'Anything to add, in your own words?',
  ownHint: 'Optional. One sentence is plenty. It goes into your draft word for word.',
  ownTooLong: 'Please keep this to one sentence.',
  generate: 'Write my draft',
  regenerate: 'Replace my text with a new draft',
  needOption: 'Pick at least one change first.',
  addressedTo: (to: string) => `Addressed to: ${to}. You can change this in the box.`,
  draftReady: 'Your draft is ready. Change anything so it sounds like you.',
  draftNote: 'This is a draft. Change any words so it sounds like you.',
  editChoices: 'Change my choices',

  answerLabel: 'Your answer',
  answerHint: 'Write at least four sentences. You can write as much more as you want.',
  sentenceCount: (n: number, min: number) => (n < min ? `${n} of ${min} sentences` : `${n} sentences`),
  keepGoing: (n: number, min: number) => `Keep going: add ${min - n} more ${min - n === 1 ? 'sentence' : 'sentences'} to reach ${min}.`,

  another: 'Answer another question',
  anotherNote: 'Optional',
  remove: 'Remove this answer',
  moreCount: (n: number) => `Answer ${n}`,

  errNoPath: 'Choose how you want to write your answer.',
  errNoQuestion: 'Pick a question to answer first.',
  errNoDraft: 'Make your draft first, or choose “Write it myself instead”.',
  errTooFew: (min: number) => `Please write at least ${min} sentences in your answer.`,
};
