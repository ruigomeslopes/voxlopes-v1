import {createLucideIcon, type LucideIcon} from 'lucide-react';

// Brand icons not shipped in lucide-react core — built via createLucideIcon
// so they are fully compatible with LucideIcon (same ref, props, className API).
// SVG paths are the canonical 24×24 brand marks.
const Linkedin = createLucideIcon('Linkedin', [
  ['path', {d: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z', key: 'li1'}],
  ['rect', {width: '4', height: '12', x: '2', y: '9', key: 'li2'}],
  ['circle', {cx: '4', cy: '4', r: '2', key: 'li3'}]
]);

const Twitter = createLucideIcon('Twitter', [
  [
    'path',
    {
      d: 'M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.737-8.835L1.254 2.25H8.08l4.253 5.622ZM17.083 20.25h1.833L6.992 4.126H5.025Z',
      fill: 'currentColor',
      stroke: 'none',
      key: 'tw1'
    }
  ]
]);

const Github = createLucideIcon('Github', [
  [
    'path',
    {
      d: 'M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4',
      key: 'gh1'
    }
  ],
  ['path', {d: 'M9 18c-4.51 2-5-2-7-2', key: 'gh2'}]
]);

const Instagram = createLucideIcon('Instagram', [
  ['rect', {width: '20', height: '20', x: '2', y: '2', rx: '5', ry: '5', key: 'ig1'}],
  ['path', {d: 'M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z', key: 'ig2'}],
  ['line', {x1: '17.5', x2: '17.51', y1: '6.5', y2: '6.5', key: 'ig3'}]
]);

export type SocialLink = {
  id: string;
  icon: LucideIcon;
  labelKey: string; // key under Contact.socials
  href: string;
};

// TODO: replace placeholder hrefs with Rui's real profiles.
export const SOCIAL_LINKS: SocialLink[] = [
  {id: 'linkedin', icon: Linkedin, labelKey: 'linkedin', href: 'https://www.linkedin.com/in/PLACEHOLDER'},
  {id: 'twitter', icon: Twitter, labelKey: 'twitter', href: 'https://x.com/PLACEHOLDER'},
  {id: 'github', icon: Github, labelKey: 'github', href: 'https://github.com/PLACEHOLDER'},
  {id: 'instagram', icon: Instagram, labelKey: 'instagram', href: 'https://www.instagram.com/G0al_rush'}
];

// Publicly displayed address (the server recipient is the CONTACT_TO_EMAIL env var).
export const DISPLAY_EMAIL = 'voxlopes@proton.me';
