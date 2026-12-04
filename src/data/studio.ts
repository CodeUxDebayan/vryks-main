/**
 * Studio facts, taken from vryks.com. Every scene that names a client, a
 * project, a person or a number reads it from here, so nothing on the page is
 * invented. Add real testimonials to `QUOTES` once clients sign them off.
 */

export const STUDIO = {
  name: 'VRYKS',
  legal: 'VRYKS Media LLP',
  city: 'Kolkata',
  country: 'India',
  founded: 2026,
  email: 'contact@vryks.com',
  linkedin: 'https://www.linkedin.com/company/vryks/',
  replyWithin: '24 hours',
} as const;

export const FOUNDERS = [
  { name: 'Sagnik Dutta', role: 'Co-founder, CEO & Marketing', linkedin: 'https://www.linkedin.com/in/sagnik-dutta-524720250/' },
  { name: 'Debayan Mukherjee', role: 'Co-founder, CTO & Technology', linkedin: 'https://www.linkedin.com/in/dev-web3000/' },
  { name: 'Ishan Mitra', role: 'Co-founder, CDO & Creative', linkedin: 'https://www.linkedin.com/in/ishan-mitra-279385272/' },
] as const;

export const DISCIPLINES = [
  { name: 'Brand systems', short: 'Positioning, messaging, voice' },
  { name: 'Design & identity', short: 'Logotype, type, motion language' },
  { name: 'Digital products', short: 'Web apps, SaaS, portals, commerce' },
  { name: 'AI systems', short: 'Agents, automation, LLM integration' },
  { name: 'Content & production', short: 'Photography, scripts, campaigns' },
  { name: 'Growth', short: 'Paid, SEO, email, creators' },
] as const;

/** What the studio sells, as the nav's services drawer lists it; `pillar` is the pillar chapter it opens (0 Marketing, 1 Technology, 2 Design, 3 Production). */
export const SERVICES = [
  { name: 'Website', short: 'Sites, apps and funnels built to convert', pillar: 1 },
  { name: 'Marketing', short: 'Performance creative, social and growth', pillar: 0 },
  { name: 'Scripting', short: 'Scripts for films, reels and campaigns', pillar: 3 },
  { name: 'Design', short: 'Interfaces, systems and motion', pillar: 2 },
  { name: 'Production', short: 'Films, shoots and reels', pillar: 3 },
  { name: 'Art direction', short: 'Identity and campaigns with a point of view', pillar: 2 },
] as const;

export interface Project {
  client: string;
  /** What we made, in the studio's words. */
  scope: string;
  sector: string;
  year: string;
  url: string;
  services: string[];
}

export const PROJECTS: Project[] = [
  { client: 'Realtrip', scope: 'Travel website and digital product', sector: 'Travel', year: '2026', url: 'https://realtrip.in', services: ['Strategy', 'UX', 'Web development'] },
  { client: 'Amata Jute Tea', scope: 'Tea brand and e-commerce presence', sector: 'Food & drink', year: '2026', url: 'https://amatajutetea.com', services: ['Web development', 'Packaging', 'Digital'] },
  { client: 'Tales by Vivi', scope: 'Creative portfolio and digital presence', sector: 'Creative', year: '2026', url: 'https://talesbyvivi.com', services: ['Web development', 'Visual identity'] },
  { client: 'Ishan Mitra', scope: 'Personal brand and portfolio', sector: 'Personal brand', year: '2026', url: 'https://ishan.vryks.com', services: ['Design', 'Web development', 'Content'] },
  { client: 'Misus Refactories', scope: 'SaaS web application', sector: 'Industrial SaaS', year: '2026', url: 'https://misus-refactories-psi.vercel.app/', services: ['Engineering', 'UX', 'Digital product'] },
];

/** In-house products, listed on vryks.com as "Beyond client work, we build." */
export const IN_HOUSE = [
  { name: 'VRYKS Client Portal', status: 'In development', scope: 'Project management, handoff and messaging for clients', services: ['Next.js', 'Supabase', 'TypeScript'] },
  { name: 'Agency OS', status: 'In development', scope: 'Briefs, timelines and assets, AI-assisted throughout', services: ['Internal tool', 'AI'] },
] as const;

/**
 * Signed-off client quotes, in the order the cards are dealt. Empty until each
 * client approves their words. Add them like this and the table fills itself:
 *   { quote: 'What they said.', name: 'Their name', role: 'Founder, Realtrip' },
 */
export const QUOTES: { quote: string; name: string; role: string }[] = [];
