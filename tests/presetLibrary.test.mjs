import test from 'node:test';
import assert from 'node:assert/strict';

import { ANIMATION_PRESETS, getPresetById, PRESET_GROUPS } from '../src/data/animationPresets.js';
import { LAYERS, buildParticles, runFrame } from '../src/effects/layerLibrary.js';
import {
  createDefaultCalendarState,
  resolveEffectExecution,
  migratePresetAssignments,
} from '../src/data/sriLankaCalendarStore.js';

const REQUIRED_PRESETS = [
  'vesak_lanterns', 'poson_serenity', 'poya_moonlight', 'esala_ornaments',
  'avurudu_festive', 'thai_pongal_harvest', 'independence_national',
  'deepavali_lamps', 'maha_shivaratri',
  'ramadan_crescent', 'eid_fitr_celebration', 'eid_adha_geometry', 'milad_un_nabi',
  'christmas_snowfall', 'good_friday_solemn', 'easter_renewal',
  'new_year_fireworks', 'valentines_hearts', 'halloween_spooky', 'childrens_day_party',
  'world_environment_day', 'womens_day_blossoms', 'may_day_solidarity',
];

// Recording canvas-context stub so every layer's draw/pre code actually runs in Node.
function mockCtx() {
  const calls = { count: 0 };
  const grad = { addColorStop() {} };
  const target = {};
  return {
    calls,
    ctx: new Proxy(target, {
      get(t, prop) {
        if (prop in t) return t[prop];
        if (prop === 'createLinearGradient' || prop === 'createRadialGradient') return () => grad;
        return (...args) => { calls.count += 1; return undefined; };
      },
      set(t, prop, value) { t[prop] = value; return true; },
    }),
  };
}

const makeEnv = (palette, compact = false, tick = 0) => ({
  width: compact ? 360 : 1280, height: compact ? 640 : 720, speed: 0.68, alphaMult: 1,
  palette, tick, compact,
});

test('all 23 requested presets exist with metadata', () => {
  for (const id of REQUIRED_PRESETS) {
    const p = ANIMATION_PRESETS.find((x) => x.id === id);
    assert.ok(p, `missing preset ${id}`);
    assert.ok(PRESET_GROUPS.includes(p.group), `${id} group`);
    assert.ok(p.name && p.tagline && p.description && p.palette.length >= 3, `${id} metadata`);
  }
  assert.equal(new Set(ANIMATION_PRESETS.map((p) => p.id)).size, ANIMATION_PRESETS.length, 'unique ids');
});

test('every preset only references registered layers, and identities are distinct', () => {
  const signatures = new Set();
  for (const p of ANIMATION_PRESETS) {
    for (const l of p.layers) assert.ok(LAYERS[l], `${p.id} uses unknown layer ${l}`);
    signatures.add([...new Set(p.layers)].sort().join('|'));
  }
  // Presets that share the same layer set are limited to the intended Poya family / reuse
  assert.ok(signatures.size >= ANIMATION_PRESETS.length - 3, `too many identical layer compositions: ${signatures.size}`);
});

test('every preset renders on desktop and mobile across many frames without errors or runaway particles', () => {
  for (const p of ANIMATION_PRESETS) {
    for (const compact of [false, true]) {
      const env = makeEnv(p.palette, compact);
      const { ctx, calls } = mockCtx();
      const layers = [...new Set(p.layers)];
      const particles = buildParticles(layers, env, 1.45); // high density worst case
      assert.ok(particles.length <= 200, `${p.id} particle budget (${particles.length})`);
      for (let t = 0; t < 400; t++) {
        env.tick = t;
        runFrame(ctx, particles, layers, env, p.ambientGlow);
      }
      assert.ok(calls.count > 0, `${p.id} drew nothing`);
      for (const q of particles) {
        assert.ok(Number.isFinite(q.x) && Number.isFinite(q.y), `${p.id}/${q.layer} produced NaN position`);
      }
    }
  }
});

test('particle counts scale with density and shrink on mobile', () => {
  const p = getPresetById('christmas_snowfall');
  const layers = [...new Set(p.layers)];
  const low = buildParticles(layers, makeEnv(p.palette), 0.6).length;
  const high = buildParticles(layers, makeEnv(p.palette), 1.45).length;
  const mobile = buildParticles(layers, makeEnv(p.palette, true), 1).length;
  const desktop = buildParticles(layers, makeEnv(p.palette), 1).length;
  assert.ok(low < high);
  assert.ok(mobile < desktop);
});

test('Manual mode: standalone preset needs no calendar event', () => {
  const s = createDefaultCalendarState();
  s.mode = 'manual';
  s.manualSource = 'preset';
  s.manualPresetId = 'halloween_spooky';
  s.manualPresetSettings = { speed: 'lively', density: 'high' };
  const r = resolveEffectExecution(s, 'home', '2026-12-05');
  assert.equal(r.source, 'preset');
  assert.equal(r.activeEvent, null);
  assert.equal(r.preset.id, 'halloween_spooky');
  assert.equal(r.effectiveSettings.speed, 'lively');
  assert.equal(r.effectiveSettings.density, 'high');
});

test('Hybrid mode: scheduled event wins, standby fills empty days, manual overrides anything', () => {
  const s = createDefaultCalendarState();
  s.mode = 'hybrid';
  s.standbyPresetId = 'csa_tech_sparks';

  const empty = resolveEffectExecution(s, 'home', '2026-12-05');
  assert.equal(empty.source, 'standby');
  assert.equal(empty.preset.id, 'csa_tech_sparks');

  const xmas = resolveEffectExecution(s, 'home', '2026-12-25');
  assert.equal(xmas.source, 'event');
  assert.equal(xmas.activeEvent.id, 'christmas');

  // Auto mode on an empty day must still show nothing
  s.mode = 'auto';
  assert.equal(resolveEffectExecution(s, 'home', '2026-12-05').preset, null);

  // Manual override beats an active scheduled event
  s.mode = 'manual';
  s.manualSource = 'preset';
  s.manualPresetId = 'valentines_hearts';
  assert.equal(resolveEffectExecution(s, 'home', '2026-12-25').preset.id, 'valentines_hearts');
});

test('Hybrid keeps priority/conflict rules (Vesak beats May Day, overlaps reported)', () => {
  const s = createDefaultCalendarState();
  s.mode = 'hybrid';
  const r = resolveEffectExecution(s, 'home', '2026-05-01');
  assert.equal(r.activeEvent.id, 'vesak-poya');
  assert.ok(r.overlappingEvents.some((e) => e.id === 'may-day'));
});

test('Deactivated presets never render; next event with an enabled preset takes over', () => {
  const s = createDefaultCalendarState();
  s.disabledPresets = ['vesak_lanterns'];
  const r = resolveEffectExecution(s, 'home', '2026-05-01');
  assert.equal(r.activeEvent.id, 'may-day');
  assert.equal(r.preset.id, 'may_day_solidarity');

  s.mode = 'manual';
  s.manualSource = 'preset';
  s.manualPresetId = 'vesak_lanterns';
  const m = resolveEffectExecution(s, 'home', '2026-05-01');
  assert.equal(m.preset, null);
  assert.equal(m.suppressedPresetId, 'vesak_lanterns');
});

test('Multiple events can share one preset (assignment)', () => {
  const s = createDefaultCalendarState();
  for (const id of ['may-day', 'womens-day']) {
    const ev = s.events.find((e) => e.id === id);
    ev.effectConfig.presetId = 'csa_tech_sparks';
  }
  assert.equal(resolveEffectExecution(s, 'home', '2026-03-08').preset.id, 'csa_tech_sparks');
  assert.equal(resolveEffectExecution(s, 'home', '2026-05-01').activeEvent.id, 'vesak-poya');
});

test('Default events use dedicated presets; all event presets exist', () => {
  const s = createDefaultCalendarState();
  const expect = {
    'ramadan-start': 'ramadan_crescent', 'eid-ul-fitr': 'eid_fitr_celebration',
    'eid-ul-adha': 'eid_adha_geometry', 'milad-un-nabi': 'milad_un_nabi',
    'esala-poya': 'esala_ornaments', 'may-day': 'may_day_solidarity',
    'womens-day': 'womens_day_blossoms', 'world-environment-day': 'world_environment_day',
    'childrens-day': 'childrens_day_party', 'new-year-day': 'new_year_fireworks',
    'new-years-eve': 'new_year_fireworks', halloween: 'halloween_spooky',
    'valentines-day': 'valentines_hearts', 'thai-pongal': 'thai_pongal_harvest',
    deepavali: 'deepavali_lamps', 'maha-shivaratri': 'maha_shivaratri',
    'good-friday': 'good_friday_solemn', 'easter-sunday': 'easter_renewal',
    christmas: 'christmas_snowfall', 'independence-day': 'independence_national',
    'sinhala-tamil-new-year': 'avurudu_festive', 'vesak-poya': 'vesak_lanterns',
    'poson-poya': 'poson_serenity', 'duruthu-poya': 'poya_moonlight',
  };
  for (const [id, preset] of Object.entries(expect)) {
    assert.equal(s.events.find((e) => e.id === id).effectConfig.presetId, preset, id);
  }
  for (const e of s.events) assert.equal(getPresetById(e.effectConfig.presetId).id, e.effectConfig.presetId);
});

test('Migration upgrades only untouched old defaults and preserves admin choices', () => {
  const s = createDefaultCalendarState();
  s.presetLibraryVersion = 2;
  s.events.find((e) => e.id === 'may-day').effectConfig.presetId = 'independence_national'; // old default
  s.events.find((e) => e.id === 'womens-day').effectConfig.presetId = 'valentines_hearts'; // admin changed
  s.events.find((e) => e.id === 'eid-ul-fitr').effectConfig.presetId = 'ramadan_eid'; // old default
  const m = migratePresetAssignments(s);
  assert.equal(m.events.find((e) => e.id === 'may-day').effectConfig.presetId, 'may_day_solidarity');
  assert.equal(m.events.find((e) => e.id === 'womens-day').effectConfig.presetId, 'valentines_hearts');
  assert.equal(m.events.find((e) => e.id === 'eid-ul-fitr').effectConfig.presetId, 'eid_fitr_celebration');
  assert.equal(m.presetLibraryVersion, 3);
});
