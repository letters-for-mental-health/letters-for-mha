import { CLUB_SIGNUP_FORM_URL } from './links.ts';
import { roundClosed } from '../lib/deadline.ts';

/**
 * Country pages. One entry = one route (/canada, /kenya): add a slug here and the page, sitemap line and SEO tags exist.
 * `name` must match the spelling in public/reach.json, which decides the status line.
 * Every field except slug-keyed name, flag, status and intro is optional; the page falls back when one is missing.
 * Letters cannot be listed per country yet: nlmha_letters is insert-only from the browser and has no country column.
 * See docs/country-route-template.md for what to collect from a partner before filling an entry.
 */
export type Resource = {
  name: string;
  /** One line: what it is and who it is for. */
  what: string;
  /** Digits as people dial them (display text). `tel` is the dialable form. */
  phone?: string;
  tel?: string;
  url?: string;
  /** Official page where the number was confirmed. Required. */
  source: string;
  /** false = not confirmed from an official source: kept here as a TODO, never rendered. */
  verified: boolean;
};

/** A short text block for a country page, in the same style as the Perspectives and Support sections. Parts render in this order. */
export type Block = {
  heading: string;
  /** Language tag when the block is not in English (e.g. 'de'), for screen readers and translation tools. */
  lang?: string;
  body?: string[];
  /** Short bullets. Text before the first ": " is shown bold, as a lead-in. */
  bullets?: string[];
  /** Small print under the block, e.g. a source: `text`, then `link` inline. */
  note?: { text: string; link: { label: string; href: string } };
  /** Buttons under the block. A path starting with / stays inside the site. */
  links?: { label: string; href: string; ghost?: boolean }[];
  /** true = render after the Support section; default is before Perspectives. */
  end?: boolean;
};

export type Country = {
  name: string;
  flag: string;
  /** draft: noindex, left out of sitemap.xml, no live badge. live: indexed and in the sitemap. */
  status: 'draft' | 'live';
  /** 2 to 3 sentences. */
  intro: string;
  /** heading: replaces "Our partner" when the organization has not approved that wording. */
  partner?: { name: string; url?: string; credit?: string; heading?: string };
  /** First name + last initial only, e.g. "Priya S." */
  director?: string;
  /** 6-digit hex. Missing or low-contrast colors fall back to the LMHA default. logo: path under public/countries/<slug>/ */
  theme?: { primary?: string; secondary?: string; accent?: string; logo?: string };
  resources?: Resource[];
  /** One line: why letters matter here. */
  why?: string;
  /** Rendered only when consent is true. */
  quote?: { text: string; by: string; consent: boolean };
  /** Optional extra text blocks (see Block). Countries without it render exactly as before. */
  blocks?: Block[];
  /** The page's second language: the national language, or the most spoken home language after English. Shown under the English name and intro.
   *  name is left out when it is spelled the same as in English. Each line needs a check by a native speaker (the country's director). */
  local?: { lang: string; name?: string; intro: string; dir?: 'rtl' };
};

/** Build flag from vite.config.ts. Undefined when vite.config itself imports this file (Node), which only needs names and status. */
const SHOW_DRAFTS = typeof __SHOW_DRAFTS__ !== 'undefined' && __SHOW_DRAFTS__;

/** Shown when a country has no verified local resource. */
export const GENERIC_RESOURCE: Resource = {
  name: 'Find a Helpline',
  what: 'A directory of free, confidential helplines in most countries.',
  url: 'https://findahelpline.com',
  source: 'https://findahelpline.com',
  verified: true,
};

export const countries: Record<string, Country> = {
  canada: {
    name: 'Canada',
    flag: '🇨🇦',
    status: 'live',
    local: { lang: 'fr', intro: 'Ce que les élèves du Canada veulent que leurs écoles, leurs communautés et leurs gouvernements comprennent sur la santé mentale.' }, // French, official language
    intro: 'What students in Canada want their schools, communities and governments to understand about mental health.',
    resources: [
      {
        name: '9-8-8 Suicide Crisis Helpline',
        what: 'Free, confidential support by call or text, 24/7.',
        phone: '9-8-8',
        tel: '988',
        url: 'https://988.ca',
        source: 'https://988.ca',
        verified: true,
      },
      {
        name: 'Kids Help Phone',
        what: 'Support for young people by phone or text, 24/7.',
        phone: '1-800-668-6868 or text CONNECT to 686868',
        tel: '18006686868',
        url: 'https://kidshelpphone.ca',
        source: 'https://kidshelpphone.ca',
        verified: true,
      },
    ],
  },
  singapore: {
    name: 'Singapore',
    flag: '🇸🇬',
    status: 'draft', // TODO: director name and colors, then 'live'
    local: { lang: 'zh-Hans', name: '新加坡', intro: '关于心理健康，新加坡学生希望学校、社区和政府了解的事。' }, // Mandarin, most spoken home language after English (Census 2020)
    intro: 'What students in Singapore want their schools, communities and government to understand about mental health.',
    theme: {}, // TODO: primary, secondary, accent, logo from the partner
    resources: [
      {
        name: 'National mindline 1771',
        what: 'Singapore national mental health call line, round the clock. Also on WhatsApp at +65 6669 1771.',
        phone: '1771',
        tel: '1771',
        url: 'https://www.mindline.sg',
        source: 'https://www.moh.gov.sg/newsroom/national-mindline-1771-to-provide--round-the-clock-support-for-mental-health/',
        verified: true,
      },
      {
        name: 'Samaritans of Singapore (SOS)',
        what: '24-hour crisis and suicide prevention hotline.',
        phone: '1767',
        tel: '1767',
        url: 'https://www.sos.org.sg',
        source: 'https://olive.moe.edu.sg/olive/icare/useful-helplines/', // MOE page; sos.org.sg did not load when checked
        verified: true,
      },
      {
        // IMH retired its Mental Health Helpline (6389 2222) in June 2025; mindline 1771 replaced it. Do not list the old number.
        name: 'CHAT (Community Health Assessment Team)',
        what: 'Confidential mental health assessments for young people aged 16 to 30 living in Singapore, by walk-in or appointment.',
        url: 'https://www.nhghealth.com.sg/imh/chat',
        source: 'https://web.archive.org/web/20260713010010/https://www.nhghealth.com.sg/imh/chat/get-help', // official NHG/IMH page, archived Jul 13, 2026 (live page rate-limits checks)
        verified: true,
      },
    ],
  },
  kenya: {
    name: 'Kenya',
    flag: '🇰🇪',
    status: 'draft',
    local: { lang: 'sw', intro: 'Mambo ambayo wanafunzi nchini Kenya wanataka shule zao, jamii zao na serikali kuelewa kuhusu afya ya akili.' }, // Swahili, national language
    intro: 'What students in Kenya want their schools, communities and government to understand about mental health.',
    theme: {},
    resources: [
      {
        name: 'Kenya Red Cross toll-free line',
        what: 'Free Kenya Red Cross line, listed on its contact page.',
        phone: '1199',
        tel: '1199',
        url: 'https://www.redcross.or.ke',
        source: 'https://www.redcross.or.ke/?p=56',
        verified: true,
      },
      {
        name: 'Befrienders Kenya',
        what: 'Free, confidential emotional support by phone, SMS and WhatsApp.',
        url: 'https://befrienders.org/find-support-now/befrienders-kenya/',
        source: 'https://findahelpline.com/organizations/befrienders-kenya', // TODO: number and hours differ between listings; confirm with Befrienders Kenya
        verified: false,
      },
    ],
  },
  malaysia: {
    name: 'Malaysia',
    flag: '🇲🇾',
    status: 'draft',
    local: { lang: 'ms', intro: 'Apa yang pelajar di Malaysia mahu sekolah, komuniti dan kerajaan mereka faham tentang kesihatan mental.' }, // Malay, national language
    intro: 'What students in Malaysia want their schools, communities and government to understand about mental health.',
    // partner: added only after a written OK (recorded in the private lmha-ops repo). TODO: full name, url, credit line, director name, theme, logo
    theme: {},
    resources: [
      {
        name: 'Befrienders Kuala Lumpur',
        what: 'Free, confidential emotional support, 24 hours a day.',
        phone: '03-7627 2929',
        tel: '+60376272929',
        url: 'https://www.befrienders.org.my',
        source: 'https://www.befrienders.org.my', // site timed out when fetched; number matches findahelpline.com/organizations/befrienders-kuala-lumpur
        verified: true,
      },
    ],
  },
  india: {
    name: 'India',
    flag: '🇮🇳',
    status: 'draft', // TODO: partner reviews credit and wording, then 'live'
    local: { lang: 'hi', name: 'भारत', intro: 'मानसिक स्वास्थ्य के बारे में भारत के छात्र अपने स्कूलों, परिवारों और सरकार को क्या समझाना चाहते हैं।' }, // Hindi
    intro: 'What students in India want their schools, families and government to understand about mental health.',
    partner: SHOW_DRAFTS ? { name: 'Dear Future Me India', url: 'https://india.dearfutureme.ilmha.org' } : undefined, // no written OK yet: preview builds only (lmha-ops site/docs/partner-oks.md) // TODO: exact credit line, logo, colors and a reviewer from the partner
    theme: {},
    resources: [
      {
        name: 'Tele-MANAS',
        what: 'Free national tele-mental-health helpline run by the Ministry of Health and Family Welfare, with trained counsellors.',
        phone: '14416 or 1-800-891-4416',
        tel: '14416',
        url: 'https://telemanas.mohfw.gov.in',
        source: 'https://x.com/MoHFW_INDIA/status/1580838260095725568', // Ministry post gives both toll-free numbers; telemanas.mohfw.gov.in is script-only and shows no text
        verified: true,
      },
    ],
  },
  ireland: {
    name: 'Ireland',
    flag: '🇮🇪',
    status: 'draft',
    local: { lang: 'ga', name: 'Éire', intro: 'An rud ar bhfuil fonn ar dhaltaí in Éirinn go dtuigfeadh a scoileanna, a bpobail agus a rialtas faoi shláinte mheabhrach.' }, // Irish, national language; wording from ISSU, Dec 6, 2026
    // ISSU's written OK for the name and logo on this page: lmha-ops site/docs/partner-oks.md
    partner: { name: 'Irish Second-Level Students\u2019 Union (ISSU)', url: 'https://www.issu.ie', heading: 'Working with' },
    theme: { logo: 'issu-logo.png' }, // ISSU dark blue #1F2C70 is the ink colour in country-design/designs/ireland.tsx
    intro: 'What students in Ireland want their schools, communities and government to understand about mental health.',
    resources: [
      {
        name: 'Samaritans Ireland',
        what: 'Free listening service for anyone who needs to talk, day or night.',
        phone: '116 123',
        tel: '116123',
        url: 'https://www.samaritans.org/ireland/samaritans-ireland/',
        source: 'https://www.samaritans.org/ireland/samaritans-ireland/',
        verified: true,
      },
      {
        name: 'Pieta',
        what: 'Suicide and self-harm prevention charity with a crisis helpline, open 24 hours. Text HELP to 51444 (standard message rates apply).',
        phone: '1800 247 247',
        tel: '1800247247',
        url: 'https://www.pieta.ie',
        source: 'https://www.pieta.ie',
        verified: true,
      },
    ],
  },
  thailand: {
    name: 'Thailand',
    flag: '🇹🇭',
    status: 'draft',
    local: { lang: 'th', name: 'ประเทศไทย', intro: 'สิ่งที่นักเรียนในประเทศไทยอยากให้โรงเรียน ชุมชน และรัฐบาลเข้าใจเกี่ยวกับสุขภาพจิต' }, // Thai
    intro: 'What students in Thailand want their schools, communities and government to understand about mental health.',
    resources: [
      {
        name: 'Mental Health Hotline 1323',
        what: 'Free mental health counselling line of the Department of Mental Health, 24 hours a day. In Thai.',
        phone: '1323',
        tel: '1323',
        url: 'https://www.dmh.go.th',
        source: 'https://www.dmh.go.th',
        verified: true,
      },
    ],
  },
  pakistan: {
    name: 'Pakistan',
    flag: '🇵🇰',
    status: 'draft',
    local: { lang: 'ur', dir: 'rtl', name: 'پاکستان', intro: 'پاکستان کے طلبہ ذہنی صحت کے بارے میں اپنے اسکولوں، برادریوں اور حکومت کو کیا سمجھانا چاہتے ہیں۔' }, // Urdu, national language
    intro: 'What students in Pakistan want their schools, communities and government to understand about mental health.',
    resources: [
      {
        name: 'Umang',
        what: 'Mental health helpline in Urdu and English.',
        phone: '0311 7786264',
        tel: '+923117786264',
        url: 'https://www.umang.com.pk',
        source: 'https://www.umang.com.pk', // TODO: umang.com.pk did not load when fetched, and listings disagree on hours (24/7 vs weekday office hours); confirm directly
        verified: false,
      },
    ],
  },
  jordan: {
    name: 'Jordan',
    flag: '🇯🇴',
    status: 'draft',
    local: { lang: 'ar', dir: 'rtl', name: 'الأردن', intro: 'ما يريد طلاب الأردن أن تفهمه مدارسهم ومجتمعاتهم وحكومتهم عن الصحة النفسية.' }, // Arabic
    intro: 'What students in Jordan want their schools, communities and government to understand about mental health.',
    resources: [
      {
        name: 'JCPA Hotline',
        what: 'Free, confidential support by phone and text message.',
        phone: '+962 79 544 0416',
        tel: '+962795440416',
        source: 'https://findahelpline.com/countries/jo', // TODO: directory listing only; find JCPA official page and confirm hours before setting verified
        verified: false,
      },
      {
        name: '110 for Families and Children',
        what: 'Free helpline from the Jordan River Foundation for children and families, on safety and well-being.',
        phone: '110',
        tel: '110',
        url: 'https://www.jordanriver.jo/en/programs/jrf%E2%80%99s-child-safety-program',
        source: 'https://www.jordanriver.jo/en/media/news/zain-jo-renews-partnership-jrf-supporting-child-safety-initiatives', // Jordan River Foundation, checked Nov 23, 2026 (current hours not stated)
        verified: true,
      },
    ],
  },
  germany: {
    name: 'Germany',
    flag: '🇩🇪',
    status: 'draft',
    local: { lang: 'de', name: 'Deutschland', intro: 'Was Schüler und Studierende in Deutschland ihren Schulen, Gemeinden und der Regierung über psychische Gesundheit vermitteln möchten.' }, // German
    intro: 'What students in Germany want their schools, communities and government to understand about mental health.',
    blocks: [
      {
        // From the "Kurz auf Deutsch" box of the LMU one-pager (site PR 17), contact updated to hello@ilmha.org. A German speaker should read it before this page goes live.
        heading: 'Kurz auf Deutsch',
        lang: 'de',
        body: [
          'LMHA (International Letters for Mental Health Alliance) ist ein kostenloses Projekt von Studierenden. Studentische Gruppen schreiben kurze Briefe zur mentalen Gesundheit, und LMHA übergibt sie gesammelt an die Menschen, die Entscheidungen für Studierende treffen. Eine Fachschaft oder Studierendengruppe macht mit, indem eine Person aus dem Vorstand das zweiminütige Formular ausfüllt und die Mitglieder mindestens zwei Briefe schreiben. Auch anonyme Briefe sind willkommen. Alle Briefe werden vor der Übergabe geprüft, und Namen werden entfernt. Kontakt: hello@ilmha.org',
        ],
      },
    ],
    resources: [
      {
        name: 'TelefonSeelsorge',
        what: 'Free, anonymous listening service by phone, chat and email, day and night. In German.',
        phone: '0800 111 0 111 or 0800 111 0 222',
        tel: '08001110111',
        url: 'https://www.telefonseelsorge.de',
        source: 'https://www.telefonseelsorge.de',
        verified: true,
      },
      {
        name: 'Nummer gegen Kummer (children and youth)',
        what: 'Free, anonymous helpline for children and young people. In German.',
        phone: '116 111',
        tel: '116111',
        url: 'https://www.nummergegenkummer.de',
        source: 'https://www.nummergegenkummer.de',
        verified: true,
      },
    ],
  },
  palestine: {
    name: 'Palestine',
    flag: '🇵🇸',
    status: 'draft',
    local: { lang: 'ar', dir: 'rtl', name: 'فلسطين', intro: 'ما يريد طلاب فلسطين أن تفهمه مدارسهم ومجتمعاتهم وحكومتهم عن الصحة النفسية.' }, // Arabic
    intro: 'What students in Palestine want their schools, communities and government to understand about mental health.',
    resources: [
      {
        name: 'Sawa helpline 121',
        what: 'Free helpline of the Sawa organization for children and young people, including those facing violence, abuse or neglect.',
        phone: '121',
        tel: '121',
        url: 'https://sawa.ps/en/',
        source: 'https://sawa.ps/en/page/about-us', // states Sawa obtained the free line number 121 in 2006
        verified: true,
      },
    ],
  },
  australia: {
    name: 'Australia',
    flag: '🇦🇺',
    status: 'draft', // In conversation only, nothing confirmed. Stays a draft until an Australian organization reviews it and says go live in writing.
    local: { lang: 'zh-Hans', name: '澳大利亚', intro: '关于心理健康，澳大利亚学生希望学校、社区和政府了解的事。' }, // Mandarin, most spoken home language after English (Census 2021)
    intro:
      'The International Letters for Mental Health Alliance (LMHA) is a free, student-run project where students write anonymous letters about mental health. Letters can be typed or a photo of a handwritten letter, and they are delivered together.',
    // Hidden partner slot: add only after an Australian organization confirms in writing, with its exact credit line.
    // partner: { name: '', url: '', credit: '' },
    // director: '', // first name + last initial, written OK from the director
    // theme: {}, // primary, secondary, accent, logo from the partner
    blocks: [
      {
        heading: 'What young Australians are already asking for',
        body: [
          'In 2026, young Australians wrote speeches about the issues shaping their future. On health and wellbeing, these were the main themes, summarized in our own words. They come from young people who chose to take part, not a sample of all young Australians.',
        ],
        bullets: [
          'Mental health was a top-five issue: 66 of 662 speeches (10%) raised it, and 118 covered health and wellbeing overall.',
          'Care that costs less and comes sooner: shorter waits for psychologists, more subsidized sessions, and more funding for youth services such as Headspace.',
          'More help at school: more counselors and psychologists, minimum wellbeing standards, and early mental health education.',
          'Help beyond the cities: services for regional, rural and remote communities, including mobile ones.',
          'Belonging and safety: places for young people to connect, action on loneliness, anonymous ways to report bullying, and support alongside online safety rules.',
          'A say in the design: young people want to help shape youth mental health services, and to hear what happens after they speak up.',
        ],
        note: {
          text: 'Source:',
          link: {
            label: 'Raise Our Voice Australia, 2026 campaign report (public)',
            href: 'https://static1.squarespace.com/static/5f5740717a79a6713d7a1cbc/t/6acbd5990410a720b5e23cce/1791743385688/Raise+Our+Voice+-+Campaign+Report_FINAL+DIGITAL.pdf',
          },
        },
      },
      {
        heading: 'How a student or youth group can take part',
        bullets: [
          'Join as a club: a short form signs up your group. It is free, and you can leave at any time.',
          'Write letters: members type a letter or send a photo of a handwritten one. Letters can be anonymous.',
          'Aim for 2 or more: we ask each group for at least 2 letters. Fewer is fine.',
          roundClosed()
            ? 'Our first round of letters closed on Monday, November 30. You can still write, and new letters go into the next round.'
            : 'Last day: Monday, November 30 is the last day for letters in this round.',
        ],
        links: [
          { label: 'Sign up your club', href: CLUB_SIGNUP_FORM_URL },
        ],
      },
      {
        heading: 'What happens to the letters',
        body: [
          'Letters from Australia go into our international collection. They are not sent to MPs or ministers.',
          'Where they should go from there is something we want to work out together with Australian partners. We cannot promise any outcome.',
        ],
      },
      {
        heading: 'Lead outreach in your state or territory',
        body: [
          'We are looking for a Director of Country Outreach for a state or territory outside Victoria. It is a volunteer role of about one hour a week for one academic year. Directors do not collect or read letters.',
        ],
        links: [{ label: 'Director of Country Outreach form', href: 'https://forms.gle/dWm1nF95JB57AYm69' }],
      },
      {
        heading: 'Safety and privacy',
        end: true,
        body: ['This site is not monitored for emergencies. Read how we handle letters that worry us, and what happens to a letter you send.'],
        links: [
          { label: 'Safety policy', href: '/safety', ghost: true },
          { label: 'Privacy', href: '/privacy', ghost: true },
        ],
      },
    ],
    resources: [
      {
        name: 'Kids Helpline',
        what: 'Free, confidential phone and online counseling for young people aged 5 to 25, any time.',
        phone: '1800 55 1800',
        tel: '1800551800',
        url: 'https://kidshelpline.com.au',
        source: 'https://kidshelpline.com.au', // checked 2026-11-17: number, ages 5 to 25 and 24/7 on the home page
        verified: true,
      },
      {
        name: 'Lifeline',
        what: 'Free crisis support, any time. You can also text 0477 13 11 14.',
        phone: '13 11 14',
        tel: '131114',
        url: 'https://www.lifeline.org.au',
        source: 'https://www.lifeline.org.au/get-help/', // checked 2026-11-17: call 13 11 14, text 0477 13 11 14
        verified: true,
      },
      {
        name: 'Emergency (Triple Zero)',
        what: 'If life is in danger, call 000 for police, fire or ambulance.',
        phone: '000',
        tel: '000',
        source: 'https://www.lifeline.org.au/get-help/', // checked 2026-11-17: "If life is in danger, call Triple Zero (000)"
        verified: true,
      },
      {
        name: 'Find a Helpline: Australia',
        what: 'A directory of free, confidential helplines in Australia.',
        url: 'https://findahelpline.com/countries/au',
        source: 'https://findahelpline.com/countries/au', // checked 2026-11-17
        verified: true,
      },
    ],
  },
  england: {
    name: 'England',
    flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    status: 'draft',
    local: { lang: 'pl', name: 'Anglia', intro: 'Co uczniowie w Anglii chcą, aby ich szkoły, społeczności i władze zrozumiały w sprawie zdrowia psychicznego.' }, // Polish, most spoken main language after English (Census 2021)
    intro: 'What students in England want their schools, communities and governments to understand about mental health. We are working toward one student director for England.',
    resources: [
      {
        name: 'Samaritans',
        what: 'Free listening service for anyone who needs to talk, day or night.',
        phone: '116 123',
        tel: '116123',
        url: 'https://www.samaritans.org',
        source: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/', // checked 2026-11-23: "116 123", open 24 hours a day, free
        verified: true,
      },
      {
        name: 'Shout',
        what: 'Free, confidential text support, 24/7. Text SHOUT to 85258.',
        phone: '85258',
        tel: '85258',
        url: 'https://giveusashout.org',
        source: 'https://giveusashout.org/get-help/', // checked 2026-11-23: text "Shout" to 85258, free, 24/7
        verified: true,
      },
      {
        name: 'Childline',
        what: 'Free, confidential support, day or night, for anyone under 19 in the UK.',
        phone: '0800 1111',
        tel: '08001111',
        url: 'https://www.childline.org.uk',
        source: 'https://111.wales.nhs.uk/localservices/viewlocalservice.aspx?id=699', // NHS 111 Wales, checked 2026-11-23 (childline.org.uk blocks automated checks)
        verified: true,
      },
    ],
  },
  scotland: {
    name: 'Scotland',
    flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
    status: 'draft',
    local: { lang: 'gd', name: 'Alba', intro: 'Na tha sgoilearan ann an Alba airson gun tuig na sgoiltean, na coimhearsnachdan agus na riaghaltasan aca mu shlàinte-inntinn.' }, // Scottish Gaelic, official language
    intro: 'What students in Scotland want their schools, communities and governments to understand about mental health. We are working toward one student director for Scotland.',
    resources: [
      {
        name: 'Samaritans',
        what: 'Free listening service for anyone who needs to talk, day or night.',
        phone: '116 123',
        tel: '116123',
        url: 'https://www.samaritans.org',
        source: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/', // checked 2026-11-23: "116 123", open 24 hours a day, free
        verified: true,
      },
      {
        name: 'Shout',
        what: 'Free, confidential text support, 24/7. Text SHOUT to 85258.',
        phone: '85258',
        tel: '85258',
        url: 'https://giveusashout.org',
        source: 'https://giveusashout.org/get-help/', // checked 2026-11-23: text "Shout" to 85258, free, 24/7
        verified: true,
      },
      {
        name: 'Breathing Space',
        what: 'Free, confidential phone and webchat service for anyone in Scotland aged over 16 who is feeling low or anxious. Phone line open 6pm to 2am Monday to Thursday, and from 6pm Friday to 6am Monday. Outside those hours, Samaritans on 116 123 is open 24 hours.',
        phone: '0800 83 85 87',
        tel: '0800838587',
        url: 'https://breathingspace.scot',
        source: 'https://www.nhshighland.scot.nhs.uk/signposts/mental-health-and-wellbeing/breathing-space/', // NHS Highland, checked 2026-11-23
        verified: true,
      },
    ],
  },
  wales: {
    name: 'Wales',
    flag: '🏴󠁧󠁢󠁷󠁬󠁳󠁿',
    status: 'draft',
    local: { lang: 'cy', name: 'Cymru', intro: 'Beth mae myfyrwyr yng Nghymru eisiau i’w hysgolion, eu cymunedau a’u llywodraethau ei ddeall am iechyd meddwl.' }, // Welsh, official language
    intro: 'What students in Wales want their schools, communities and governments to understand about mental health. We are working toward one student director for Wales.',
    resources: [
      {
        name: 'Samaritans',
        what: 'Free listening service for anyone who needs to talk, day or night.',
        phone: '116 123',
        tel: '116123',
        url: 'https://www.samaritans.org',
        source: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/', // checked 2026-11-23: "116 123", open 24 hours a day, free
        verified: true,
      },
      {
        name: 'Shout',
        what: 'Free, confidential text support, 24/7. Text SHOUT to 85258.',
        phone: '85258',
        tel: '85258',
        url: 'https://giveusashout.org',
        source: 'https://giveusashout.org/get-help/', // checked 2026-11-23: text "Shout" to 85258, free, 24/7
        verified: true,
      },
      {
        name: 'Childline',
        what: 'Free, confidential support, day or night, for anyone under 19 in the UK.',
        phone: '0800 1111',
        tel: '08001111',
        url: 'https://www.childline.org.uk',
        source: 'https://111.wales.nhs.uk/localservices/viewlocalservice.aspx?id=699', // NHS 111 Wales, checked 2026-11-23 (childline.org.uk blocks automated checks)
        verified: true,
      },
    ],
  },
  'northern-ireland': {
    name: 'Northern Ireland',
    flag: '🇬🇧',
    status: 'draft',
    local: { lang: 'pl', name: 'Irlandia Północna', intro: 'Co uczniowie w Irlandii Północnej chcą, aby ich szkoły, społeczności i władze zrozumiały w sprawie zdrowia psychicznego.' }, // Polish, most spoken main language after English (Census 2021); neutral between Irish and Ulster Scots
    intro: 'What students in Northern Ireland want their schools, communities and governments to understand about mental health. We are working toward one student director for Northern Ireland.',
    resources: [
      {
        name: 'Samaritans',
        what: 'Free listening service for anyone who needs to talk, day or night.',
        phone: '116 123',
        tel: '116123',
        url: 'https://www.samaritans.org',
        source: 'https://www.samaritans.org/how-we-can-help/contact-samaritan/', // checked 2026-11-23: "116 123", open 24 hours a day, free
        verified: true,
      },
      {
        name: 'Shout',
        what: 'Free, confidential text support, 24/7. Text SHOUT to 85258.',
        phone: '85258',
        tel: '85258',
        url: 'https://giveusashout.org',
        source: 'https://giveusashout.org/get-help/', // checked 2026-11-23: text "Shout" to 85258, free, 24/7
        verified: true,
      },
      {
        name: 'Lifeline',
        what: 'Free, confidential crisis helpline for people in Northern Ireland, open 24 hours every day.',
        phone: '0808 808 8000',
        tel: '08088088000',
        url: 'https://www.lifelinehelpline.info',
        source: 'https://www.nidirect.gov.uk/articles/mental-health-emergency-if-youre-crisis-or-despair', // nidirect (NI government), checked 2026-11-23
        verified: true,
      },
    ],
  },
  philippines: {
    name: 'Philippines',
    flag: '🇵🇭',
    status: 'draft',
    local: { lang: 'fil', name: 'Pilipinas', intro: 'Ang nais ng mga mag-aaral sa Pilipinas na maunawaan ng kanilang mga paaralan, komunidad at pamahalaan tungkol sa kalusugang pangkaisipan.' }, // Filipino, national language
    intro: 'What students in the Philippines want their schools, communities and governments to understand about mental health. A student has agreed to lead our outreach there.',
    resources: [
      {
        name: 'NCMH Crisis Hotline',
        what: 'National Center for Mental Health crisis line, open 24 hours, for anyone in the Philippines.',
        phone: '1553',
        tel: '1553',
        url: 'https://ncmh.gov.ph',
        source: 'https://pia.gov.ph/news/luzon/doh-mental-health-programs-crisis-hotlines-available-this-undas/', // Philippine Information Agency (government), checked via archive Oct 28, 2025
        verified: true,
      },
    ],
  },
};
