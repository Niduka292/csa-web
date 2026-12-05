/**
 * Animation Preset Library.
 * A preset = composition of reusable layers (src/effects/layerLibrary.js) + palette + ambient glow + defaults.
 * Presets are independent from calendar events; events only reference a presetId.
 */

export const TARGET_PAGE_OPTIONS = [
  { id: 'all', label: 'All Pages' },
  { id: 'home', label: 'Home & Vision' },
  { id: 'events', label: 'Event Gallery' },
  { id: 'bearers', label: 'Office Bearers' },
  { id: 'contact', label: 'Contact Section' },
];

export const DEFAULT_ANIMATION_SETTINGS = {
  speed: 'calm', // 'calm' | 'normal' | 'lively'
  intensity: 'subtle', // 'subtle' | 'balanced' | 'festive'
  density: 'low', // 'low' | 'medium' | 'high'
  mobileBehavior: 'reduced', // 'auto' | 'reduced' | 'disabled'
  showGreetingPill: true,
  respectReducedMotion: true,
};

export const PRESET_GROUPS = [
  'Buddhist',
  'Sri Lankan Cultural',
  'Hindu',
  'Islamic',
  'Christian',
  'International',
  'General',
];

const S = (speed, intensity, density) => ({ speed, intensity, density });

export const ANIMATION_PRESETS = [
  // ------------------------------------------------------------------ Buddhist
  {
    id: 'vesak_lanterns', group: 'Buddhist', name: 'Vesak Lanterns & Light Rays',
    tagline: 'Floating star lanterns, soft rays and glowing motes',
    description: 'Rising Vesak star-lanterns with flickering light, gentle rays from above and warm floating particles.',
    accentColor: '#fbbf24', ambientGlow: { color: 'rgba(251,191,36,0.12)', position: 'top-center' },
    layers: ['light_rays', 'vesak_lanterns', 'bokeh_lights', 'rising_embers'],
    palette: ['#fbbf24', '#f59e0b', '#fde68a', '#fb7185', '#38bdf8'], defaultSettings: S('calm', 'balanced', 'medium'),
  },
  {
    id: 'poson_serenity', group: 'Buddhist', name: 'Poson Golden Lights & Lotus',
    tagline: 'Golden paper lanterns, lotus petals, temple glow',
    description: 'Peaceful golden lanterns and drifting lotus petals over a warm temple-style glow from below.',
    accentColor: '#fde68a', ambientGlow: { color: 'rgba(253,230,138,0.12)', position: 'bottom-center' },
    layers: ['poson_lanterns', 'lotus_petals', 'moon_motes'],
    palette: ['#fde68a', '#fef3c7', '#fbbf24', '#fbcfe8'], defaultSettings: S('calm', 'subtle', 'low'),
  },
  {
    id: 'poya_moonlight', group: 'Buddhist', name: 'Full Moon Poya Serenity',
    tagline: 'Calm moon halo, faint lotus petals',
    description: 'Minimal moonlight halo with subtle lotus petals and slow peaceful motes for every Poya day.',
    accentColor: '#fef3c7', ambientGlow: { color: 'rgba(254,249,195,0.15)', position: 'top-right', moon: true },
    layers: ['moon_motes', 'lotus_petals'],
    palette: ['#fef9c3', '#fde68a', '#fdf2f8', '#fbcfe8'], defaultSettings: S('calm', 'subtle', 'low'),
  },
  {
    id: 'esala_ornaments', group: 'Buddhist', name: 'Esala Perahera Ornaments',
    tagline: 'Hanging Kandyan pendants in gold and maroon',
    description: 'Elegant hanging gold pendants with tassels, drifting petals and warm embers inspired by the Esala Perahera.',
    accentColor: '#fbbf24', ambientGlow: { color: 'rgba(185,28,28,0.10)', position: 'top-center' },
    layers: ['hanging_ornaments', 'petals', 'rising_embers'],
    palette: ['#fbbf24', '#b91c1c', '#fde68a', '#f59e0b'], defaultSettings: S('calm', 'balanced', 'medium'),
  },

  // ------------------------------------------------------------------ Sri Lankan cultural
  {
    id: 'avurudu_festive', group: 'Sri Lankan Cultural', name: 'Sinhala & Tamil New Year (Avurudu)',
    tagline: 'Erabadu blooms, raban motifs, colourful confetti',
    description: 'Falling erabadu flowers, spinning raban-inspired motifs, festive confetti and oil-lamp embers.',
    accentColor: '#fb923c', ambientGlow: { color: 'rgba(251,146,60,0.10)', position: 'top-right' },
    layers: ['erabadu_flowers', 'raban_motifs', 'confetti', 'rising_embers'],
    palette: ['#ef4444', '#f97316', '#facc15', '#fb923c', '#fde047'], defaultSettings: S('calm', 'balanced', 'medium'),
  },
  {
    id: 'thai_pongal_harvest', group: 'Sri Lankan Cultural', name: 'Thai Pongal Harvest',
    tagline: 'Overflowing Pongal pots, sugarcane, golden grain',
    description: 'Steaming Pongal pots with foaming milk, swaying sugarcane stalks at the edges and drifting paddy grains.',
    accentColor: '#f59e0b', ambientGlow: { color: 'rgba(251,191,36,0.11)', position: 'top-left' },
    layers: ['sugarcane', 'pongal_pots', 'grains', 'rising_embers'],
    palette: ['#7c3aed', '#16a34a', '#fbbf24', '#f59e0b', '#fef08a'], defaultSettings: S('calm', 'balanced', 'medium'),
  },
  {
    id: 'independence_national', group: 'Sri Lankan Cultural', name: 'Independence Day Bunting',
    tagline: 'National-colour bunting, ribbons and sparkle',
    description: 'Maroon, gold, saffron and green pennant bunting across the top with respectful ribbons and sparkle.',
    accentColor: '#f59e0b', ambientGlow: null,
    layers: ['flag_bunting', 'national_ribbons', 'stardust'],
    palette: ['#8d153a', '#ffbe29', '#eb7400', '#00534e', '#fde68a'], defaultSettings: S('calm', 'subtle', 'medium'),
  },
  {
    id: 'may_day_solidarity', group: 'Sri Lankan Cultural', name: 'May Day Red & Gold',
    tagline: 'Subtle red and golden ribbons',
    description: 'Understated red and gold ribbons with faint golden sparkle.',
    accentColor: '#ef4444', ambientGlow: null,
    layers: ['national_ribbons', 'stardust'],
    palette: ['#dc2626', '#b91c1c', '#fbbf24', '#fde68a'], defaultSettings: S('calm', 'subtle', 'low'),
  },

  // ------------------------------------------------------------------ Hindu
  {
    id: 'deepavali_lamps', group: 'Hindu', name: 'Deepavali Diyas & Rangoli',
    tagline: 'Glowing diyas, rotating rangoli, golden sparkle',
    description: 'Flickering clay diyas, slowly turning rangoli mandalas along the bottom and golden sparkles.',
    accentColor: '#fcd34d', ambientGlow: { color: 'rgba(245,158,11,0.12)', position: 'bottom-center' },
    layers: ['rangoli', 'diya_lamps', 'glow_stars', 'bokeh_lights'],
    palette: ['#fcd34d', '#ec4899', '#f97316', '#a855f7', '#fef3c7'], defaultSettings: S('calm', 'balanced', 'medium'),
  },
  {
    id: 'maha_shivaratri', group: 'Hindu', name: 'Maha Shivaratri Sacred Night',
    tagline: 'Lamp glow, indigo night and soft rays',
    description: 'Gentle lamp illumination under an indigo and gold night glow with soft rays and moonlit motes.',
    accentColor: '#f59e0b', ambientGlow: { color: 'rgba(99,102,241,0.10)', position: 'top-center' },
    layers: ['light_rays', 'diya_lamps', 'moon_motes'],
    palette: ['#c4b5fd', '#fcd34d', '#fbbf24', '#e0e7ff'], defaultSettings: S('calm', 'subtle', 'low'),
  },

  // ------------------------------------------------------------------ Islamic
  {
    id: 'ramadan_crescent', group: 'Islamic', name: 'Ramadan Crescent & Hanging Lanterns',
    tagline: 'Crescent moon, hanging fanous lanterns, floating stars',
    description: 'Swaying hanging lanterns under a golden crescent with softly twinkling floating stars.',
    accentColor: '#34d399', ambientGlow: { color: 'rgba(52,211,153,0.10)', position: 'top-right', crescent: true },
    layers: ['hanging_lanterns', 'glow_stars', 'moon_motes'],
    palette: ['#fbbf24', '#34d399', '#fde68a', '#a7f3d0'], defaultSettings: S('calm', 'subtle', 'medium'),
  },
  {
    id: 'eid_fitr_celebration', group: 'Islamic', name: 'Eid-ul-Fitr Golden Celebration',
    tagline: 'Rising golden lanterns, gold confetti',
    description: 'Golden fanous lanterns rising slowly with elegant gold and emerald celebration confetti.',
    accentColor: '#fbbf24', ambientGlow: { color: 'rgba(251,191,36,0.10)', position: 'top-center' },
    layers: ['crescent_lanterns', 'confetti', 'four_point_stars'],
    palette: ['#fbbf24', '#fde68a', '#34d399', '#f59e0b'], defaultSettings: S('calm', 'balanced', 'medium'),
  },
  {
    id: 'eid_adha_geometry', group: 'Islamic', name: 'Eid-ul-Adha Geometric Calm',
    tagline: 'Rotating geometric patterns, soft light',
    description: 'Respectful eight-point geometric patterns turning slowly in the corners with soft bokeh lighting.',
    accentColor: '#34d399', ambientGlow: { color: 'rgba(52,211,153,0.08)', position: 'top-center' },
    layers: ['geometric_pattern', 'bokeh_lights', 'moon_motes'],
    palette: ['#a7f3d0', '#fde68a', '#34d399', '#fef3c7'], defaultSettings: S('calm', 'subtle', 'low'),
  },
  {
    id: 'milad_un_nabi', group: 'Islamic', name: 'Milad-un-Nabi Light & Pattern',
    tagline: 'Green-white geometry with gentle rays',
    description: 'Elegant geometric patterns, subtle rays of light and softly glowing stars in green and white.',
    accentColor: '#4ade80', ambientGlow: { color: 'rgba(74,222,128,0.08)', position: 'top-center' },
    layers: ['geometric_pattern', 'light_rays', 'glow_stars'],
    palette: ['#bbf7d0', '#4ade80', '#ffffff', '#fde68a'], defaultSettings: S('calm', 'subtle', 'low'),
  },

  // ------------------------------------------------------------------ Christian
  {
    id: 'christmas_snowfall', group: 'Christian', name: 'Christmas Snowfall & Lights',
    tagline: 'Snow, string lights and glowing stars',
    description: 'Gentle snowflakes and crystals, a twinkling string of lights across the top and softly glowing stars.',
    accentColor: '#bae6fd', ambientGlow: null,
    layers: ['snowflakes', 'fairy_lights', 'glow_stars'],
    palette: ['#ffffff', '#e0f2fe', '#bae6fd', '#fca5a5', '#fde68a', '#86efac'], defaultSettings: S('calm', 'subtle', 'medium'),
  },
  {
    id: 'good_friday_solemn', group: 'Christian', name: 'Good Friday Minimal & Solemn',
    tagline: 'Faint, quiet shimmer only',
    description: 'A few slow, faint motes. No celebratory effects.',
    accentColor: '#cbd5e1', ambientGlow: { color: 'rgba(148,163,184,0.06)', position: 'top-center' },
    layers: ['solemn_motes'],
    palette: ['#e2e8f0', '#cbd5e1', '#fef3c7'], defaultSettings: S('calm', 'subtle', 'low'),
  },
  {
    id: 'easter_renewal', group: 'Christian', name: 'Easter Spring Blossoms',
    tagline: 'Pastel spring flowers and soft sparkle',
    description: 'Tumbling pastel spring flowers with gentle twinkling light.',
    accentColor: '#fde68a', ambientGlow: { color: 'rgba(253,230,138,0.09)', position: 'top-left' },
    layers: ['flowers', 'four_point_stars'],
    palette: ['#fef3c7', '#fbcfe8', '#bae6fd', '#ddd6fe', '#bbf7d0'], defaultSettings: S('calm', 'subtle', 'low'),
  },

  // ------------------------------------------------------------------ International
  {
    id: 'new_year_fireworks', group: 'International', name: 'New Year Fireworks & Gold Confetti',
    tagline: 'Trailing firework bursts, golden confetti',
    description: 'Midnight firework bursts with spark trails, tumbling golden confetti and stardust.',
    accentColor: '#38bdf8', ambientGlow: null,
    layers: ['fireworks', 'confetti', 'stardust'],
    palette: ['#fde047', '#fbbf24', '#38bdf8', '#f472b6', '#ffffff'], defaultSettings: S('normal', 'balanced', 'medium'),
  },
  {
    id: 'valentines_hearts', group: 'International', name: "Valentine's Floating Hearts",
    tagline: 'Rising pink hearts, rose bokeh',
    description: 'Soft translucent hearts floating upward over warm rose bokeh.',
    accentColor: '#fb7185', ambientGlow: null,
    layers: ['hearts', 'bokeh_lights'],
    palette: ['#fb7185', '#f472b6', '#fda4af', '#fecdd3'], defaultSettings: S('calm', 'subtle', 'medium'),
  },
  {
    id: 'halloween_spooky', group: 'International', name: 'Halloween Bats & Pumpkins',
    tagline: 'Flapping bats, glowing pumpkins, ember mist',
    description: 'Small flapping bats crossing the screen, bobbing jack-o-lanterns and violet-amber mist.',
    accentColor: '#f97316', ambientGlow: { color: 'rgba(139,92,246,0.09)', position: 'top-right' },
    layers: ['bats', 'pumpkins', 'bokeh_lights'],
    palette: ['#a78bfa', '#fb923c', '#f97316', '#fde68a'], defaultSettings: S('normal', 'subtle', 'medium'),
  },
  {
    id: 'childrens_day_party', group: 'International', name: "Children's Day Party",
    tagline: 'Rising balloons, stars and confetti',
    description: 'Colourful balloons with strings floating up, twinkling stars and light confetti.',
    accentColor: '#38bdf8', ambientGlow: null,
    layers: ['balloons', 'confetti', 'glow_stars'],
    palette: ['#f87171', '#fbbf24', '#34d399', '#38bdf8', '#a78bfa', '#f472b6'], defaultSettings: S('calm', 'balanced', 'medium'),
  },
  {
    id: 'world_environment_day', group: 'International', name: 'World Environment Day',
    tagline: 'Drifting green leaves and butterflies',
    description: 'Green leaves falling and rotating, with butterflies wandering across the page.',
    accentColor: '#34d399', ambientGlow: null,
    layers: ['leaves', 'butterflies'],
    palette: ['#34d399', '#22c55e', '#86efac', '#16a34a', '#fde047', '#38bdf8'], defaultSettings: S('calm', 'subtle', 'low'),
  },
  {
    id: 'womens_day_blossoms', group: 'International', name: "International Women's Day Blossoms",
    tagline: 'Purple flowers and elegant sparkle',
    description: 'Purple and lilac flowers drifting down with refined sparkle.',
    accentColor: '#a78bfa', ambientGlow: { color: 'rgba(167,139,250,0.08)', position: 'top-left' },
    layers: ['flowers', 'stardust'],
    palette: ['#a78bfa', '#c084fc', '#8b5cf6', '#e9d5ff', '#f0abfc'], defaultSettings: S('calm', 'subtle', 'low'),
  },

  // ------------------------------------------------------------------ General / extras
  {
    id: 'christmas_new_year', group: 'General', name: 'Christmas & New Year Celebration',
    tagline: 'Snow with firework accents and lights',
    description: 'Soft snowfall blended with firework bursts and festive lights.',
    accentColor: '#38bdf8', ambientGlow: null,
    layers: ['snowflakes', 'fireworks', 'fairy_lights'],
    palette: ['#ffffff', '#bae6fd', '#38bdf8', '#fde047', '#f472b6'], defaultSettings: S('normal', 'balanced', 'medium'),
  },
  {
    id: 'nature_spring_care', group: 'General', name: 'Botanical & Community Care',
    tagline: 'Petals and fresh sparkle',
    description: 'Fresh floating petals and bright sparkles for community awareness days.',
    accentColor: '#34d399', ambientGlow: null,
    layers: ['petals', 'four_point_stars'],
    palette: ['#34d399', '#6ee7b7', '#38bdf8', '#fde68a'], defaultSettings: S('calm', 'subtle', 'low'),
  },
  {
    id: 'csa_tech_sparks', group: 'General', name: 'CSA Tech Geometric Sparks',
    tagline: 'Cyan geometric nodes — CSA branding',
    description: 'Minimal cyan geometric nodes and stardust tailored to CSA USJ branding.',
    accentColor: '#38bdf8', ambientGlow: null,
    layers: ['cyber_sparks', 'stardust'],
    palette: ['#38bdf8', '#7dd3fc', '#bae6fd', '#0ea5e9'], defaultSettings: S('calm', 'subtle', 'medium'),
  },
];

export function getPresetById(presetId) {
  return ANIMATION_PRESETS.find((p) => p.id === presetId) || ANIMATION_PRESETS[0];
}
