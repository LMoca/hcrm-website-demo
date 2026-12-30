/**
 * The Studio in HCRM's own look (tailwind.config.ts): a deep-navy top bar like the site's footer and dark bands,
 * HCRM navy for actions, the cyan of the logo for focus and the "live" state, the site's sage for success and its
 * signal orange for warnings (the same tones the site uses for falling and rising risk). Fraunces headings,
 * Instrument Sans text, the same Google Fonts the site loads.
 */
import { buildLegacyTheme, type StudioTheme } from 'sanity';

export const INK = '#0b1b2b';
export const NAVY = '#0b4a8b';
export const CYAN = '#00a4e4';
export const PAPER = '#f6f4ee';
export const NAVY_DEEP = '#06274a';
export const NAVY_NIGHT = '#041a33';
export const CYAN_SOFT = '#ddf2fb';
export const SAGE = '#2e8b6a';
export const SIGNAL = '#d9532f';
export const FONT_TEXT = "'Instrument Sans', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
export const FONT_HEADING = "'Fraunces', Georgia, serif";
export const FONT_MONO = "'JetBrains Mono', ui-monospace, monospace";

const base = buildLegacyTheme({
  '--font-family-base': FONT_TEXT,
  '--black': INK,
  '--white': '#ffffff',
  '--gray-base': INK,
  '--gray': '#6a7787',
  '--component-bg': '#fdfcf9',
  '--component-text-color': INK,
  '--brand-primary': NAVY,
  '--default-button-color': '#6a7787',
  '--default-button-primary-color': NAVY,
  // Publish uses the "positive" tone: HCRM navy, like the site's main buttons
  '--default-button-success-color': NAVY,
  '--default-button-warning-color': '#b5461f',
  '--default-button-danger-color': '#b42318',
  '--focus-color': CYAN,
  // HCRM's deep navy top bar with white text (the site's footer and dark bands)
  '--main-navigation-color': NAVY_DEEP,
  '--main-navigation-color--inverted': '#ffffff',
  '--state-info-color': NAVY,
  '--state-success-color': SAGE,
  '--state-warning-color': '#b5461f',
  '--state-danger-color': '#b42318',
});

type Fonts = Record<string, { family: string } | undefined>;
// headings in Sanity's own screens stay in the text face: Fraunces is kept for the Home screen's big headline
const withFamilies = (fonts: Fonts | undefined) =>
  fonts && { ...fonts, heading: fonts.heading && { ...fonts.heading, family: FONT_TEXT }, label: fonts.label && { ...fonts.label, family: FONT_TEXT }, text: fonts.text && { ...fonts.text, family: FONT_TEXT } };

export const theme = {
  ...base,
  fonts: withFamilies(base.fonts as unknown as Fonts),
  ...(base.v2 ? { v2: { ...base.v2, font: withFamilies(base.v2.font as unknown as Fonts) } } : {}),
} as unknown as StudioTheme;

/** The site's fonts for the Studio (injected once by the Home plugin's layout). */
export const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&family=Instrument+Sans:wght@400..700&family=JetBrains+Mono:wght@400;500&display=swap');`;
