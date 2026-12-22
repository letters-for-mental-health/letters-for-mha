// All home-page copy. Edit words here, not in components.
// Claims we haven't confirmed yet are listed in lmha-ops site/docs/facts-to-confirm.md. Never add a number here:
// counts come live from nlmha_stats_public and public/reach.json (src/lib/useAllianceStats.ts).
import type { Recipient } from '../lib/letters';
import { roundClosed } from '../lib/deadline';

export type Step = { title: string; body: string };

/** Alliance counts, only ever from useAllianceStats. States and countries are missing when reach.json can't load. */
export type ClubCounts = { students: number; clubs: number; states?: number; countries?: number };

export type HomeCopy = {
  hero: { eyebrow: string; title: string; subtitle: string; primaryCta: string; caption: string; captionLink: string };
  whoWeAre: { heading: string; paragraphs: string[] };
  howItWorks: { heading: string; intro: string; steps: Step[] };
  signUp: { heading: string; body: string[]; cta: string };
  quickPick: { heading: string; intro: string; all: string };
  writeLetter: {
    heading: string;
    /** Where letters go. Keep it to one or two lines. */
    intro: string;
    whatsNext: string;
    howTo: string;
    form: {
      nameLabel: string;
      nameHint: string;
      clubLabel: string;
      clubHint: string;
      recipientLabel: string;
      recipientHint: string;
      recipientOptions: Record<Recipient, string>;
      submit: string;
      submitting: string;
      success: string;
      writeAnother: string;
      anonymizedTag: string;
      uploadInstead: string;
      typeInstead: string;
      privacyLine: string;
      uploadLabel: string;
      uploadChoose: string;
      uploadDrop: string;
      uploadHint: string;
      uploadRemove: string;
      uploadPreviewAlt: string;
      supportNote: string;
      supportSent: string;
      guideLink: string;
      clubLocked: string;
      clubUnlock: string;
      shareHeading: string;
      shareButton: string;
      copyButton: string;
      copied: string;
      shareText: string;
      clubsLine: (n: number) => string;
    };
  };
  privacy: { crisis: string; pageLink: string; safetyLink: string };
};

export const home: HomeCopy = {
  hero: {
    eyebrow: 'International Letters for Mental Health Alliance',
    title: 'Students writing to the people who decide mental health policy.',
    subtitle:
      'We help student clubs write letters about mental health to school boards, local leaders and legislators, then send them together so they carry more weight than one letter alone.',
    primaryCta: 'Write a letter',
    caption: 'The crane is our mascot. Sending one is a way of wishing someone well, and so is a letter.',
    captionLink: 'Why cranes?',
  },

  whoWeAre: {
    heading: 'Who we are',
    paragraphs: [
      'International Letters for Mental Health Alliance (LMHA) organizes letter-writing campaigns about mental health in schools, school boards, communities and state and federal government. The letters come from students, about what they actually see at school.',
      'LMHA is an initiative of Dear Future Me, started by Nikhilesh Suravarjjala and Tanvi Bharadwaj.',
    ],
  },

  howItWorks: {
    heading: 'How a campaign works',
    intro: 'Each campaign has one topic and one audience, so the letters land on the same desk at the same time.',
    steps: [
      {
        title: 'Pick an issue',
        body: 'LMHA\'s founders and Directors of Policy choose each campaign\'s issue from what clubs and directors keep raising, like counselor wait times or mental health days.',
      },
      {
        title: 'Clubs write',
        body: 'Members write in their own words, typed or as a photo of a handwritten letter. Their area\'s outreach director shares a short guide and an example to start from.',
      },
      {
        title: 'Send them together',
        body: 'Our review team removes names from the area\'s letters and checks each one. Then we deliver them together to the school board, council or legislator.',
      },
      {
        title: 'Follow up',
        body: 'When someone replies or puts the issue on an agenda, the area\'s outreach director tells every club that wrote in and shares the next step for the campaign.',
      },
    ],
  },

  signUp: {
    heading: 'Start an LMHA club at your school',
    body: [
      'A club can be three friends and a free period. You meet, write letters for the current campaign and help us figure out what to push for next.',
      'Fill out the form and we\'ll get in touch with next steps.',
    ],
    cta: 'Sign your club up',
  },

  quickPick: {
    heading: 'Write a letter',
    intro: 'Pick a question to start. You only need to answer one.',
    all: 'See all questions',
  },

  writeLetter: {
    heading: 'Write a letter',
    intro: 'Our first round of letters closed on Monday, November 30. We have shared selected letters with a California senator\'s office. You can still write, and new letters go into the next round. We cannot promise any outcome.',
    whatsNext: 'We are working on policy in California, ' + (roundClosed() ? 'in touch with' : 'with meetings coming up with') + ' Senator Dave Cortese\'s office and Assemblymember Rebecca Bauer-Kahan\'s office, and we have reached out to the California Department of Education. Soon we will start across the country. Hold tight, more is coming.',
    howTo: 'Pick one question, then write at least four sentences.',
    form: {
      nameLabel: 'Your name (optional)',
      nameHint: 'Leave it blank to stay anonymous.',
      clubLabel: 'Club or school',
      clubHint: 'If you\'re not in a club, put your school.',
      recipientLabel: 'Who is this letter for?',
      recipientHint: 'Leave it on legislators unless your letter is for someone else.',
      recipientOptions: {
        school_board: 'My school board',
        legislators: 'State or federal legislators',
        community: 'Local leaders and community',
        society: 'Everyone (an open letter)',
        other: 'Someone else',
      },
      submit: 'Send letter',
      submitting: 'Sending...',
      success: 'Got it. Thank you for writing. Your letter is with our team now.',
      writeAnother: 'Write another letter',
      anonymizedTag: 'Anonymized',
      uploadInstead: 'Wrote it on paper? Send a photo instead',
      typeInstead: 'Type it instead',
      privacyLine: 'A person on our team takes names and clubs off before any letter is shared. Anonymized letters (names removed) may be shared with lawmakers, and what we send them can become public record.',
      uploadLabel: 'Your letter',
      uploadChoose: 'Choose a file',
      uploadDrop: 'or drop it here',
      uploadHint: 'Handwritten letters are welcome. A clear, well-lit photo works. Up to 4 MB, JPEG, PNG, WebP or PDF. We read every letter and type it up, and names are removed.',
      uploadRemove: 'Remove file',
      uploadPreviewAlt: 'Preview of your letter',
      supportNote: 'It sounds like this might be about something heavy. You can still send your letter. If you\'re thinking about hurting yourself or you\'re not safe, you don\'t have to wait:',
      supportSent: 'Thank you for trusting us with that. If things feel heavy right now, these are open any time:',
      guideLink: 'Letter-writing guide',
      clubLocked: 'Filled in from your link.',
      clubUnlock: 'Not your club? Change it',
      shareHeading: 'Know someone who could write one too?',
      shareButton: 'Share',
      copyButton: 'Copy link',
      copied: 'Link copied',
      shareText: 'Students are writing letters about mental health to the people who decide policy. Add yours.',
      clubsLine: (n) => `Join ${n.toLocaleString('en-US')} student ${n === 1 ? 'club' : 'clubs'} writing to decision makers.`,
    },
  },

  privacy: {
    crisis:
      'If you or someone you know is in crisis, Find a Helpline (findahelpline.com) lists free, confidential lines in most countries. In the US, call or text 988 any time. In Australia, call Kids Helpline on 1800 55 1800 or Lifeline on 13 11 14. In an emergency, call your local emergency number. This form isn\'t monitored for emergencies.',
    pageLink: 'How we handle your letter',
    safetyLink: 'Safety policy',
  },
};

/** The "Why cranes?" moment on the home page. Plain and warm; no claims about any one country's traditions. */
export const cranes = {
  heading: 'Why cranes?',
  paragraphs: [
    'The crane is the Alliance\'s mascot. You\'ve probably spotted a few flying around this site already.',
    'In a lot of cultures, cranes stand for hope, healing and a long life. Some people fold a paper crane for a friend who\'s sick or having a hard time. It\'s a small way of saying: I\'m thinking about you, and I want you to be okay.',
    'A letter does something similar. Ours go to school boards and lawmakers instead of friends, but the wish behind them is the same. We want students to get the help they need.',
  ],
  caption: 'One of ours, carrying a letter.',
} as const;

export type LegalSection = { heading: string; body: readonly string[]; link?: { to: string; label: string } };

// The /privacy page. Written for teenagers: short sentences, no legal terms.
// Facts given by Nik (Oct 20, 2026). Bump `updated` whenever this page changes.
/** Shown on /privacy only while newsletter sign-up is a preview draft (__SHOW_DRAFTS__). */
export const newsletterPrivacySection: LegalSection = {
  heading: 'Newsletter emails',
  body: [
    'If you sign up for our newsletter, we store your email address, the consent you gave, and your first name and club or school if you add them. It is not linked to any letter you wrote.',
    'We use it only to email you about LMHA campaigns, about once a month. To unsubscribe, reply STOP to any email or write to newsletter@ilmha.org and we will remove you.',
    'We never sell or share your email address.',
  ],
};

export const privacyPage = {
  heading: 'What happens to your letter',
  intro:
    'The short version: we collect only what we need to deliver your letter, we take your name off before anyone outside the team reads it, and we never sell anything.',
  updated: 'November 23, 2026',
  crisis:
    'This site is not watched in real time. If you or someone you know is in danger, call your local emergency number now. For free, private support, Find a Helpline (findahelpline.com) lists lines in most countries. In the US, call or text 988 any time.',
  sections: [
    {
      heading: 'What we collect',
      body: [
        'We collect what you put into the letter form: your letter, the group or school you pick, and who it is for. Your name is optional. If you leave it blank, we save "Anonymous". You never have to give us your email or phone number.',
        'If you send a photo or PDF instead, we store that file. We shrink photos on your device before they upload, which takes out location and camera details. If your browser cannot open a photo, it uploads as it is. PDFs always upload as they are, so leave personal details out of a PDF.',
        'We also save the date and time you sent it, and a note if our system spots words that suggest someone may be at risk (see "If a letter worries us").',
        'Your letter is stored in a private database run by Supabase, a US company. The public cannot read it. LMHA is a Dear Future Me project, so the database is shared with Dear Future Me.',
        'We use PostHog and Vercel Analytics to see which pages people visit and how the site is used. They may record clicks, scrolling and the kind of device you use. Anything you type into a box is hidden from them, and we never send them your letter, your name or your school.',
      ],
    },
    {
      heading: 'Taking names off',
      body: [
        'Before a letter goes to a school board, council office or legislator, a person on our team reads it and takes out your name, your school or club, and anything that could point to you or someone else, like a classmate\'s or teacher\'s name.',
        'This is done by people, so tell us if you spot something we missed. Leaving names out of your letter yourself is the safest way.',
      ],
    },
    {
      heading: 'Who can read it',
      body: [
        'Only Dear Future Me admins can open the database where your letter is kept. Nobody else can.',
        'Directors of State Outreach, and the people who receive letters (school boards, council offices and legislators), only see letters after names and identifying details are taken out.',
        'We never post your letter on our site or sell it. Anonymized letters (names removed) that we send to lawmakers can become public record.',
      ],
    },
    {
      heading: 'How long we keep it',
      body: [
        'We keep your letter until the letters it is part of are delivered. We delete letters and uploaded files within 12 months of when they were sent. A person on our team does this, so if you want yours gone sooner, just ask.',
        'We may keep copies with no name, school or club to show what a campaign did.',
      ],
    },
    {
      heading: 'We don\'t sell it',
      body: ['We don\'t sell your information or give it to advertisers. The only companies that handle your letter are the ones that run our database and website for us (Supabase and Vercel).'],
    },
    {
      heading: 'If a letter worries us',
      body: ['If a letter suggests someone may be at risk, we act on it. Our safety policy explains how.'],
      link: { to: '/safety', label: 'Read the safety policy' },
    },
    {
      heading: 'Do I need a parent or guardian\'s OK?',
      body: [
        'No parent or guardian consent is needed, because letters are anonymous. Please follow your school\'s rules, and if you are not sure whether you may send a letter, ask your club advisor or a parent or guardian first.',
        'If you are under 13, please leave your name off your letter.',
      ],
    },
    {
      heading: 'Taking your letter down',
      body: ['Email us and tell us roughly when you sent it, which group or school you picked, and the first line or two of your letter. We will find it, delete it and tell you when it is done. If a letter has already been shared without a name, we cannot take it back from the people who have it, and we will tell you if that is the case.'],
    },
  ] as LegalSection[],
  contactEmail: 'hello@ilmha.org',
} as const;

// The /safety page. Source of truth: Nik's answers, Oct 18, 2026.
export const safetyPage = {
  heading: 'Safety policy',
  intro: 'How we keep students safe, and what we do if a letter worries us.',
  updated: 'November 23, 2026',
  crisis:
    'This site is not watched in real time. If you or someone you know is in danger, call your local emergency number now. For free, private support, Find a Helpline (findahelpline.com) lists lines in most countries. In the US, call or text 988, or text HOME to 741741.',
  sections: [
    {
      heading: 'Who we are',
      body: [
        'LMHA is a free, student-run alliance. We are not a nonprofit, and we never collect money.',
        'A couple of adult peer-mentor advisors in the Bay Area support us.',
      ],
    },
    {
      heading: 'What we collect',
      body: [
        'Letters can be anonymous. When a club signs up, we ask for the club and school name, the approximate number of members, where it is and how it will share letters. We also ask for the name, role and email of the person signing up. Apart from that, we only collect basic site usage, explained in our privacy page.',
        'No parent or guardian consent is needed, because letters are anonymous. Please follow your school\'s rules, and if you are not sure whether you may send a letter, ask your club advisor or a parent or guardian first.',
      ],
    },
    {
      heading: 'Every letter is read',
      body: [
        'A person on our team reads every letter and takes out names and identifying details before anything is shared.',
        'The site flags letters with words that suggest someone may be at risk, so we read those first. Photo and PDF letters are checked when a person reads them. A flag is not a punishment. It only means we read the letter sooner.',
      ],
    },
    {
      heading: 'If a letter suggests someone may be at risk',
      body: [
        'As soon as we can, we tell the club\'s advisor or school contact, not the student. They know the student, and we may not. We share the letter, without guessing who wrote it, and the helplines on our helplines page.',
        'If we think someone is in immediate danger, we ask the advisor to call the local emergency number. We can get it wrong in both directions, so please do not rely on us. Reach out to someone you trust or a helpline.',
      ],
    },
    {
      heading: 'Directors and volunteers',
      body: [
        'We contact students under 18 only through official school, club advisor or organization channels. We never use personal DMs.',
        'Our meetings are online.',
      ],
    },
    {
      heading: 'Concerns',
      body: ['If you have a concern, contact Nikhilesh Suravarjjala. We reply as soon as we can.'],
    },
  ] as LegalSection[],
  contactEmail: 'hello@ilmha.org',
} as const;

// The /guide page. Source: the "Student Letter-Writing Guide" doc (Oct 20, 2026). Words are the doc's; don't paraphrase without checking with Nik.
export const guidePage = {
  heading: 'Student Letter-Writing Guide',
  intro:
    'Your letter goes to school boards, local leaders and lawmakers together with letters from other students, so it carries more weight. Here\'s how to write one.',
  updated: 'November 22, 2026',
  writeCta: 'Write a letter',
  bottomLine: {
    heading: 'Bottom line',
    points: [
      'Write about mental health: your experience, what would help at your school, or what you want leaders to change.',
      'Be specific and honest, and keep it under a page. Our team takes names off before any letter is sent.',
    ],
    submitBefore: 'Submit through your club at',
    submitLink: 'ilmha.org',
    submitAfter: '. 988 is there any time.',
  },
  topics: {
    heading: 'What to write about',
    points: ['Your own experience with mental health', 'What would help at your school', 'What you want leaders to change'],
    note: 'Pick one or mix them. There\'s no wrong topic as long as it\'s about mental health.',
  },
  tips: {
    heading: 'Tips',
    points: [
      { lead: 'Be specific.', text: 'One real example beats a general statement.' },
      { lead: 'Be honest.', text: 'Write how you actually feel, in your own words.' },
      { lead: 'Keep it under a page.', text: 'Short letters get read.' },
      { lead: 'You can stay anonymous.', text: 'Our team takes names off before any letter is sent.' },
    ],
  },
  sample: {
    heading: 'Sample letter',
    note: 'This is only a sample. Please write your own.',
    salutation: 'Dear School Board Members,',
    paragraphs: [
      'I am a high school student, and I want to share what stress looks like at my school. During finals week, many students stay up most of the night and skip meals to keep up. Most of us are not sure where to go when it gets to be too much.',
      'It would help to have a quiet place on campus where students can talk to a counselor without an appointment. It would also help if big tests were spread out so they do not all land in the same week.',
      'Please consider these changes. Small steps like these would make it easier for students to ask for help.',
    ],
    signoff: 'Sincerely,',
    signature: 'A student',
  },
  submit: {
    heading: 'How to submit',
    intro: 'Submit through your club at',
    link: 'ilmha.org',
    after: 'in either of two ways:',
    points: ['Type your letter online', 'Handwrite it and send a photo'],
  },
  struggling: {
    heading: 'If you\'re struggling',
    body: 'If you\'re going through a hard time, 988 is there for you, any time. In an emergency, call 911.',
  },
  questions: {
    heading: 'Questions?',
    body: 'Ask your club leader, or email us.',
    emailLabel: 'Email:',
    email: 'hello@ilmha.org',
  },
};
