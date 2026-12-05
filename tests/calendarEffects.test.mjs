import test from 'node:test';
import assert from 'node:assert/strict';

import { ANIMATION_PRESETS, getPresetById } from '../src/data/animationPresets.js';
import {
  EVENT_CATEGORIES,
  createDefaultCalendarState,
  resolveEffectExecution,
  getEventsOnDate,
  getEventLifecycleStatus,
  mergeAnnualCalendarUpdate,
  sanitizeStateForPublish,
  getColomboTodayISO,
} from '../src/data/sriLankaCalendarStore.js';

test('1. Christmas effect activation & pre-Christmas window', () => {
  const state = createDefaultCalendarState();
  // Dec 25 -> active
  const dec25 = resolveEffectExecution(state, 'home', '2026-12-25');
  assert.equal(dec25.activeEvent?.id, 'christmas');
  assert.equal(dec25.preset?.id, 'christmas_snowfall');

  // Dec 20 (5 days before) -> active due to daysBefore: 5
  const dec20 = resolveEffectExecution(state, 'home', '2026-12-20');
  assert.equal(dec20.activeEvent?.id, 'christmas');

  // Dec 27 (2 days after) -> automatically deactivated
  const dec27 = resolveEffectExecution(state, 'home', '2026-12-27');
  assert.equal(dec27.activeEvent, null);
});

test('2. Vesak multi-day activation and automatic end', () => {
  const state = createDefaultCalendarState();
  // Vesak 2026 is May 1-2 with daysBefore: 1, daysAfter: 2 -> April 30 to May 4
  const apr30 = resolveEffectExecution(state, 'home', '2026-04-30');
  assert.equal(apr30.activeEvent?.id, 'vesak-poya');
  assert.equal(apr30.preset?.id, 'vesak_lanterns');

  const may02 = resolveEffectExecution(state, 'home', '2026-05-02');
  assert.equal(may02.activeEvent?.id, 'vesak-poya');

  const may05 = resolveEffectExecution(state, 'home', '2026-05-05');
  assert.equal(may05.activeEvent, null);
});

test('3. Sinhala and Tamil New Year activation', () => {
  const state = createDefaultCalendarState();
  const apr13 = resolveEffectExecution(state, 'home', '2026-04-13');
  assert.equal(apr13.activeEvent?.id, 'sinhala-tamil-new-year');
  assert.equal(apr13.preset?.id, 'avurudu_festive');

  const apr14 = resolveEffectExecution(state, 'events', '2026-04-14');
  assert.equal(apr14.activeEvent?.id, 'sinhala-tamil-new-year');
});

test('4. All 12 Full Moon Poya days present and activate properly', () => {
  const state = createDefaultCalendarState();
  const poyaIds = [
    'duruthu-poya',
    'navam-poya',
    'medin-poya',
    'bak-poya',
    'vesak-poya',
    'poson-poya',
    'esala-poya',
    'nikini-poya',
    'binara-poya',
    'vap-poya',
    'il-poya',
    'unduvap-poya',
  ];
  for (const id of poyaIds) {
    const ev = state.events.find((e) => e.id === id);
    assert.ok(ev, `Missing Poya event: ${id}`);
    assert.equal(ev.category, 'Buddhist');
    assert.equal(ev.holidayClassification, 'public_holiday');
  }

  const unduvap = resolveEffectExecution(state, 'home', '2026-12-23');
  assert.equal(unduvap.activeEvent?.id, 'unduvap-poya');
  assert.equal(unduvap.preset?.id, 'poya_moonlight');
});

test('5. Islamic event provisional status, date update, and gazette merge', () => {
  const state = createDefaultCalendarState();
  const eid = state.events.find((e) => e.id === 'eid-ul-fitr');
  assert.equal(eid.dateStatus, 'provisional');
  assert.equal(eid.calendarSystem, 'islamic_hijri');

  const merged = mergeAnnualCalendarUpdate(state, {
    events: [
      {
        id: 'eid-ul-fitr',
        dateStatus: 'confirmed',
        source: 'Colombo Grand Mosque Official Announcement',
        recurrence: { type: 'annual_variable', dates: ['2028-02-28'] },
      },
    ],
  });

  const updatedEid = merged.events.find((e) => e.id === 'eid-ul-fitr');
  assert.equal(updatedEid.dateStatus, 'confirmed');
  assert.ok(updatedEid.recurrence.dates.includes('2028-02-28'));
  assert.equal(updatedEid.source, 'Colombo Grand Mosque Official Announcement');
});

test('6. Automatic lifecycle status transitions (active, upcoming, expired, disabled)', () => {
  const state = createDefaultCalendarState();
  const xmas = state.events.find((e) => e.id === 'christmas');

  assert.equal(getEventLifecycleStatus(xmas, '2026-12-25').status, 'active');
  assert.equal(getEventLifecycleStatus(xmas, '2026-12-05').status, 'upcoming');

  const oneTimePast = {
    ...xmas,
    id: 'past-event',
    recurrence: { type: 'one_time', dates: ['2025-01-10'] },
  };
  assert.equal(getEventLifecycleStatus(oneTimePast, '2026-12-05').status, 'expired');

  const disabled = { ...xmas, enabled: false };
  assert.equal(getEventLifecycleStatus(disabled, '2026-12-25').status, 'disabled');
});

test('7. Recurring annual fixed events work across future years (2026, 2027, 2028)', () => {
  const state = createDefaultCalendarState();
  for (const yr of ['2026', '2027', '2028']) {
    const res = resolveEffectExecution(state, 'home', `${yr}-02-04`);
    assert.equal(res.activeEvent?.id, 'independence-day');
  }
});

test('8 & 9. Custom event creation and date editing', () => {
  const state = createDefaultCalendarState();
  const customEvent = {
    id: 'custom-hackx',
    names: { en: 'J’pura HackX', si: 'ජපුර හැක්ස්', ta: 'ஜபுர ஹேக்ஸ்' },
    greetings: { en: 'Welcome to J’pura HackX!', si: 'ආයුබෝවන්', ta: 'வணக்கம்' },
    category: 'Custom',
    holidayClassification: 'cultural_observance',
    calendarSystem: 'gregorian',
    recurrence: { type: 'one_time', dates: ['2026-10-15'] },
    dateStatus: 'confirmed',
    source: 'CSA USJ',
    activationWindow: { daysBefore: 0, daysAfter: 0 },
    priority: 99,
    targetPages: ['events'],
    effectConfig: {
      presetId: 'csa_tech_sparks',
      speed: 'normal',
      intensity: 'balanced',
      density: 'medium',
      mobileBehavior: 'reduced',
      showBanner: true,
    },
    enabled: true,
    isCustom: true,
  };

  state.events.push(customEvent);

  // Active on target page 'events', inactive on 'home'
  assert.equal(resolveEffectExecution(state, 'events', '2026-10-15').activeEvent?.id, 'custom-hackx');
  assert.equal(resolveEffectExecution(state, 'home', '2026-10-15').activeEvent, null);

  // Edit date
  customEvent.recurrence.dates = ['2026-10-18'];
  assert.equal(resolveEffectExecution(state, 'events', '2026-10-15').activeEvent, null);
  assert.equal(resolveEffectExecution(state, 'events', '2026-10-18').activeEvent?.id, 'custom-hackx');
});

test('10. Overlapping event priorities select 1 primary theme without discarding overlaps', () => {
  const state = createDefaultCalendarState();
  // On 2026-05-01 both Vesak Poya (priority 100) and May Day (priority 65) occur!
  const matches = getEventsOnDate(state.events, '2026-05-01');
  assert.ok(matches.length >= 2, 'Expected Vesak and May Day to overlap on 2026-05-01');

  const exec = resolveEffectExecution(state, 'home', '2026-05-01');
  assert.equal(exec.activeEvent?.id, 'vesak-poya');
  assert.ok(exec.overlappingEvents.some((e) => e.id === 'may-day'));

  // Unduvap Poya (exact primary date on 2026-12-23) beats Christmas pre-window, while still reporting overlap
  const dec23 = resolveEffectExecution(state, 'home', '2026-12-23');
  assert.equal(dec23.activeEvent?.id, 'unduvap-poya');
  assert.ok(dec23.overlappingEvents.some((e) => e.id === 'christmas'));
});

test('11. Manual activation and deactivation modes', () => {
  const state = createDefaultCalendarState();
  // Normal day with no event in auto mode
  assert.equal(resolveEffectExecution(state, 'home', '2026-12-05').activeEvent, null);

  // Manual override
  state.mode = 'manual';
  state.manualEventId = 'christmas';
  assert.equal(resolveEffectExecution(state, 'home', '2026-12-05').activeEvent?.id, 'christmas');

  // Off mode even on Christmas Day
  state.mode = 'off';
  assert.equal(resolveEffectExecution(state, 'home', '2026-12-25').activeEvent, null);
});

test('12. Trilingual names, classifications, and preset completeness', () => {
  const state = createDefaultCalendarState();
  for (const ev of state.events) {
    assert.ok(ev.names.en && ev.names.si && ev.names.ta, `Missing trilingual names for ${ev.id}`);
    assert.ok(EVENT_CATEGORIES.includes(ev.category), `Invalid category for ${ev.id}`);
    assert.ok(
      ['public_holiday', 'cultural_observance', 'international_event'].includes(
        ev.holidayClassification
      ),
      `Invalid classification for ${ev.id}`
    );
    const preset = getPresetById(ev.effectConfig.presetId);
    assert.equal(preset.id, ev.effectConfig.presetId, `Unknown preset for ${ev.id}`);
  }
  assert.ok(ANIMATION_PRESETS.length >= 16);
});

test('13. Asia/Colombo timezone helper returns valid YYYY-MM-DD', () => {
  const iso = getColomboTodayISO(new Date('2026-12-05T04:00:00Z'));
  assert.match(iso, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(iso, '2026-12-05');
});

test('14. sanitizeStateForPublish strips passcode and preserves published theme', () => {
  const state = createDefaultCalendarState();
  state.mode = 'manual';
  state.manualPresetId = 'christmas_snowfall';
  const pub = sanitizeStateForPublish(state);
  assert.equal('passcode' in pub, false);
  assert.equal(pub.mode, 'manual');
  assert.equal(pub.manualPresetId, 'christmas_snowfall');
  assert.ok(pub.publishedAt);
});
