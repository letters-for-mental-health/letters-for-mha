// Co-founders and fixed executives shown on the About page. Other executives, directors and
// coordinators come live from nlmha_people_public (src/features/team/useTeam.ts, lmha-ops site/docs/team-data.md).
// useTeam lists the executives below first, then live executives with a different name.
//
// Shape
//   Person = {
//     name: string            // display name
//     role: string            // one short line, e.g. "Co-founder", "Director, Outreach"
//     photo?: string          // imported image (see co-founders) or a /public path; omit for initials
//     photoPosition?: string  // CSS object-position for the crop, e.g. '50% 30%' (default center)
//     bio?: string            // co-founders/executives only; 1–3 sentences
//     focus?: string[]        // directors: what they work on, e.g. ['Outreach']; becomes a filter chip
//     region?: string         // directors: e.g. 'West'; becomes a filter chip
//     school?: string         // directors: shown under the name with the region. Never a grade.
//   }
//
// Photos: put files in src/assets/team/ and import them like the co-founders below.
// Any aspect ratio works; cards crop to 4:5. Set photoPosition if the face gets cut off.

import tanviPhoto from '../assets/team/Tanvi_Professional.jpeg';
import nikhileshPhoto from '../assets/team/Nikhilesh_Professional.jpeg';
import arnavPhoto from '../assets/team/Arnav_Professional.jpg';

export type Person = {
  name: string;
  role: string;
  photo?: string;
  photoPosition?: string;
  bio?: string;
  focus?: string[];
  region?: string;
  school?: string;
};

export const cofounders: Person[] = [
  {
    name: 'Nikhilesh Suravarjjala',
    role: 'Founder',
    photo: nikhileshPhoto,
    photoPosition: '50% 30%',
    bio: 'Founder of the International Letters for Mental Health Alliance and co-founder of Dear Future Me.',
  },
  {
    name: 'Tanvi Bharadwaj',
    role: 'Co-founder',
    photo: tanviPhoto,
    photoPosition: '50% 45%',
    bio: 'Co-founder of Dear Future Me and the International Letters for Mental Health Alliance.',
  },
];

export const executives: Person[] = [
  {
    name: 'Arnav Kakani',
    role: 'Chief Technology Officer',
    photo: arnavPhoto,
    photoPosition: '50% 45%',
    bio: 'Builds the tech behind Dear Future Me, including the Swift app and backend for DFM Voice. Also does AI research and co-founded DebateSim and the AeroHacks hackathon.',
  },
];
