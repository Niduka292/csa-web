import React, { useMemo, useRef, useState } from 'react';
import { Play, Pause, Search, Power, Check, Layers, Link2, Radio, RotateCcw } from 'lucide-react';
import HolidayEffectsOverlay from '../HolidayEffectsOverlay';
import LivePreviewSandbox from './LivePreviewSandbox';
import { ANIMATION_PRESETS, PRESET_GROUPS, getPresetById } from '../../data/animationPresets';
import { isPresetEnabled } from '../../data/sriLankaCalendarStore';

const THUMB_SETTINGS = {
  speed: 'calm',
  intensity: 'balanced',
  density: 'low',
  mobileBehavior: 'auto',
  respectReducedMotion: false,
  showGreetingPill: false,
};

function PresetCard({ preset, selected, disabled, usedBy, liveSource, onSelect }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      type="button"
      onClick={() => onSelect(preset.id)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
      className={`text-left rounded-2xl border overflow-hidden transition-all ${
        selected ? 'border-sky-400 shadow-lg shadow-sky-500/15' : 'border-white/10 hover:border-white/25'
      } ${disabled ? 'opacity-60' : ''}`}
    >
      <div className="relative h-32 bg-navy-950 bg-grid-navy">
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="font-display text-sm font-bold text-white/70">CSA USJ</span>
        </div>
        <HolidayEffectsOverlay
          contained
          animate={hover}
          preset={preset}
          settings={{ ...THUMB_SETTINGS, ...preset.defaultSettings, density: 'low' }}
        />
        <span
          className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-navy-950/85 border border-white/15"
          style={{ color: preset.accentColor }}
        >
          {preset.group}
        </span>
        {liveSource && (
          <span className="absolute top-2 right-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-emerald-500/25 text-emerald-200 border border-emerald-400/40">
            <Radio className="w-2.5 h-2.5" /> Live
          </span>
        )}
        <span className="absolute bottom-2 right-2 text-[9px] font-mono text-slate-400 bg-navy-950/70 px-1.5 rounded">
          {hover ? 'animating' : 'hover to animate'}
        </span>
      </div>
      <div className="p-3 bg-navy-900/70 space-y-1">
        <h4 className="font-display text-xs font-bold text-white leading-snug">{preset.name}</h4>
        <p className="text-[11px] text-slate-400 leading-snug">{preset.tagline}</p>
        <div className="flex flex-wrap items-center gap-1 pt-1">
          {disabled && (
            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase bg-rose-500/20 text-rose-300">Disabled</span>
          )}
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/10 text-slate-300">
            {usedBy} event{usedBy === 1 ? '' : 's'}
          </span>
          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-white/10 text-slate-300">
            {new Set(preset.layers).size} layers
          </span>
        </div>
      </div>
    </button>
  );
}

export default function PresetLibrary({ calendarState, onUpdateState, execution, notify, greetingLanguage }) {
  const [group, setGroup] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(ANIMATION_PRESETS[0].id);
  const [assignIds, setAssignIds] = useState([]);
  const [eventQuery, setEventQuery] = useState('');
  const current = useRef({});

  const usage = useMemo(() => {
    const map = {};
    for (const ev of calendarState.events) {
      const id = ev.effectConfig?.presetId;
      map[id] = (map[id] || 0) + 1;
    }
    return map;
  }, [calendarState.events]);

  const filtered = ANIMATION_PRESETS.filter((p) => {
    if (group !== 'All' && p.group !== group) return false;
    const q = query.trim().toLowerCase();
    return !q || p.name.toLowerCase().includes(q) || p.tagline.toLowerCase().includes(q) || p.group.toLowerCase().includes(q);
  });

  const selected = getPresetById(selectedId);
  const enabled = isPresetEnabled(calendarState, selected.id);
  const liveId = execution?.preset?.id;

  const settingsNow = () => {
    const { presetId, ...rest } = current.current;
    return rest;
  };

  const togglePresetEnabled = () => {
    const list = calendarState.disabledPresets || [];
    const next = enabled ? [...list, selected.id] : list.filter((id) => id !== selected.id);
    onUpdateState({ ...calendarState, disabledPresets: next });
    notify(enabled ? `Deactivated "${selected.name}". Events using it will not animate.` : `Activated "${selected.name}".`);
  };

  const useManually = () => {
    onUpdateState({
      ...calendarState,
      mode: 'manual',
      manualSource: 'preset',
      manualPresetId: selected.id,
      manualPresetSettings: settingsNow(),
    });
    notify(`Manual override live: "${selected.name}" (no calendar event needed).`);
  };

  const setStandby = () => {
    onUpdateState({
      ...calendarState,
      mode: 'hybrid',
      standbyPresetId: selected.id,
      standbySettings: settingsNow(),
    });
    notify(`Hybrid mode: "${selected.name}" shows on days without a scheduled event.`);
  };

  const backToAuto = () => {
    onUpdateState({ ...calendarState, mode: 'auto' });
    notify('Manual override cleared. Automatic schedule is in control.');
  };

  const toggleAssign = (id) =>
    setAssignIds((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]));

  const assign = () => {
    if (assignIds.length === 0) return;
    const now = new Date().toISOString();
    const s = settingsNow();
    onUpdateState({
      ...calendarState,
      events: calendarState.events.map((ev) =>
        assignIds.includes(ev.id)
          ? { ...ev, lastUpdatedAt: now, effectConfig: { ...ev.effectConfig, ...s, presetId: selected.id } }
          : ev
      ),
    });
    notify(`Assigned "${selected.name}" to ${assignIds.length} event(s).`);
    setAssignIds([]);
  };

  const events = calendarState.events.filter((ev) => {
    const q = eventQuery.trim().toLowerCase();
    return !q || ev.names.en.toLowerCase().includes(q) || ev.category.toLowerCase().includes(q);
  });

  const manualLive = calendarState.mode === 'manual' && calendarState.manualSource === 'preset';

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Animation Preset Library <span className="text-slate-400 font-normal">({ANIMATION_PRESETS.length} presets)</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Each preset is a composition of shared animation layers. Hover a card to animate its thumbnail; click to open full preview and controls.
            </p>
          </div>
          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search presets..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white placeholder-slate-500"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['All', ...PRESET_GROUPS].map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGroup(g)}
              className={`px-3 py-1 rounded-full text-xs ${
                group === g ? 'bg-sky-500 text-navy-950 font-semibold' : 'bg-navy-900 text-slate-300 border border-white/10 hover:text-white'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((p) => (
            <PresetCard
              key={p.id}
              preset={p}
              selected={p.id === selectedId}
              disabled={!isPresetEnabled(calendarState, p.id)}
              usedBy={usage[p.id] || 0}
              liveSource={liveId === p.id}
              onSelect={setSelectedId}
            />
          ))}
          {filtered.length === 0 && <p className="text-xs text-slate-500 col-span-full">No presets match.</p>}
        </div>
      </div>

      {/* Selected preset controls */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 border border-sky-400/25 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-white/10" style={{ color: selected.accentColor }}>
                {selected.group}
              </span>
              {!enabled && <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-rose-500/20 text-rose-300">Deactivated</span>}
              {liveId === selected.id && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300">
                  Live on website ({execution.source})
                </span>
              )}
            </div>
            <h3 className="font-display text-lg font-bold text-white">{selected.name}</h3>
            <p className="text-xs text-slate-300">{selected.description}</p>
            <p className="text-[11px] font-mono text-slate-500">Layers: {[...new Set(selected.layers)].join(' · ')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={togglePresetEnabled}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium border ${
                enabled ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200' : 'bg-rose-500/15 border-rose-400/30 text-rose-200'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              {enabled ? 'Active — click to deactivate' : 'Deactivated — click to activate'}
            </button>
            <button
              type="button"
              disabled={!enabled}
              onClick={useManually}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white text-navy-950 text-xs font-semibold hover:bg-sky-300 disabled:opacity-40"
            >
              <Play className="w-3.5 h-3.5" /> Use manually now
            </button>
            <button
              type="button"
              disabled={!enabled}
              onClick={setStandby}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-800 border border-white/10 text-white text-xs hover:border-sky-400/50 disabled:opacity-40"
              title="Hybrid mode: calendar events win, this preset fills days without events"
            >
              <Layers className="w-3.5 h-3.5" /> Set as hybrid standby
            </button>
            {calendarState.mode !== 'auto' && (
              <button
                type="button"
                onClick={backToAuto}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-navy-900 border border-white/10 text-sky-300 text-xs"
              >
                {manualLive ? <Pause className="w-3.5 h-3.5" /> : <RotateCcw className="w-3.5 h-3.5" />} Return to Auto
              </button>
            )}
          </div>
        </div>

        <LivePreviewSandbox
          key={selected.id}
          events={calendarState.events}
          initialPresetId={selected.id}
          greetingLanguage={greetingLanguage}
          onSettingsChange={(s) => {
            current.current = s;
          }}
          onApplySettingsToEvent={(eventId, cfg) => {
            const now = new Date().toISOString();
            onUpdateState({
              ...calendarState,
              events: calendarState.events.map((ev) =>
                ev.id === eventId ? { ...ev, lastUpdatedAt: now, effectConfig: { ...ev.effectConfig, ...cfg } } : ev
              ),
            });
            notify('Saved animation settings to event.');
          }}
        />

        {/* Multi-event assignment */}
        <div className="rounded-2xl bg-navy-900/60 border border-white/10 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h4 className="font-display text-sm font-bold text-white inline-flex items-center gap-2">
              <Link2 className="w-4 h-4 text-sky-400" /> Assign “{selected.name}” to events
            </h4>
            <div className="flex items-center gap-2">
              <input
                value={eventQuery}
                onChange={(e) => setEventQuery(e.target.value)}
                placeholder="Filter events..."
                className="px-3 py-1.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              />
              <button
                type="button"
                disabled={assignIds.length === 0 || !enabled}
                onClick={assign}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white text-navy-950 text-xs font-semibold disabled:opacity-40"
              >
                <Check className="w-3.5 h-3.5" /> Assign to {assignIds.length}
              </button>
            </div>
          </div>
          <p className="text-[11px] text-slate-400">Uses the speed, intensity and density currently set in the preview above. Event priorities and conflict rules are unchanged.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-1.5 max-h-56 overflow-y-auto pr-1">
            {events.map((ev) => {
              const on = assignIds.includes(ev.id);
              const already = ev.effectConfig?.presetId === selected.id;
              return (
                <label
                  key={ev.id}
                  className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg border text-xs cursor-pointer ${
                    on ? 'bg-sky-500/15 border-sky-400/50' : 'bg-navy-950/60 border-white/10'
                  }`}
                >
                  <input type="checkbox" checked={on} onChange={() => toggleAssign(ev.id)} className="accent-sky-400" />
                  <span className="truncate text-slate-200">{ev.names.en}</span>
                  {already && <span className="ml-auto text-[9px] font-mono text-emerald-300">current</span>}
                </label>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
