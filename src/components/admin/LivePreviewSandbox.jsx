import React, { useEffect, useState } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  Monitor,
  Smartphone,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import HolidayEffectsOverlay from '../HolidayEffectsOverlay';
import {
  ANIMATION_PRESETS,
  DEFAULT_ANIMATION_SETTINGS,
  TARGET_PAGE_OPTIONS,
  getPresetById,
} from '../../data/animationPresets';

export default function LivePreviewSandbox({
  events,
  initialEvent = null,
  initialPresetId = null,
  greetingLanguage = 'en',
  onApplySettingsToEvent,
  onSettingsChange,
}) {
  const standaloneSeed = !initialEvent && initialPresetId ? getPresetById(initialPresetId) : null;
  const defaultPresetId =
    initialEvent?.effectConfig?.presetId || standaloneSeed?.id || ANIMATION_PRESETS[0].id;
  const [selectedEventId, setSelectedEventId] = useState(
    initialEvent?.id || (standaloneSeed ? '' : events[0]?.id || '')
  );
  const [presetId, setPresetId] = useState(defaultPresetId);
  const [speed, setSpeed] = useState(
    initialEvent?.effectConfig?.speed || standaloneSeed?.defaultSettings.speed || DEFAULT_ANIMATION_SETTINGS.speed
  );
  const [intensity, setIntensity] = useState(
    initialEvent?.effectConfig?.intensity ||
      standaloneSeed?.defaultSettings.intensity ||
      DEFAULT_ANIMATION_SETTINGS.intensity
  );
  const [density, setDensity] = useState(
    initialEvent?.effectConfig?.density ||
      standaloneSeed?.defaultSettings.density ||
      DEFAULT_ANIMATION_SETTINGS.density
  );
  const [mobileBehavior, setMobileBehavior] = useState(
    initialEvent?.effectConfig?.mobileBehavior || DEFAULT_ANIMATION_SETTINGS.mobileBehavior
  );
  const [targetPage, setTargetPage] = useState('home');
  const [viewportMode, setViewportMode] = useState('desktop'); // 'desktop' | 'mobile'
  const [isPlaying, setIsPlaying] = useState(true);

  const selectedEvent = events.find((e) => e.id === selectedEventId) || null;
  const activePreset = getPresetById(presetId);

  useEffect(() => {
    onSettingsChange?.({ presetId, speed, intensity, density, mobileBehavior });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [presetId, speed, intensity, density, mobileBehavior]);

  const handleLoadFromEvent = (eventId) => {
    setSelectedEventId(eventId);
    const ev = events.find((e) => e.id === eventId);
    if (ev?.effectConfig) {
      setPresetId(ev.effectConfig.presetId || ANIMATION_PRESETS[0].id);
      setSpeed(ev.effectConfig.speed || 'calm');
      setIntensity(ev.effectConfig.intensity || 'subtle');
      setDensity(ev.effectConfig.density || 'medium');
      setMobileBehavior(ev.effectConfig.mobileBehavior || 'reduced');
      setIsPlaying(true);
    }
  };

  const handleReset = () => {
    const presetDefaults = activePreset.defaultSettings || DEFAULT_ANIMATION_SETTINGS;
    setSpeed(presetDefaults.speed || 'calm');
    setIntensity(presetDefaults.intensity || 'subtle');
    setDensity(presetDefaults.density || 'medium');
    setMobileBehavior('reduced');
    setIsPlaying(true);
  };

  return (
    <div className="space-y-6">
      <div className="px-4 py-3 rounded-2xl bg-sky-500/10 border border-sky-400/25 text-xs text-sky-200 flex items-center gap-2.5">
        <ShieldAlert className="w-4 h-4 text-sky-400 shrink-0" />
        <span>
          <strong>Safe Sandbox Mode:</strong> Changes tested here only affect this preview stage and are never published to the live website unless you click “Save Settings to Selected Event”.
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 glass-card rounded-3xl p-6 border border-white/10 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-bold text-white">Preview Controls</h2>
            <div className="flex items-center gap-2">
              {isPlaying ? (
                <button
                  type="button"
                  onClick={() => setIsPlaying(false)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-200 text-xs font-medium"
                >
                  <Square className="w-3 h-3" />
                  <span>Stop</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-medium"
                >
                  <Play className="w-3 h-3" />
                  <span>Start</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 border border-white/10 text-slate-300 hover:text-white text-xs"
                title="Reset animation settings"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">
              Load From Event (Optional)
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => handleLoadFromEvent(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950/90 border border-white/10 text-xs text-white"
            >
              <option value="">None — standalone preset</option>
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.names.en} ({ev.category})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5">
              Animation Preset
            </label>
            <select
              value={presetId}
              onChange={(e) => {
                setPresetId(e.target.value);
                setIsPlaying(true);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950/90 border border-white/10 text-xs text-white"
            >
              {ANIMATION_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-400 mt-1.5">{activePreset.description}</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Speed
              </label>
              <select
                value={speed}
                onChange={(e) => setSpeed(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              >
                <option value="calm">Calm</option>
                <option value="normal">Normal</option>
                <option value="lively">Lively</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Intensity
              </label>
              <select
                value={intensity}
                onChange={(e) => setIntensity(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              >
                <option value="subtle">Subtle</option>
                <option value="balanced">Balanced</option>
                <option value="festive">Festive</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Density
              </label>
              <select
                value={density}
                onChange={(e) => setDensity(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Mobile Behavior
              </label>
              <select
                value={mobileBehavior}
                onChange={(e) => setMobileBehavior(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              >
                <option value="auto">Full on Mobile</option>
                <option value="reduced">Reduced Particles</option>
                <option value="disabled">Disabled on Mobile</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
                Simulated Page
              </label>
              <select
                value={targetPage}
                onChange={(e) => setTargetPage(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              >
                {TARGET_PAGE_OPTIONS.filter((p) => p.id !== 'all').map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {selectedEvent && onApplySettingsToEvent && (
            <button
              type="button"
              onClick={() =>
                onApplySettingsToEvent(selectedEvent.id, {
                  presetId,
                  speed,
                  intensity,
                  density,
                  mobileBehavior,
                })
              }
              className="w-full py-2.5 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300 transition-colors"
            >
              Save Settings to “{selectedEvent.names.en}”
            </button>
          )}
        </div>

        {/* Visual Stage Column */}
        <div className="lg:col-span-7 glass-card rounded-3xl p-6 border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-base font-bold text-white">
              Viewport Stage ({viewportMode === 'desktop' ? 'Desktop' : 'Mobile 360px'})
            </h2>

            <div className="flex items-center gap-1.5 bg-navy-950/90 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setViewportMode('desktop')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  viewportMode === 'desktop'
                    ? 'bg-white text-navy-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewportMode('mobile')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs transition-colors ${
                  viewportMode === 'mobile'
                    ? 'bg-white text-navy-950 font-semibold'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          <div className="flex justify-center bg-navy-950/80 rounded-2xl p-4 border border-white/10">
            <div
              className={`relative rounded-2xl border border-white/15 bg-navy-950 bg-grid-navy overflow-hidden transition-all duration-300 ${
                viewportMode === 'mobile' ? 'w-[340px] h-[460px]' : 'w-full h-[460px]'
              }`}
            >
              {/* Mock of the real CSA USJ page so effects are judged over actual UI */}
              <div className="relative z-10 h-full flex flex-col">
                <div className="flex items-center justify-between px-3 pt-3">
                  <div className="px-3 py-1.5 rounded-xl bg-navy-900/70 border border-white/10 text-[11px] font-display font-bold text-white">
                    CSA <span className="text-sky-400">USJ</span>
                  </div>
                  {viewportMode === 'desktop' && (
                    <div className="flex items-center gap-1 bg-navy-900/60 border border-white/10 rounded-full px-2 py-1 text-[10px] text-slate-300">
                      <span className="px-2 py-0.5 rounded-full bg-white text-navy-950 font-semibold">Home</span>
                      <span className="px-2">Events</span>
                      <span className="px-2">Office Bearers</span>
                      <span className="px-2">Contact</span>
                    </div>
                  )}
                  <div className="px-3 py-1.5 rounded-full bg-white text-navy-950 text-[10px] font-semibold">Join</div>
                </div>

                <div className="flex-1 flex flex-col items-center justify-center text-center px-6 space-y-2.5">
                  <div className="px-3 py-1 rounded-full bg-navy-900/80 border border-sky-400/25 text-[10px] text-sky-300">
                    Faculty of Applied Sciences • USJ
                  </div>
                  <h3 className="font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight">
                    Computer Science <span className="text-gradient-cyan">Association</span>
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-300 max-w-sm">
                    Previewing <strong className="text-white">{activePreset.name}</strong> · {speed} speed · {intensity} · {density} density
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <span className="px-4 py-1.5 rounded-full bg-white text-navy-950 text-[10px] font-semibold">Explore Our Vision</span>
                    <span className="px-4 py-1.5 rounded-full bg-navy-900/80 border border-white/15 text-white text-[10px]">Event Gallery</span>
                  </div>
                </div>

                <div className={`grid gap-2 px-3 pb-3 ${viewportMode === 'mobile' ? 'grid-cols-1' : 'grid-cols-3'}`}>
                  {['Academic Excellence', 'Industry Synergy', 'Innovation & Impact'].slice(0, viewportMode === 'mobile' ? 1 : 3).map((t) => (
                    <div key={t} className="glass-card rounded-xl p-2.5 text-left">
                      <div className="text-[9px] font-mono text-sky-400 uppercase">{t}</div>
                      <div className="mt-0.5 text-[11px] font-bold text-white">Cultivating Computational Thinkers</div>
                    </div>
                  ))}
                </div>

                {selectedEvent && (
                  <div className="absolute bottom-3 right-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-900/88 border border-sky-400/25 text-[10px] text-slate-200 max-w-[80%]">
                    <Sparkles className="w-3 h-3 text-sky-400 shrink-0" />
                    <span className="truncate">
                      {selectedEvent.greetings?.[greetingLanguage] || selectedEvent.greetings?.en || selectedEvent.names.en}
                    </span>
                  </div>
                )}
              </div>

              {isPlaying && (
                <HolidayEffectsOverlay
                  contained
                  activeEvent={selectedEvent}
                  preset={activePreset}
                  greetingLanguage={greetingLanguage}
                  settings={{
                    speed,
                    intensity,
                    density,
                    mobileBehavior,
                    respectReducedMotion: false,
                    showGreetingPill: false,
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
