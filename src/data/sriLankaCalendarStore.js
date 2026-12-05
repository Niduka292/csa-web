/**
 * Sri Lankan Special Days Calendar & Dynamic Effects Store
 * - Supports English, Sinhala (සිංහල), and Tamil (தமிழ்) event names & greetings
 * - Distinguishes Official Public Holidays from Cultural Observances & International Events
 * - Tracks source, createdAt, lastUpdatedAt, and confirmed vs provisional date status
 * - Evaluates activation windows, recurring annual rules, target pages, and overlap priorities
 * - Uses Asia/Colombo (IST, UTC+5:30) as default timezone
 */

import { DEFAULT_ANIMATION_SETTINGS, getPresetById } from './animationPresets.js';

export const CALENDAR_STORAGE_KEY = 'csa_sl_calendar_effects_v2';
export const LEGACY_STORAGE_KEY = 'csa_holiday_effects_config_v1';
export const CALENDAR_CONFIG_EVENT = 'csa:sl-calendar-config-updated';
export const DEFAULT_ADMIN_PASSCODE = 'csa2026';

export const EVENT_CATEGORIES = [
  'National & Cultural',
  'Buddhist',
  'Hindu',
  'Islamic',
  'Christian',
  'International',
  'Custom',
];

export const HOLIDAY_CLASSIFICATIONS = {
  public_holiday: 'Official Public Holiday',
  cultural_observance: 'Cultural / Religious Observance',
  international_event: 'International Observance',
};

const NOW_ISO = '2026-12-01T00:00:00+05:30';

export const DEFAULT_CALENDAR_EVENTS = [
  // =========================================================================
  // A. NATIONAL & CULTURAL EVENTS
  // =========================================================================
  {
    id: 'independence-day',
    names: {
      en: 'Sri Lanka Independence Day',
      si: 'ශ්‍රී ලංකා නිදහස් දිනය',
      ta: 'இலங்கை சுதந்திர தினம்',
    },
    greetings: {
      en: 'Happy Independence Day • Sri Lanka',
      si: 'සුභ නිදහස් දිනයක් වේවා • ශ්‍රී ලංකා',
      ta: 'இனிய சுதந்திர தின நல்வாழ்த்துக்கள்',
    },
    category: 'National & Cultural',
    holidayClassification: 'public_holiday',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['02-04'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (Sri Lanka)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 95,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'independence_national',
      speed: 'calm',
      intensity: 'subtle',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'sinhala-tamil-new-year',
    names: {
      en: 'Sinhala & Tamil New Year',
      si: 'සිංහල හා දෙමළ අලුත් අවුරුද්ද',
      ta: 'சிங்கள மற்றும் தமிழ் புத்தாண்டு',
    },
    greetings: {
      en: 'Suba Aluth Avuruddak • Iniya Puthandu Vazhthukkal',
      si: 'සුභ අලුත් අවුරුද්දක් වේවා!',
      ta: 'இனிய தமிழ் சிங்கள புத்தாண்டு நல்வாழ்த்துக்கள்!',
    },
    category: 'National & Cultural',
    holidayClassification: 'public_holiday',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['04-13', '04-14'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (Sri Lanka)',
    activationWindow: { daysBefore: 1, daysAfter: 1 },
    priority: 100,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'avurudu_festive',
      speed: 'calm',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'may-day',
    names: {
      en: 'International Workers’ Day (May Day)',
      si: 'ලෝක කම්කරු දිනය (මැයි දිනය)',
      ta: 'சர்வதேச தொழிலாளர் தினம் (மே தினம்)',
    },
    greetings: {
      en: 'Happy International Workers’ Day',
      si: 'සුභ මැයි දිනයක් වේවා',
      ta: 'இனிய மே தின நல்வாழ்த்துக்கள்',
    },
    category: 'National & Cultural',
    holidayClassification: 'public_holiday',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['05-01'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (Sri Lanka)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 65,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'may_day_solidarity',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'kandy-esala-perahera',
    names: {
      en: 'Kandy Esala Perahera Cultural Week',
      si: 'මහනුවර ඇසළ පෙරහැර මංගල්‍යය',
      ta: 'கண்டி எசல பெரஹெரா கலாச்சார விழா',
    },
    greetings: {
      en: 'Celebrating Sri Lankan Heritage • Esala Perahera',
      si: 'ශ්‍රී ලාංකේය සංස්කෘතික උරුමය • ඇසළ පෙරහැර',
      ta: 'இலங்கை பாரம்பரிய விழா • எசல பெரஹெரா',
    },
    category: 'National & Cultural',
    holidayClassification: 'cultural_observance',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-08-26', '2027-08-16'] },
    dateStatus: 'provisional',
    source: 'Sri Dalada Maligawa Annual Calendar (Provisional)',
    activationWindow: { daysBefore: 2, daysAfter: 0 },
    priority: 72,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'esala_ornaments',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },

  // =========================================================================
  // B. BUDDHIST EVENTS (ALL 12 FULL MOON POYA DAYS)
  // =========================================================================
  {
    id: 'duruthu-poya',
    names: {
      en: 'Duruthu Full Moon Poya Day',
      si: 'දුරුතු පුර පසළොස්වක පෝය දිනය',
      ta: 'துருது பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Blessed Duruthu Full Moon Poya Day',
      si: 'සැමට සැදැහැති දුරුතු පොහොය දිනයක් වේවා',
      ta: 'அமைதியான துருது போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-01-03', '2027-01-22', '2028-01-11'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'navam-poya',
    names: {
      en: 'Navam Full Moon Poya Day',
      si: 'නවම් පුර පසළොස්වක පෝය දිනය',
      ta: 'நவம் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Peaceful Navam Full Moon Poya Day',
      si: 'සැමට සැදැහැති නවම් පොහොය දිනයක් වේවා',
      ta: 'அமைதியான நவம் போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-02-01', '2027-02-20', '2028-02-10'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'medin-poya',
    names: {
      en: 'Medin Full Moon Poya Day',
      si: 'මැදින් පුර පසළොස්වක පෝය දිනය',
      ta: 'மெதின் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Blessed Medin Full Moon Poya Day',
      si: 'සැමට සැදැහැති මැදින් පොහොය දිනයක් වේවා',
      ta: 'அமைதியான மெதின் போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-03-02', '2027-03-22', '2028-03-10'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'bak-poya',
    names: {
      en: 'Bak Full Moon Poya Day',
      si: 'බක් පුර පසළොස්වක පෝය දිනය',
      ta: 'பக் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Blessed Bak Full Moon Poya Day',
      si: 'සැමට සැදැහැති බක් පොහොය දිනයක් වේවා',
      ta: 'அமைதியான பக் போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-04-01', '2027-04-20', '2028-04-09'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'vesak-poya',
    names: {
      en: 'Vesak Full Moon Poya Day',
      si: 'වෙසක් පුර පසළොස්වක පෝය දිනය',
      ta: 'வெசாக் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'May the Peace of Vesak Illuminate Your Path',
      si: 'සැමට බැතිබර සුභ වෙසක් මංගල්‍යයක් වේවා!',
      ta: 'அனைவருக்கும் இனிய வெசாக் தின நல்வாழ்த்துக்கள்!',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: {
      type: 'annual_variable',
      dates: ['2026-05-01', '2026-05-02', '2027-05-20', '2027-05-21', '2028-05-08'],
    },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 1, daysAfter: 2 },
    priority: 100,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'vesak_lanterns',
      speed: 'calm',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'poson-poya',
    names: {
      en: 'Poson Full Moon Poya Day',
      si: 'පොසොන් පුර පසළොස්වක පෝය දිනය',
      ta: 'பொசன் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Peaceful Poson Full Moon Poya Day',
      si: 'සැමට සැදැහැති පොසොන් පොහොය දිනයක් වේවා!',
      ta: 'அமைதியான பொசன் போயா தின நல்வாழ்த்துக்கள்!',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: {
      type: 'annual_variable',
      dates: ['2026-05-30', '2026-06-29', '2027-06-19', '2028-06-07'],
    },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 1 },
    priority: 92,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poson_serenity',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'esala-poya',
    names: {
      en: 'Esala Full Moon Poya Day',
      si: 'ඇසළ පුර පසළොස්වක පෝය දිනය',
      ta: 'எசல பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Blessed Esala Full Moon Poya Day',
      si: 'සැමට සැදැහැති ඇසළ පොහොය දිනයක් වේවා',
      ta: 'அமைதியான எசல போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-07-29', '2027-07-18', '2028-07-06'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'esala_ornaments',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'nikini-poya',
    names: {
      en: 'Nikini Full Moon Poya Day',
      si: 'නිකිණි පුර පසළොස්වක පෝය දිනය',
      ta: 'நிக்கினி பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Peaceful Nikini Full Moon Poya Day',
      si: 'සැමට සැදැහැති නිකිණි පොහොය දිනයක් වේවා',
      ta: 'அமைதியான நிக்கினி போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-08-27', '2027-08-17', '2028-08-05'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'binara-poya',
    names: {
      en: 'Binara Full Moon Poya Day',
      si: 'බිනර පුර පසළොස්වක පෝය දිනය',
      ta: 'பினர பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Blessed Binara Full Moon Poya Day',
      si: 'සැමට සැදැහැති බිනර පොහොය දිනයක් වේවා',
      ta: 'அமைதியான பினர போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-09-26', '2027-09-15', '2028-09-03'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'vap-poya',
    names: {
      en: 'Vap Full Moon Poya Day',
      si: 'වප් පුර පසළොස්වක පෝය දිනය',
      ta: 'வப் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Peaceful Vap Full Moon Poya Day',
      si: 'සැමට සැදැහැති වප් පොහොය දිනයක් වේවා',
      ta: 'அமைதியான வப் போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-10-25', '2027-10-15', '2028-10-03'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'il-poya',
    names: {
      en: 'Il Full Moon Poya Day',
      si: 'ඉල් පුර පසළොස්වක පෝය දිනය',
      ta: 'இல் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Blessed Il Full Moon Poya Day',
      si: 'සැමට සැදැහැති ඉල් පොහොය දිනයක් වේවා',
      ta: 'அமைதியான இல் போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-11-24', '2027-11-13', '2028-11-01'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 85,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'unduvap-poya',
    names: {
      en: 'Unduvap Full Moon Poya Day',
      si: 'උඳුවප් පුර පසළොස්වක පෝය දිනය',
      ta: 'உந்துவப் பௌர்ணமி போயா தினம்',
    },
    greetings: {
      en: 'Peaceful Unduvap Full Moon Poya Day',
      si: 'සැමට සැදැහැති උඳුවප් පොහොය දිනයක් වේවා',
      ta: 'அமைதியான உந்துவப் போயா தின நல்வாழ்த்துக்கள்',
    },
    category: 'Buddhist',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-12-23', '2027-12-13', '2028-12-01'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 90,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'poya_moonlight',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },

  // =========================================================================
  // C. HINDU EVENTS
  // =========================================================================
  {
    id: 'thai-pongal',
    names: {
      en: 'Tamil Thai Pongal Day',
      si: 'තෛපොංගල් උත්සවය',
      ta: 'தைப்பொங்கல் திருநாள்',
    },
    greetings: {
      en: 'Happy Thai Pongal • Iniya Thai Pongal Nalvazhthukkal',
      si: 'සුභ තෛපොංගල් දිනයක් වේවා!',
      ta: 'அனைவருக்கும் இனிய தைப்பொங்கல் நல்வாழ்த்துக்கள்!',
    },
    category: 'Hindu',
    holidayClassification: 'public_holiday',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['01-15'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (Sri Lanka)',
    activationWindow: { daysBefore: 1, daysAfter: 0 },
    priority: 92,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'thai_pongal_harvest',
      speed: 'calm',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'maha-shivaratri',
    names: {
      en: 'Maha Shivaratri Day',
      si: 'මහා ශිවරාත්‍රී දිනය',
      ta: 'மகா சிவராத்திரி தினம்',
    },
    greetings: {
      en: 'Blessed Maha Shivaratri Day',
      si: 'සැමට ආශිර්වාදමත් මහා ශිවරාත්‍රී දිනයක් වේවා',
      ta: 'அனைவருக்கும் இனிய மகா சிவராத்திரி நல்வாழ்த்துக்கள்',
    },
    category: 'Hindu',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-02-15', '2027-03-06', '2028-02-23'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 88,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'maha_shivaratri',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'deepavali',
    names: {
      en: 'Deepavali Festival Day',
      si: 'දීපවාලි උත්සව දිනය',
      ta: 'தீபாவளித் திருநாள்',
    },
    greetings: {
      en: 'Happy Deepavali • Festival of Lights',
      si: 'සුභ දීපවාලි උත්සවයක් වේවා!',
      ta: 'இனிய தீபாவளி நல்வாழ்த்துக்கள்!',
    },
    category: 'Hindu',
    holidayClassification: 'public_holiday',
    calendarSystem: 'lunar_poya',
    recurrence: { type: 'annual_variable', dates: ['2026-11-08', '2027-10-29', '2028-10-17'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 1, daysAfter: 1 },
    priority: 95,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'deepavali_lamps',
      speed: 'calm',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },

  // =========================================================================
  // D. ISLAMIC EVENTS
  // =========================================================================
  {
    id: 'ramadan-start',
    names: {
      en: 'Start of Ramadan (Fasting Month)',
      si: 'රාමසාන් උපවාස මාසයේ ආරම්භය',
      ta: 'ரமலான் நோன்பு மாத ஆரம்பம்',
    },
    greetings: {
      en: 'Ramadan Kareem from CSA USJ',
      si: 'සාමකාමී රාමසාන් සමයක් වේවා',
      ta: 'ரமலான் கரீம் நல்வாழ்த்துக்கள்',
    },
    category: 'Islamic',
    holidayClassification: 'cultural_observance',
    calendarSystem: 'islamic_hijri',
    recurrence: { type: 'annual_variable', dates: ['2026-02-18', '2027-02-08', '2028-01-28'] },
    dateStatus: 'provisional',
    source: 'Colombo Grand Mosque Crescent Sighting (Provisional)',
    activationWindow: { daysBefore: 0, daysAfter: 1 },
    priority: 75,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'ramadan_crescent',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'eid-ul-fitr',
    names: {
      en: 'Eid-ul-Fitr (Ramazan Festival Day)',
      si: 'ඊදුල් ෆිතර් (රාමසාන් උත්සව දිනය)',
      ta: 'ஈதுல் பித்ர் (ரமலான் பெருநாள்)',
    },
    greetings: {
      en: 'Eid Mubarak from CSA USJ',
      si: 'සුභ රාමසාන් උත්සවයක් වේවා • Eid Mubarak',
      ta: 'இனிய ஈத் பெருநாள் நல்வாழ்த்துக்கள்',
    },
    category: 'Islamic',
    holidayClassification: 'public_holiday',
    calendarSystem: 'islamic_hijri',
    recurrence: { type: 'annual_variable', dates: ['2026-03-21', '2027-03-10', '2028-02-27'] },
    dateStatus: 'provisional',
    source: 'Public Administration Gazette / Crescent Sighting (Provisional)',
    activationWindow: { daysBefore: 0, daysAfter: 1 },
    priority: 95,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'eid_fitr_celebration',
      speed: 'calm',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'eid-ul-adha',
    names: {
      en: 'Eid-ul-Adha (Hadji Festival Day)',
      si: 'ඊදුල් අල්හා (හජ්ජි උත්සව දිනය)',
      ta: 'ஈதுல் அல்ஹா (ஹஜ் பெருநாள்)',
    },
    greetings: {
      en: 'Eid-ul-Adha Mubarak from CSA USJ',
      si: 'සුභ හජ්ජි උත්සවයක් වේවා • Eid Mubarak',
      ta: 'இனிய ஹஜ் பெருநாள் நல்வாழ்த்துக்கள்',
    },
    category: 'Islamic',
    holidayClassification: 'public_holiday',
    calendarSystem: 'islamic_hijri',
    recurrence: { type: 'annual_variable', dates: ['2026-05-28', '2027-05-17', '2028-05-05'] },
    dateStatus: 'provisional',
    source: 'Public Administration Gazette / Crescent Sighting (Provisional)',
    activationWindow: { daysBefore: 0, daysAfter: 1 },
    priority: 95,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'eid_adha_geometry',
      speed: 'calm',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'milad-un-nabi',
    names: {
      en: "Milad-Un-Nabi (Holy Prophet's Birthday)",
      si: 'මිලාද්-උන්-නබි (නබි නායක තුමාගේ උපන් දිනය)',
      ta: 'மிலாதுன் நபி தினம்',
    },
    greetings: {
      en: 'Milad-Un-Nabi Mubarak from CSA USJ',
      si: 'සැමට සාමකාමී මිලාද්-උන්-නබි දිනයක් වේවා',
      ta: 'மிலாதுன் நபி நல்வாழ்த்துக்கள்',
    },
    category: 'Islamic',
    holidayClassification: 'public_holiday',
    calendarSystem: 'islamic_hijri',
    recurrence: { type: 'annual_variable', dates: ['2026-08-26', '2027-08-15', '2028-08-03'] },
    dateStatus: 'provisional',
    source: 'Public Administration Gazette / Crescent Sighting (Provisional)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 88,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'milad_un_nabi',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },

  // =========================================================================
  // E. CHRISTIAN EVENTS
  // =========================================================================
  {
    id: 'good-friday',
    names: {
      en: 'Good Friday',
      si: 'මහ සිකුරාදා දිනය',
      ta: 'புனித வெள்ளி தினம்',
    },
    greetings: {
      en: 'Peaceful Good Friday Observance',
      si: 'ශාන්ත මහ සිකුරාදා දිනයක් වේවා',
      ta: 'அமைதியான புனித வெள்ளி தினம்',
    },
    category: 'Christian',
    holidayClassification: 'public_holiday',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_variable', dates: ['2026-04-03', '2027-03-26', '2028-04-14'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (2026–2027)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 92,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'good_friday_solemn',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'easter-sunday',
    names: {
      en: 'Easter Sunday',
      si: 'පාස්කු ඉරිදා දිනය',
      ta: 'ஈஸ்டர் ஞாயிறு திருநாள்',
    },
    greetings: {
      en: 'Happy & Blessed Easter Sunday',
      si: 'සුභ පාස්කු මංගල්‍යයක් වේවා!',
      ta: 'இனிய ஈஸ்டர் திருநாள் நல்வாழ்த்துக்கள்!',
    },
    category: 'Christian',
    holidayClassification: 'cultural_observance',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_variable', dates: ['2026-04-05', '2027-03-28', '2028-04-16'] },
    dateStatus: 'confirmed',
    source: 'Liturgical Calendar (Sri Lanka)',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 82,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'easter_renewal',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'christmas',
    names: {
      en: 'Christmas Day',
      si: 'නත්තල් දිනය',
      ta: 'நத்தார் பண்டிகை தினம்',
    },
    greetings: {
      en: "Merry Christmas & Season's Greetings",
      si: 'සැමට සුභ නත්තලක් වේවා!',
      ta: 'அனைவருக்கும் இனிய நத்தார் நல்வாழ்த்துக்கள்!',
    },
    category: 'Christian',
    holidayClassification: 'public_holiday',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['12-25'] },
    dateStatus: 'confirmed',
    source: 'Ministry of Public Administration Gazette (Sri Lanka)',
    activationWindow: { daysBefore: 5, daysAfter: 1 },
    priority: 98,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'christmas_snowfall',
      speed: 'calm',
      intensity: 'subtle',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },

  // =========================================================================
  // F. INTERNATIONAL EVENTS
  // =========================================================================
  {
    id: 'new-year-day',
    names: {
      en: "New Year's Day",
      si: 'නව වසරේ පළමු දිනය',
      ta: 'புத்தாண்டு தினம்',
    },
    greetings: {
      en: 'Happy New Year from CSA USJ',
      si: 'සුභ නව වසරක් වේවා!',
      ta: 'இனிய புத்தாண்டு நல்வாழ்த்துக்கள்!',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['01-01'] },
    dateStatus: 'confirmed',
    source: 'Global Observance Calendar',
    activationWindow: { daysBefore: 0, daysAfter: 1 },
    priority: 80,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'new_year_fireworks',
      speed: 'normal',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'valentines-day',
    names: {
      en: "Valentine's Day",
      si: 'ආදරවන්තයින්ගේ දිනය',
      ta: 'காதலர் தினம்',
    },
    greetings: {
      en: "Happy Valentine's Day",
      si: 'සුභ ආදරවන්තයින්ගේ දිනයක් වේවා',
      ta: 'இனிய காதலர் தின நல்வாழ்த்துக்கள்',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['02-14'] },
    dateStatus: 'confirmed',
    source: 'Global Observance Calendar',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 45,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'valentines_hearts',
      speed: 'calm',
      intensity: 'subtle',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'womens-day',
    names: {
      en: "International Women's Day",
      si: 'ජාත්‍යන්තර කාන්තා දිනය',
      ta: 'சர்வதேச மகளிர் தினம்',
    },
    greetings: {
      en: "Celebrating International Women's Day",
      si: 'ජාත්‍යන්තර කාන්තා දිනය සමරමු',
      ta: 'சர்வதேச மகளிர் தின நல்வாழ்த்துக்கள்',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['03-08'] },
    dateStatus: 'confirmed',
    source: 'United Nations International Days',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 50,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'womens_day_blossoms',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'world-environment-day',
    names: {
      en: 'World Environment Day',
      si: 'ලෝක පරිසර දිනය',
      ta: 'உலக சுற்றுச்சூழல் தினம்',
    },
    greetings: {
      en: 'World Environment Day • Protect Our Planet',
      si: 'ලෝක පරිසර දිනය • පරිසරය සුරකිමු',
      ta: 'உலக சுற்றுச்சூழல் தினம் • இயற்கையை காப்போம்',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['06-05'] },
    dateStatus: 'confirmed',
    source: 'United Nations International Days',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 50,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'world_environment_day',
      speed: 'calm',
      intensity: 'subtle',
      density: 'low',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'childrens-day',
    names: {
      en: "World Children's Day (Sri Lanka)",
      si: 'ලෝක ළමා දිනය',
      ta: 'உலக சிறுவர் தினம்',
    },
    greetings: {
      en: "Happy World Children's Day",
      si: 'සුභ ලෝක ළමා දිනයක් වේවා!',
      ta: 'இனிய உலக சிறுவர் தின நல்வாழ்த்துக்கள்!',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['10-01'] },
    dateStatus: 'confirmed',
    source: 'Sri Lanka National Observance Calendar',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 55,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'childrens_day_party',
      speed: 'calm',
      intensity: 'subtle',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'halloween',
    names: {
      en: 'Halloween',
      si: 'හැලොවීන් දිනය',
      ta: 'ஹாலோவீன் தினம்',
    },
    greetings: {
      en: 'Happy Halloween from CSA USJ',
      si: 'සුභ හැලොවීන් දිනයක් වේවා',
      ta: 'இனிய ஹாலோவீன் நல்வாழ்த்துக்கள்',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['10-31'] },
    dateStatus: 'confirmed',
    source: 'Global Observance Calendar',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 40,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'halloween_spooky',
      speed: 'normal',
      intensity: 'subtle',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
  {
    id: 'new-years-eve',
    names: {
      en: "New Year's Eve",
      si: 'නව වසරට පෙර දිනය',
      ta: 'புத்தாண்டு முன்தினம்',
    },
    greetings: {
      en: "Happy New Year's Eve • Welcome Tomorrow",
      si: 'සුභ නව වසරකට පෙර සුබපැතුම්!',
      ta: 'இனிய புத்தாண்டு முன்தின நல்வாழ்த்துக்கள்!',
    },
    category: 'International',
    holidayClassification: 'international_event',
    calendarSystem: 'gregorian',
    recurrence: { type: 'annual_fixed', monthDays: ['12-31'] },
    dateStatus: 'confirmed',
    source: 'Global Observance Calendar',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 90,
    targetPages: ['all'],
    effectConfig: {
      presetId: 'new_year_fireworks',
      speed: 'normal',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: false,
    createdAt: NOW_ISO,
    lastUpdatedAt: NOW_ISO,
  },
];

// ===========================================================================
// DATE & TIMEZONE UTILITIES (Asia/Colombo)
// ===========================================================================

export function getColomboTodayISO(now = new Date()) {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Colombo',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(now);
  } catch {
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}

export function addDaysISO(isoDate, deltaDays) {
  const [y, m, d] = isoDate.split('-').map(Number);
  const utc = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const ry = utc.getUTCFullYear();
  const rm = String(utc.getUTCMonth() + 1).padStart(2, '0');
  const rd = String(utc.getUTCDate()).padStart(2, '0');
  return `${ry}-${rm}-${rd}`;
}

/**
 * Expands an event's recurrence rule into concrete date windows for a given year.
 * Also checks adjacent year boundary (year - 1 / year + 1) when activationWindow spans year boundaries.
 */
export function getEventWindowsForYear(event, year) {
  if (!event || !event.recurrence) return [];
  const before = Math.max(0, Number(event.activationWindow?.daysBefore || 0));
  const after = Math.max(0, Number(event.activationWindow?.daysAfter || 0));
  const windows = [];

  if (event.recurrence.type === 'annual_fixed') {
    const monthDays = Array.isArray(event.recurrence.monthDays) ? event.recurrence.monthDays : [];
    for (const md of monthDays) {
      if (!/^\d{2}-\d{2}$/.test(md)) continue;
      for (const y of [year - 1, year, year + 1]) {
        const primaryDateISO = `${y}-${md}`;
        const startISO = addDaysISO(primaryDateISO, -before);
        const endISO = addDaysISO(primaryDateISO, after);
        if (
          startISO.startsWith(String(year)) ||
          endISO.startsWith(String(year)) ||
          primaryDateISO.startsWith(String(year))
        ) {
          windows.push({ primaryDateISO, startISO, endISO });
        }
      }
    }
  } else {
    const dates = Array.isArray(event.recurrence.dates) ? event.recurrence.dates : [];
    for (const d of dates) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) continue;
      const startISO = addDaysISO(d, -before);
      const endISO = addDaysISO(d, after);
      if (
        startISO.startsWith(String(year)) ||
        endISO.startsWith(String(year)) ||
        d.startsWith(String(year))
      ) {
        windows.push({ primaryDateISO: d, startISO, endISO });
      }
    }
  }

  return windows;
}

export function isDateInWindow(isoDate, win) {
  return isoDate >= win.startISO && isoDate <= win.endISO;
}

/**
 * Checks whether an event is active on a specific ISO date (considering activationWindow).
 */
export function getActiveWindowOnDate(event, isoDate) {
  if (!event) return null;
  const year = Number(isoDate.slice(0, 4));
  const windows = getEventWindowsForYear(event, year);
  return windows.find((w) => isDateInWindow(isoDate, w)) || null;
}

/**
 * Computes comprehensive lifecycle status for an event relative to todayISO.
 * Returns: { status: 'disabled' | 'active' | 'upcoming' | 'expired', activeWindow, nextDateISO, lastDateISO }
 */
export function getEventLifecycleStatus(event, todayISO = getColomboTodayISO()) {
  const todayYear = Number(todayISO.slice(0, 4));
  const windows = [
    ...getEventWindowsForYear(event, todayYear - 1),
    ...getEventWindowsForYear(event, todayYear),
    ...getEventWindowsForYear(event, todayYear + 1),
  ].sort((a, b) => a.primaryDateISO.localeCompare(b.primaryDateISO));

  const activeWindow = windows.find((w) => isDateInWindow(todayISO, w)) || null;
  const upcomingWindows = windows.filter((w) => w.startISO > todayISO);
  const pastWindows = windows.filter((w) => w.endISO < todayISO);

  const nextDateISO = upcomingWindows[0]?.primaryDateISO || null;
  const lastDateISO = pastWindows[pastWindows.length - 1]?.primaryDateISO || null;

  if (!event.enabled) {
    return { status: 'disabled', activeWindow, nextDateISO, lastDateISO };
  }
  if (activeWindow) {
    return { status: 'active', activeWindow, nextDateISO, lastDateISO };
  }
  if (nextDateISO) {
    return { status: 'upcoming', activeWindow: null, nextDateISO, lastDateISO };
  }
  return { status: 'expired', activeWindow: null, nextDateISO: null, lastDateISO };
}

/**
 * Returns all events matching targetISO (active window), sorted by priority desc.
 */
export function getEventsOnDate(events, targetISO, { includeDisabled = false, page = null } = {}) {
  const matches = [];
  for (const ev of events || []) {
    if (!includeDisabled && !ev.enabled) continue;
    if (page && ev.targetPages && !ev.targetPages.includes('all') && !ev.targetPages.includes(page)) {
      continue;
    }
    const win = getActiveWindowOnDate(ev, targetISO);
    if (win) {
      matches.push({ event: ev, window: win });
    }
  }
  matches.sort((a, b) => {
    // Exact primary holiday date takes precedence over another event's pre/post buffer window
    const aExact = a.window.primaryDateISO === targetISO ? 1 : 0;
    const bExact = b.window.primaryDateISO === targetISO ? 1 : 0;
    if (aExact !== bExact) return bExact - aExact;
    return (b.event.priority || 0) - (a.event.priority || 0);
  });
  return matches;
}

/**
 * Resolves the single primary visual theme to execute on the public website,
 * while transparently reporting any overlapping events.
 */
function baseResult(state, mode, todayISO) {
  return {
    mode,
    todayISO,
    source: 'none', // 'event' | 'preset' | 'standby' | 'none'
    activeEvent: null,
    preset: null,
    effectiveSettings: { ...DEFAULT_ANIMATION_SETTINGS, ...(state?.globalSettings || {}) },
    overlappingEvents: [],
    suppressedPresetId: null,
  };
}

export function isPresetEnabled(state, presetId) {
  return !(state?.disabledPresets || []).includes(presetId);
}

function eventResult(state, mode, todayISO, ev, overlapping) {
  return {
    ...baseResult(state, mode, todayISO),
    source: 'event',
    activeEvent: ev,
    preset: getPresetById(ev.effectConfig?.presetId),
    effectiveSettings: { ...DEFAULT_ANIMATION_SETTINGS, ...state.globalSettings, ...ev.effectConfig },
    overlappingEvents: overlapping,
  };
}

function presetResult(state, mode, todayISO, presetId, source, overrides) {
  const preset = getPresetById(presetId);
  return {
    ...baseResult(state, mode, todayISO),
    source,
    preset,
    effectiveSettings: {
      ...DEFAULT_ANIMATION_SETTINGS,
      ...state.globalSettings,
      ...preset.defaultSettings,
      ...(overrides || {}),
    },
  };
}

/**
 * Modes:
 *  - auto   : calendar schedule only (priority + conflict rules).
 *  - manual : admin override. Either a calendar event (manualSource 'event') or a standalone preset ('preset').
 *  - hybrid : calendar schedule runs; on days with no scheduled event a standby preset is shown.
 *             Admin can switch to manual at any time to override everything.
 *  - off    : no effects.
 * Presets listed in state.disabledPresets never render; in auto/hybrid the next-priority event with an enabled preset wins.
 */
export function resolveEffectExecution(state, currentPage = 'home', todayISO = getColomboTodayISO()) {
  const mode = state?.mode || 'off';
  if (!state || mode === 'off') return baseResult(state, mode, todayISO);

  if (mode === 'manual') {
    if (state.manualSource === 'preset' && state.manualPresetId) {
      if (!isPresetEnabled(state, state.manualPresetId)) {
        return { ...baseResult(state, mode, todayISO), suppressedPresetId: state.manualPresetId };
      }
      return presetResult(state, mode, todayISO, state.manualPresetId, 'preset', state.manualPresetSettings);
    }
    const ev = (state.events || []).find((e) => e.id === state.manualEventId) || null;
    if (!ev) return baseResult(state, mode, todayISO);
    const pageAllowed = !ev.targetPages || ev.targetPages.includes('all') || ev.targetPages.includes(currentPage);
    if (!pageAllowed) return baseResult(state, mode, todayISO);
    if (!isPresetEnabled(state, ev.effectConfig?.presetId)) {
      return { ...baseResult(state, mode, todayISO), suppressedPresetId: ev.effectConfig?.presetId };
    }
    return eventResult(state, mode, todayISO, ev, []);
  }

  // auto & hybrid: Asia/Colombo schedule
  const matches = getEventsOnDate(state.events, todayISO, { includeDisabled: false, page: currentPage });
  const all = matches.map((m) => m.event);
  const winner = matches.find((m) => isPresetEnabled(state, m.event.effectConfig?.presetId));
  if (winner) return eventResult(state, mode, todayISO, winner.event, all);

  const base = { ...baseResult(state, mode, todayISO), overlappingEvents: all };
  if (matches.length > 0) base.suppressedPresetId = matches[0].event.effectConfig?.presetId || null;
  if (mode === 'hybrid' && state.standbyPresetId && isPresetEnabled(state, state.standbyPresetId) && matches.length === 0) {
    return { ...presetResult(state, mode, todayISO, state.standbyPresetId, 'standby', state.standbySettings), overlappingEvents: all };
  }
  return base;
}

// ===========================================================================
// PERSISTENCE, MIGRATION & ANNUAL CALENDAR IMPORT
// ===========================================================================

export function createDefaultCalendarState() {
  return {
    version: 2,
    timezone: 'Asia/Colombo',
    mode: 'auto', // 'auto' | 'manual' | 'off'
    manualEventId: 'christmas',
    manualSource: 'event', // 'event' | 'preset'
    manualPresetId: 'christmas_snowfall',
    manualPresetSettings: {},
    standbyPresetId: 'csa_tech_sparks',
    standbySettings: {},
    disabledPresets: [],
    presetLibraryVersion: 3,
    greetingLanguage: 'en', // 'en' | 'si' | 'ta'
    passcode: DEFAULT_ADMIN_PASSCODE,
    globalSettings: {
      showGreetingPill: true,
      respectReducedMotion: true,
      mobileBehavior: 'reduced',
    },
    events: DEFAULT_CALENDAR_EVENTS.map((ev) => ({
      ...ev,
      names: { ...ev.names },
      greetings: { ...ev.greetings },
      recurrence: {
        ...ev.recurrence,
        monthDays: ev.recurrence.monthDays ? [...ev.recurrence.monthDays] : undefined,
        dates: ev.recurrence.dates ? [...ev.recurrence.dates] : undefined,
      },
      activationWindow: { ...ev.activationWindow },
      targetPages: [...ev.targetPages],
      effectConfig: { ...ev.effectConfig },
    })),
    lastCalendarSyncAt: NOW_ISO,
  };
}

// Old default preset -> new dedicated preset. Applied only if the admin has not changed it.
export const PRESET_MIGRATIONS = {
  'may-day': ['independence_national', 'may_day_solidarity'],
  'womens-day': ['nature_spring_care', 'womens_day_blossoms'],
  'world-environment-day': ['nature_spring_care', 'world_environment_day'],
  'childrens-day': ['nature_spring_care', 'childrens_day_party'],
  'ramadan-start': ['ramadan_eid', 'ramadan_crescent'],
  'eid-ul-fitr': ['ramadan_eid', 'eid_fitr_celebration'],
  'eid-ul-adha': ['ramadan_eid', 'eid_adha_geometry'],
  'milad-un-nabi': ['ramadan_eid', 'milad_un_nabi'],
  'esala-poya': ['poya_moonlight', 'esala_ornaments'],
  'kandy-esala-perahera': ['poson_serenity', 'esala_ornaments'],
  'new-year-day': ['christmas_new_year', 'new_year_fireworks'],
};

export function migratePresetAssignments(state) {
  if ((state.presetLibraryVersion || 2) >= 3) return state;
  return {
    ...state,
    presetLibraryVersion: 3,
    events: state.events.map((ev) => {
      const rule = PRESET_MIGRATIONS[ev.id];
      if (rule && ev.effectConfig?.presetId === rule[0]) {
        return { ...ev, effectConfig: { ...ev.effectConfig, presetId: rule[1] } };
      }
      return ev;
    }),
  };
}

export function loadCalendarState() {
  if (typeof window === 'undefined') return createDefaultCalendarState();
  try {
    const raw = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (!raw) {
      // Check if user had legacy v1 passcode saved
      const defaults = createDefaultCalendarState();
      const legacyRaw = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        try {
          const legacy = JSON.parse(legacyRaw);
          if (legacy?.passcode) defaults.passcode = legacy.passcode;
        } catch {
          // ignore
        }
      }
      return defaults;
    }
    const parsed = JSON.parse(raw);
    const defaults = createDefaultCalendarState();
    return migratePresetAssignments({
      ...defaults,
      ...parsed,
      presetLibraryVersion: parsed.presetLibraryVersion || 2,
      globalSettings: { ...defaults.globalSettings, ...(parsed.globalSettings || {}) },
      events: Array.isArray(parsed.events) && parsed.events.length > 0 ? parsed.events : defaults.events,
    });
  } catch {
    return createDefaultCalendarState();
  }
}

export function saveCalendarState(state) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(CALENDAR_CONFIG_EVENT, { detail: state }));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetCalendarState() {
  const defaults = createDefaultCalendarState();
  saveCalendarState(defaults);
  return defaults;
}

/**
 * Merges an annual Sri Lankan gazette / calendar JSON payload into existing state.
 * Updates variable dates, dateStatus, source, and lastUpdatedAt while preserving
 * administrator priority/preset customizations and custom events.
 */
export function mergeAnnualCalendarUpdate(currentState, incomingPayload) {
  const nowStamp = new Date().toISOString();
  const incomingEvents = Array.isArray(incomingPayload?.events)
    ? incomingPayload.events
    : Array.isArray(incomingPayload)
      ? incomingPayload
      : [];

  const byId = new Map((currentState.events || []).map((ev) => [ev.id, ev]));

  for (const inc of incomingEvents) {
    if (!inc || !inc.id) continue;
    const existing = byId.get(inc.id);
    if (existing) {
      const existingDates = existing.recurrence?.dates || [];
      const incomingDates = inc.recurrence?.dates || [];
      const mergedDates = Array.from(new Set([...existingDates, ...incomingDates])).sort();

      byId.set(inc.id, {
        ...existing,
        names: inc.names ? { ...existing.names, ...inc.names } : existing.names,
        greetings: inc.greetings ? { ...existing.greetings, ...inc.greetings } : existing.greetings,
        dateStatus: inc.dateStatus || existing.dateStatus,
        source: inc.source || existing.source,
        recurrence: inc.recurrence?.type === 'annual_fixed'
          ? inc.recurrence
          : { ...existing.recurrence, ...(inc.recurrence || {}), dates: mergedDates },
        lastUpdatedAt: nowStamp,
      });
    } else {
      byId.set(inc.id, {
        ...inc,
        createdAt: inc.createdAt || nowStamp,
        lastUpdatedAt: nowStamp,
      });
    }
  }

  return {
    ...currentState,
    events: Array.from(byId.values()),
    lastCalendarSyncAt: nowStamp,
  };
}

// ===========================================================================
// SHARED / GLOBAL PUBLISHING & REMOTE SYNC (ALL VISITORS)
// ===========================================================================

export const CLOUD_SYNC_STORAGE_KEY = 'csa_sl_cloud_sync_v1';
export const PUBLIC_CONFIG_PATH = '/calendar-config.json';

function getEnvVar(key) {
  try {
    return typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env[key] || '' : '';
  } catch {
    return '';
  }
}

export function loadCloudSyncConfig() {
  const envUrl = getEnvVar('VITE_CALENDAR_API_URL');
  const envKey = getEnvVar('VITE_CALENDAR_API_KEY');
  const envHeader = getEnvVar('VITE_CALENDAR_API_HEADER') || 'X-Master-Key';
  const base = { apiUrl: envUrl, apiKey: envKey, headerName: envHeader };

  if (typeof window === 'undefined') return base;
  try {
    const raw = window.localStorage.getItem(CLOUD_SYNC_STORAGE_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw);
    return {
      apiUrl: parsed.apiUrl || envUrl,
      apiKey: parsed.apiKey || envKey,
      headerName: parsed.headerName || envHeader,
    };
  } catch {
    return base;
  }
}

export function saveCloudSyncConfig(syncCfg) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLOUD_SYNC_STORAGE_KEY, JSON.stringify(syncCfg));
  } catch {
    // Ignore storage errors
  }
}

/** Strips sensitive passcode before publishing to a public JSON endpoint or file. */
export function sanitizeStateForPublish(state) {
  const { passcode, ...publicState } = state;
  return {
    ...publicState,
    publishedAt: new Date().toISOString(),
  };
}

/**
 * Fetches the globally published calendar/effects config so every visitor on
 * desktop and mobile sees the exact same active theme.
 * Priority: configured Cloud Sync API URL -> static /calendar-config.json.
 */
export async function fetchRemoteCalendarState(syncCfg = loadCloudSyncConfig()) {
  const targetUrl = syncCfg?.apiUrl?.trim()
    ? syncCfg.apiUrl.trim()
    : `${PUBLIC_CONFIG_PATH}?t=${Date.now()}`;

  const headers = {};
  if (syncCfg?.apiUrl && syncCfg?.apiKey) {
    headers[syncCfg.headerName || 'X-Master-Key'] = syncCfg.apiKey;
  }

  const res = await fetch(targetUrl, { cache: 'no-store', headers });
  if (!res.ok) return null;

  const json = await res.json();
  // Support JSONBin.io v3 `{ record: ... }` wrapper as well as raw objects
  const payload = json?.record && typeof json.record === 'object' ? json.record : json;
  if (!payload || !Array.isArray(payload.events)) return null;

  const localCurrent = loadCalendarState();
  const defaults = createDefaultCalendarState();
  return migratePresetAssignments({
    ...defaults,
    ...payload,
    passcode: localCurrent.passcode || defaults.passcode,
    globalSettings: { ...defaults.globalSettings, ...(payload.globalSettings || {}) },
  });
}

/**
 * Publishes the current calendar/effects state to the configured Cloud Sync URL
 * (e.g. Firebase Realtime Database .json, JSONBin.io bin, or custom REST API).
 */
export async function publishRemoteCalendarState(state, syncCfg = loadCloudSyncConfig()) {
  const url = syncCfg?.apiUrl?.trim();
  if (!url) {
    throw new Error('No Cloud Sync API URL configured. Download calendar-config.json or set an API URL.');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (syncCfg?.apiKey) {
    headers[syncCfg.headerName || 'X-Master-Key'] = syncCfg.apiKey;
  }

  const res = await fetch(url, {
    method: 'PUT',
    headers,
    body: JSON.stringify(sanitizeStateForPublish(state)),
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Publish failed (${res.status}): ${text || res.statusText}`);
  }

  return res.json().catch(() => ({ ok: true }));
}
