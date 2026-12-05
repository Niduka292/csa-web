import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  AlertCircle,
  CheckCircle2,
  Eye,
  Layers,
} from 'lucide-react';
import {
  getEventsOnDate,
  getEventLifecycleStatus,
  HOLIDAY_CLASSIFICATIONS,
} from '../../data/sriLankaCalendarStore';
import { getPresetById } from '../../data/animationPresets';

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function CalendarGridView({
  events,
  todayISO,
  language = 'en',
  onPreviewEvent,
  onSelectEventForEdit,
}) {
  const initialYear = Number(todayISO.slice(0, 4));
  const initialMonth = Number(todayISO.slice(5, 7)) - 1;

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [selectedISO, setSelectedISO] = useState(todayISO);

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const cells = [];

    for (let i = 0; i < firstDayOfWeek; i++) {
      cells.push({ empty: true, key: `empty-start-${i}` });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const iso = `${monthPrefix}-${String(day).padStart(2, '0')}`;
      const matches = getEventsOnDate(events, iso, { includeDisabled: true });
      cells.push({
        empty: false,
        day,
        iso,
        matches,
        key: iso,
      });
    }
    return cells;
  }, [events, monthPrefix, viewMonth, viewYear]);

  const selectedDayMatches = useMemo(
    () => getEventsOnDate(events, selectedISO, { includeDisabled: true }),
    [events, selectedISO]
  );

  const monthHighlights = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const cell of calendarCells) {
      if (cell.empty) continue;
      for (const m of cell.matches) {
        if (m.window.primaryDateISO.startsWith(monthPrefix) && !seen.has(m.event.id)) {
          seen.add(m.event.id);
          list.push({
            event: m.event,
            primaryDateISO: m.window.primaryDateISO,
            lifecycle: getEventLifecycleStatus(m.event, todayISO),
          });
        }
      }
    }
    return list.sort((a, b) => a.primaryDateISO.localeCompare(b.primaryDateISO));
  }, [calendarCells, monthPrefix, todayISO]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Month / Year Grid */}
        <div className="xl:col-span-8 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-sky-400" />
              <h2 className="font-display text-lg font-bold text-white">
                {MONTH_NAMES[viewMonth]} {viewYear}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrevMonth}
                className="p-2 rounded-xl bg-navy-900 border border-white/10 text-slate-300 hover:text-white"
                aria-label="Previous month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                aria-label="Select month"
                className="px-2.5 py-1.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
              >
                {MONTH_NAMES.map((name, idx) => (
                  <option key={name} value={idx}>
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                aria-label="Select year"
                className="px-2.5 py-1.5 rounded-xl bg-navy-950 border border-white/10 text-xs font-mono text-white"
              >
                {[2025, 2026, 2027, 2028, 2029].map((yr) => (
                  <option key={yr} value={yr}>
                    {yr}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={handleNextMonth}
                className="p-2 rounded-xl bg-navy-900 border border-white/10 text-slate-300 hover:text-white"
                aria-label="Next month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setViewYear(initialYear);
                  setViewMonth(initialMonth);
                  setSelectedISO(todayISO);
                }}
                className="px-3 py-1.5 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-300 text-xs font-medium hover:bg-sky-500/25"
              >
                Today
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-mono uppercase tracking-wider text-slate-400 pt-1">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="py-1">
                {wd}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {calendarCells.map((cell) => {
              if (cell.empty) {
                return <div key={cell.key} className="h-16 sm:h-20 rounded-xl bg-navy-950/30" />;
              }
              const isToday = cell.iso === todayISO;
              const isSelected = cell.iso === selectedISO;
              const enabledMatches = cell.matches.filter((m) => m.event.enabled);
              const primary = enabledMatches[0] || cell.matches[0];
              const hasOverlap = enabledMatches.length > 1;
              const preset = primary ? getPresetById(primary.event.effectConfig?.presetId) : null;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onClick={() => setSelectedISO(cell.iso)}
                  className={`h-16 sm:h-20 p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                    isSelected
                      ? 'bg-sky-500/20 border-sky-400 shadow-md shadow-sky-500/10'
                      : isToday
                        ? 'bg-navy-800/80 border-emerald-400/50'
                        : cell.matches.length > 0
                          ? 'bg-navy-900/80 border-white/15 hover:border-sky-400/40'
                          : 'bg-navy-950/60 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-mono ${
                        isToday ? 'text-emerald-300 font-bold' : 'text-slate-200'
                      }`}
                    >
                      {cell.day}
                    </span>
                    {hasOverlap && (
                      <span
                        title={`${enabledMatches.length} overlapping events`}
                        className="px-1 rounded text-[9px] font-mono bg-amber-500/20 text-amber-300"
                      >
                        +{enabledMatches.length - 1}
                      </span>
                    )}
                  </div>

                  {primary && (
                    <div className="w-full space-y-0.5">
                      <div
                        className="w-full h-1 rounded-full"
                        style={{
                          backgroundColor: primary.event.enabled
                            ? preset?.accentColor || '#38bdf8'
                            : '#475569',
                        }}
                      />
                      <p className="text-[9px] leading-tight text-slate-200 truncate">
                        {primary.event.names[language] || primary.event.names.en}
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Day Inspector */}
        <div className="xl:col-span-4 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-mono uppercase tracking-wider text-sky-400">
                  Selected Date (IST)
                </span>
                <h3 className="font-display text-lg font-bold text-white">{selectedISO}</h3>
              </div>
              {selectedISO === todayISO && (
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  Today
                </span>
              )}
            </div>

            {selectedDayMatches.length === 0 ? (
              <div className="p-5 rounded-2xl bg-navy-900/50 border border-white/10 text-xs text-slate-400 text-center">
                No Sri Lankan holidays or special effects scheduled for this date.
              </div>
            ) : (
              <div className="space-y-3">
                {selectedDayMatches.length > 1 && (
                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 flex items-start gap-2">
                    <Layers className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      Overlapping events detected. Highest priority enabled event runs as the primary visual theme; others remain listed below.
                    </span>
                  </div>
                )}

                {selectedDayMatches.map(({ event, window: win }, idx) => {
                  const isPrimaryWinner =
                    event.enabled &&
                    selectedDayMatches.find((m) => m.event.enabled)?.event.id === event.id;
                  const preset = getPresetById(event.effectConfig?.presetId);

                  return (
                    <div
                      key={`${event.id}-${idx}`}
                      className={`p-3.5 rounded-2xl border space-y-2 ${
                        isPrimaryWinner
                          ? 'bg-sky-500/10 border-sky-400/40'
                          : 'bg-navy-900/60 border-white/10'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {isPrimaryWinner && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-sky-500 text-navy-950 font-semibold">
                                Primary Theme
                              </span>
                            )}
                            {!event.enabled && (
                              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-slate-700 text-slate-300">
                                Disabled
                              </span>
                            )}
                            {event.dateStatus === 'provisional' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-amber-500/20 text-amber-300">
                                <AlertCircle className="w-2.5 h-2.5" />
                                Provisional
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-mono uppercase bg-emerald-500/15 text-emerald-300">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                Confirmed
                              </span>
                            )}
                          </div>
                          <h4 className="font-display text-sm font-bold text-white mt-1.5">
                            {event.names.en}
                          </h4>
                          <p className="text-xs text-slate-300">{event.names.si}</p>
                          <p className="text-xs text-slate-300">{event.names.ta}</p>
                        </div>
                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          P{event.priority}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-400 space-y-0.5 font-mono">
                        <div>{HOLIDAY_CLASSIFICATIONS[event.holidayClassification]}</div>
                        <div>
                          Window: {win.startISO} → {win.endISO}
                        </div>
                        <div>Preset: {preset.name}</div>
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => onPreviewEvent(event)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white text-navy-950 text-[11px] font-semibold hover:bg-sky-300"
                        >
                          <Eye className="w-3 h-3" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onSelectEventForEdit(event.id)}
                          className="px-2.5 py-1 rounded-lg bg-navy-800 border border-white/10 text-slate-200 text-[11px] hover:border-sky-400/40"
                        >
                          Edit Event
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Month Highlights */}
          <div className="pt-4 border-t border-white/10 space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Special Days in {MONTH_NAMES[viewMonth]} ({monthHighlights.length})
            </h4>
            {monthHighlights.length === 0 ? (
              <p className="text-xs text-slate-500">None scheduled in this month.</p>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {monthHighlights.map(({ event, primaryDateISO }) => (
                  <button
                    key={event.id}
                    type="button"
                    onClick={() => setSelectedISO(primaryDateISO)}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-navy-900/60 hover:bg-navy-800/80 text-left text-xs transition-colors"
                  >
                    <span className="truncate text-slate-200">
                      {event.names[language] || event.names.en}
                    </span>
                    <span className="font-mono text-[11px] text-sky-400 shrink-0">
                      {primaryDateISO.slice(5)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
