import React, { useState, useMemo } from 'react';
import {
  Lock,
  Unlock,
  Sparkles,
  Calendar,
  Eye,
  EyeOff,
  Sliders,
  Plus,
  Trash2,
  RotateCcw,
  Check,
  Search,
  ArrowLeft,
  Download,
  Upload,
  Shield,
  Play,
  Edit3,
  AlertCircle,
  CheckCircle2,
  Layers,
  Globe,
  CloudUpload,
} from 'lucide-react';
import {
  EVENT_CATEGORIES,
  HOLIDAY_CLASSIFICATIONS,
  DEFAULT_ADMIN_PASSCODE,
  getColomboTodayISO,
  getEventLifecycleStatus,
  resetCalendarState,
  mergeAnnualCalendarUpdate,
  loadCloudSyncConfig,
  saveCloudSyncConfig,
  publishRemoteCalendarState,
  sanitizeStateForPublish,
} from '../data/sriLankaCalendarStore';
import { ANIMATION_PRESETS, TARGET_PAGE_OPTIONS, getPresetById } from '../data/animationPresets';
import CalendarGridView from './admin/CalendarGridView';
import PresetLibrary from './admin/PresetLibrary';
import LivePreviewSandbox from './admin/LivePreviewSandbox';

const SESSION_AUTH_KEY = 'csa_admin_unlocked_v1';
const STATUS_FILTERS = ['All', 'Active', 'Upcoming', 'Expired', 'Disabled', 'Provisional'];

export default function HiddenAdminPanel({
  calendarState,
  onUpdateState,
  execution,
  onExitAdmin,
}) {
  const [unlocked, setUnlocked] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.sessionStorage.getItem(SESSION_AUTH_KEY) === 'true';
  });
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);

  const [activeTab, setActiveTab] = useState('calendar'); // 'calendar' | 'events' | 'preview' | 'data'
  const [previewEventSeed, setPreviewEventSeed] = useState(null);

  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const [showAddForm, setShowAddForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    nameEn: '',
    nameSi: '',
    nameTa: '',
    greetingEn: '',
    category: 'Custom',
    holidayClassification: 'cultural_observance',
    recurrenceType: 'one_time',
    datesText: '',
    daysBefore: 0,
    daysAfter: 0,
    priority: 70,
    targetPages: ['all'],
    presetId: 'csa_tech_sparks',
    speed: 'calm',
    intensity: 'subtle',
    density: 'medium',
    mobileBehavior: 'reduced',
    dateStatus: 'confirmed',
    source: 'CSA USJ Admin Console',
  });

  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  const [newPasscode, setNewPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');

  const [cloudSync, setCloudSync] = useState(() => loadCloudSyncConfig());
  const [isPublishing, setIsPublishing] = useState(false);

  const todayISO = getColomboTodayISO();

  const notify = (msg) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3600);
  };

  const handlePublishLive = async () => {
    if (!cloudSync?.apiUrl?.trim()) {
      setActiveTab('data');
      notify('Configure a Cloud Sync API URL below (or download calendar-config.json) to publish to all visitors.');
      return;
    }
    setIsPublishing(true);
    try {
      await publishRemoteCalendarState(calendarState, cloudSync);
      notify('Published live! All website visitors on desktop and mobile will now see this active theme.');
    } catch (err) {
      notify(err?.message || 'Failed to publish to Cloud Sync URL.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDownloadPublicConfig = () => {
    const payload = sanitizeStateForPublish(calendarState);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'calendar-config.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded calendar-config.json — place it in public/calendar-config.json and deploy for all visitors.');
  };

  const handleUnlock = (e) => {
    e.preventDefault();
    const expected = calendarState.passcode || DEFAULT_ADMIN_PASSCODE;
    if (passcodeInput.trim() === expected) {
      setUnlocked(true);
      setAuthError('');
      setPasscodeInput('');
      window.sessionStorage.setItem(SESSION_AUTH_KEY, 'true');
    } else {
      setAuthError('Invalid passcode. Please try again.');
    }
  };

  const handleLock = () => {
    setUnlocked(false);
    window.sessionStorage.removeItem(SESSION_AUTH_KEY);
    onExitAdmin();
  };

  const enrichedEvents = useMemo(() => {
    return (calendarState.events || []).map((ev) => ({
      event: ev,
      lifecycle: getEventLifecycleStatus(ev, todayISO),
    }));
  }, [calendarState.events, todayISO]);

  const counts = useMemo(() => {
    const summary = { active: 0, upcoming: 0, expired: 0, disabled: 0, provisional: 0 };
    for (const item of enrichedEvents) {
      summary[item.lifecycle.status] = (summary[item.lifecycle.status] || 0) + 1;
      if (item.event.dateStatus === 'provisional') summary.provisional += 1;
    }
    return summary;
  }, [enrichedEvents]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedEvents
      .filter(({ event, lifecycle }) => {
        if (categoryFilter !== 'All' && event.category !== categoryFilter) return false;
        if (statusFilter === 'Active' && lifecycle.status !== 'active') return false;
        if (statusFilter === 'Upcoming' && lifecycle.status !== 'upcoming') return false;
        if (statusFilter === 'Expired' && lifecycle.status !== 'expired') return false;
        if (statusFilter === 'Disabled' && lifecycle.status !== 'disabled') return false;
        if (statusFilter === 'Provisional' && event.dateStatus !== 'provisional') return false;
        if (!q) return true;
        return (
          event.names.en.toLowerCase().includes(q) ||
          (event.names.si || '').toLowerCase().includes(q) ||
          (event.names.ta || '').toLowerCase().includes(q) ||
          event.category.toLowerCase().includes(q) ||
          (event.source || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const rank = { active: 0, upcoming: 1, disabled: 2, expired: 3 };
        const rDiff = rank[a.lifecycle.status] - rank[b.lifecycle.status];
        if (rDiff !== 0) return rDiff;
        const aDate = a.lifecycle.nextDateISO || a.lifecycle.lastDateISO || '9999-99-99';
        const bDate = b.lifecycle.nextDateISO || b.lifecycle.lastDateISO || '9999-99-99';
        return aDate.localeCompare(bDate);
      });
  }, [enrichedEvents, categoryFilter, statusFilter, searchQuery]);

  const updateEventById = (id, updater) => {
    const nowStamp = new Date().toISOString();
    onUpdateState({
      ...calendarState,
      events: calendarState.events.map((ev) =>
        ev.id === id ? { ...updater(ev), lastUpdatedAt: nowStamp } : ev
      ),
    });
  };

  const handleManualActivate = (eventId) => {
    const target = calendarState.events.find((e) => e.id === eventId);
    onUpdateState({
      ...calendarState,
      mode: 'manual',
      manualSource: 'event',
      manualEventId: eventId,
    });
    notify(`Manually activated: ${target?.names.en || eventId}`);
  };

  const handleOpenPreview = (event) => {
    setPreviewEventSeed(event);
    setActiveTab('preview');
  };

  const handleCreateCustomEvent = (e) => {
    e.preventDefault();
    const rawTokens = newEvent.datesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const validDates =
      newEvent.recurrenceType === 'annual_fixed'
        ? rawTokens.map((t) => (t.length === 10 ? t.slice(5) : t)).filter((t) => /^\d{2}-\d{2}$/.test(t))
        : rawTokens.filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t));

    if (!newEvent.nameEn.trim() || validDates.length === 0) {
      notify(
        newEvent.recurrenceType === 'annual_fixed'
          ? 'Enter an English name and at least one MM-DD date.'
          : 'Enter an English name and at least one YYYY-MM-DD date.'
      );
      return;
    }

    const nowStamp = new Date().toISOString();
    const created = {
      id: `custom-${Date.now()}`,
      names: {
        en: newEvent.nameEn.trim(),
        si: newEvent.nameSi.trim() || newEvent.nameEn.trim(),
        ta: newEvent.nameTa.trim() || newEvent.nameEn.trim(),
      },
      greetings: {
        en: newEvent.greetingEn.trim() || newEvent.nameEn.trim(),
        si: newEvent.nameSi.trim() || newEvent.nameEn.trim(),
        ta: newEvent.nameTa.trim() || newEvent.nameEn.trim(),
      },
      category: newEvent.category,
      holidayClassification: newEvent.holidayClassification,
      calendarSystem: 'gregorian',
      recurrence:
        newEvent.recurrenceType === 'annual_fixed'
          ? { type: 'annual_fixed', monthDays: validDates }
          : { type: newEvent.recurrenceType, dates: validDates },
      dateStatus: newEvent.dateStatus,
      source: newEvent.source.trim() || 'CSA USJ Admin Console',
      activationWindow: {
        daysBefore: Math.max(0, Number(newEvent.daysBefore) || 0),
        daysAfter: Math.max(0, Number(newEvent.daysAfter) || 0),
      },
      priority: Number(newEvent.priority) || 70,
      targetPages: newEvent.targetPages.length > 0 ? newEvent.targetPages : ['all'],
      effectConfig: {
        presetId: newEvent.presetId,
        speed: newEvent.speed,
        intensity: newEvent.intensity,
        density: newEvent.density,
        mobileBehavior: newEvent.mobileBehavior,
        showBanner: true,
      },
      enabled: true,
      isCustom: true,
      createdAt: nowStamp,
      lastUpdatedAt: nowStamp,
    };

    onUpdateState({
      ...calendarState,
      events: [created, ...calendarState.events],
    });
    setShowAddForm(false);
    setNewEvent({
      ...newEvent,
      nameEn: '',
      nameSi: '',
      nameTa: '',
      greetingEn: '',
      datesText: '',
    });
    notify(`Created custom event "${created.names.en}".`);
  };

  const startEditing = (ev) => {
    setEditingId(ev.id);
    const dateTokens =
      ev.recurrence.type === 'annual_fixed'
        ? ev.recurrence.monthDays || []
        : ev.recurrence.dates || [];

    setEditDraft({
      nameEn: ev.names.en,
      nameSi: ev.names.si || '',
      nameTa: ev.names.ta || '',
      greetingEn: ev.greetings?.en || '',
      category: ev.category,
      holidayClassification: ev.holidayClassification,
      recurrenceType: ev.recurrence.type,
      datesText: dateTokens.join(', '),
      daysBefore: ev.activationWindow?.daysBefore ?? 0,
      daysAfter: ev.activationWindow?.daysAfter ?? 0,
      priority: ev.priority ?? 80,
      dateStatus: ev.dateStatus || 'confirmed',
      source: ev.source || '',
      targetPages: ev.targetPages || ['all'],
      presetId: ev.effectConfig?.presetId || ANIMATION_PRESETS[0].id,
      speed: ev.effectConfig?.speed || 'calm',
      intensity: ev.effectConfig?.intensity || 'subtle',
      density: ev.effectConfig?.density || 'medium',
      mobileBehavior: ev.effectConfig?.mobileBehavior || 'reduced',
    });
  };

  const saveEdit = (id) => {
    if (!editDraft) return;
    const tokens = editDraft.datesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const validDates =
      editDraft.recurrenceType === 'annual_fixed'
        ? tokens.map((t) => (t.length === 10 ? t.slice(5) : t)).filter((t) => /^\d{2}-\d{2}$/.test(t))
        : tokens.filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t));

    if (!editDraft.nameEn.trim() || validDates.length === 0) {
      notify('Please provide a valid English name and date format.');
      return;
    }

    updateEventById(id, (ev) => ({
      ...ev,
      names: {
        en: editDraft.nameEn.trim(),
        si: editDraft.nameSi.trim() || editDraft.nameEn.trim(),
        ta: editDraft.nameTa.trim() || editDraft.nameEn.trim(),
      },
      greetings: {
        ...ev.greetings,
        en: editDraft.greetingEn.trim() || editDraft.nameEn.trim(),
      },
      category: editDraft.category,
      holidayClassification: editDraft.holidayClassification,
      recurrence:
        editDraft.recurrenceType === 'annual_fixed'
          ? { type: 'annual_fixed', monthDays: validDates }
          : { type: editDraft.recurrenceType, dates: validDates },
      dateStatus: editDraft.dateStatus,
      source: editDraft.source.trim(),
      activationWindow: {
        daysBefore: Math.max(0, Number(editDraft.daysBefore) || 0),
        daysAfter: Math.max(0, Number(editDraft.daysAfter) || 0),
      },
      priority: Number(editDraft.priority) || 80,
      targetPages: editDraft.targetPages.length > 0 ? editDraft.targetPages : ['all'],
      effectConfig: {
        ...ev.effectConfig,
        presetId: editDraft.presetId,
        speed: editDraft.speed,
        intensity: editDraft.intensity,
        density: editDraft.density,
        mobileBehavior: editDraft.mobileBehavior,
      },
    }));

    setEditingId(null);
    setEditDraft(null);
    notify('Event details & schedule updated.');
  };

  const handleDeleteCustomEvent = (id) => {
    const nextEvents = calendarState.events.filter((e) => e.id !== id);
    onUpdateState({
      ...calendarState,
      manualEventId:
        calendarState.manualEventId === id ? nextEvents[0]?.id || '' : calendarState.manualEventId,
      events: nextEvents,
    });
    notify('Custom event deleted.');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(calendarState, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sl-calendar-effects-${todayISO}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported full calendar & effects configuration.');
  };

  const handleDownloadGazetteTemplate = () => {
    const template = {
      source: 'Ministry of Public Administration Gazette (2028)',
      events: [
        {
          id: 'vesak-poya',
          dateStatus: 'confirmed',
          source: 'Ministry of Public Administration Gazette (2028)',
          recurrence: { type: 'annual_variable', dates: ['2028-05-08', '2028-05-09'] },
        },
        {
          id: 'eid-ul-fitr',
          dateStatus: 'confirmed',
          source: 'Colombo Grand Mosque Confirmation (2028)',
          recurrence: { type: 'annual_variable', dates: ['2028-02-27'] },
        },
      ],
    };
    const blob = new Blob([JSON.stringify(template, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sl-annual-gazette-update-template.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded annual gazette update template.');
  };

  const handleImportCalendarJson = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || ''));
        if (parsed.version === 2 && Array.isArray(parsed.events)) {
          onUpdateState({ ...calendarState, ...parsed });
          notify('Full calendar configuration restored.');
        } else if (Array.isArray(parsed.events) || Array.isArray(parsed)) {
          const merged = mergeAnnualCalendarUpdate(calendarState, parsed);
          onUpdateState(merged);
          notify('Annual Sri Lankan calendar dates merged successfully.');
        } else {
          notify('Unrecognized JSON format.');
        }
      } catch {
        notify('Invalid JSON file.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleUpdatePasscode = (e) => {
    e.preventDefault();
    if (newPasscode.trim().length < 4) {
      notify('Passcode must be at least 4 characters.');
      return;
    }
    if (newPasscode.trim() !== confirmPasscode.trim()) {
      notify('Passcodes do not match.');
      return;
    }
    onUpdateState({ ...calendarState, passcode: newPasscode.trim() });
    setNewPasscode('');
    setConfirmPasscode('');
    notify('Admin passcode updated.');
  };

  const toggleTargetPage = (currentList, pageId) => {
    if (pageId === 'all') return ['all'];
    const withoutAll = currentList.filter((p) => p !== 'all');
    const exists = withoutAll.includes(pageId);
    const next = exists ? withoutAll.filter((p) => p !== pageId) : [...withoutAll, pageId];
    return next.length === 0 ? ['all'] : next;
  };

  // ===========================================================================
  // PASSCODE GATE
  // ===========================================================================
  if (!unlocked) {
    return (
      <section className="relative z-40 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="glass-card max-w-md w-full rounded-3xl p-8 border border-white/15 shadow-2xl">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 mb-5">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">Restricted Console</h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Enter the administrator passcode to access the Sri Lankan Calendar &amp; Special Effects Manager.
          </p>

          <form onSubmit={handleUnlock} className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
                Passcode
              </label>
              <div className="relative">
                <input
                  type={showPasscode ? 'text' : 'password'}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  placeholder="Enter admin passcode"
                  autoFocus
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-navy-950/90 border border-white/10 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPasscode((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  aria-label="Toggle passcode visibility"
                >
                  {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && <p className="text-xs text-rose-400 font-medium">{authError}</p>}

            <div className="flex items-center gap-3 pt-1">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-navy-950 font-semibold text-sm hover:bg-sky-300 transition-colors"
              >
                <Unlock className="w-4 h-4" />
                <span>Unlock Manager</span>
              </button>
              <button
                type="button"
                onClick={onExitAdmin}
                className="px-4 py-3 rounded-xl bg-navy-900/90 border border-white/10 text-slate-300 hover:text-white text-sm transition-colors"
              >
                Back
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  // ===========================================================================
  // MAIN ADMIN CONSOLE: SRI LANKAN CALENDAR & SPECIAL EFFECTS MANAGER
  // ===========================================================================
  return (
    <section className="relative z-40 min-h-screen py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="glass-card rounded-3xl p-5 sm:p-6 border border-white/15 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-bold text-white">
                  Sri Lankan Calendar &amp; Special Effects Manager
                </h1>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/15 text-amber-300 border border-amber-400/30">
                  Hidden Admin
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1 font-mono">
                Asia/Colombo (IST): <span className="text-slate-200">{todayISO}</span> •{' '}
                {execution?.preset ? (
                  <span className="text-emerald-400">
                    Live Theme: {execution.activeEvent ? execution.activeEvent.names.en : `Standalone (${execution.source})`} (
                    {execution.preset.name}) [{execution.mode}]
                  </span>
                ) : (
                  <span>
                    No active theme ({execution?.mode})
                    {execution?.suppressedPresetId ? ' — preset deactivated in library' : ''}
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-navy-900 border border-white/10 text-xs">
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <select
                value={calendarState.greetingLanguage || 'en'}
                onChange={(e) =>
                  onUpdateState({ ...calendarState, greetingLanguage: e.target.value })
                }
                aria-label="Greeting display language"
                className="bg-transparent text-white text-xs focus:outline-none"
              >
                <option value="en" className="bg-navy-950">English</option>
                <option value="si" className="bg-navy-950">සිංහල</option>
                <option value="ta" className="bg-navy-950">தமிழ்</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handlePublishLive}
              disabled={isPublishing}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 text-navy-950 font-semibold text-xs hover:bg-sky-400 disabled:opacity-50 transition-colors"
              title={
                cloudSync?.apiUrl
                  ? 'Push active theme & calendar to all visitors immediately'
                  : 'Set up Cloud Sync URL to publish live to all visitors'
              }
            >
              <CloudUpload className="w-3.5 h-3.5" />
              <span>{isPublishing ? 'Publishing...' : 'Publish to All Visitors'}</span>
            </button>

            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>View Website</span>
            </button>

            <button
              type="button"
              onClick={handleLock}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-navy-900 border border-white/10 text-slate-300 hover:text-white text-xs transition-colors"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Lock &amp; Exit</span>
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-200 text-xs font-medium flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* Mode & Summary Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                Activation Mode
              </h2>
              {execution?.overlappingEvents?.length > 1 && (
                <span className="inline-flex items-center gap-1.5 text-xs text-amber-300 font-mono">
                  <Layers className="w-3.5 h-3.5" />
                  {execution.overlappingEvents.length} overlapping events today (Priority winner active)
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {[
                {
                  id: 'auto',
                  title: 'Auto Schedule',
                  desc: 'Activates automatically via Asia/Colombo calendar & priority rules',
                },
                {
                  id: 'hybrid',
                  title: 'Hybrid',
                  desc: 'Calendar events run automatically; a standby preset fills days with no event',
                },
                {
                  id: 'manual',
                  title: 'Manual Override',
                  desc: 'Force an event effect or any standalone preset ON regardless of date',
                },
                {
                  id: 'off',
                  title: 'All Effects Off',
                  desc: 'Pauses all website animations cleanly',
                },
              ].map((m) => {
                const active = calendarState.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      onUpdateState({ ...calendarState, mode: m.id });
                      notify(`Switched mode to ${m.title}.`);
                    }}
                    className={`text-left p-3.5 rounded-2xl border transition-all ${
                      active
                        ? 'bg-sky-500/15 border-sky-400/60 shadow-md shadow-sky-500/10'
                        : 'bg-navy-900/60 border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-white">{m.title}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          active ? 'bg-sky-400' : 'bg-slate-600'
                        }`}
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400 leading-relaxed">{m.desc}</p>
                  </button>
                );
              })}
            </div>

            {calendarState.mode === 'hybrid' && (
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 pt-1">
                <span className="text-[11px] font-mono uppercase text-slate-400">Standby preset:</span>
                <select
                  value={calendarState.standbyPresetId}
                  onChange={(e) => onUpdateState({ ...calendarState, standbyPresetId: e.target.value })}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                >
                  {ANIMATION_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {calendarState.mode === 'manual' && (
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center gap-1.5">
                  {[
                    { id: 'event', label: 'Calendar event' },
                    { id: 'preset', label: 'Standalone preset' },
                  ].map((src) => (
                    <button
                      key={src.id}
                      type="button"
                      onClick={() => onUpdateState({ ...calendarState, manualSource: src.id })}
                      className={`px-3 py-1 rounded-full text-xs ${
                        (calendarState.manualSource || 'event') === src.id
                          ? 'bg-white text-navy-950 font-semibold'
                          : 'bg-navy-900 text-slate-300 border border-white/10'
                      }`}
                    >
                      {src.label}
                    </button>
                  ))}
                </div>
              <div className="flex flex-col sm:flex-row gap-3">
                {calendarState.manualSource === 'preset' ? (
                  <select
                    value={calendarState.manualPresetId}
                    onChange={(e) => onUpdateState({ ...calendarState, manualPresetId: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  >
                    {ANIMATION_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                ) : (
                <select
                  value={calendarState.manualEventId}
                  onChange={(e) =>
                    onUpdateState({ ...calendarState, manualEventId: e.target.value })
                  }
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                >
                  {calendarState.events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.names.en} — {getPresetById(ev.effectConfig?.presetId).name}
                    </option>
                  ))}
                </select>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateState({ ...calendarState, mode: 'auto' });
                    notify('Returned to Auto Schedule mode.');
                  }}
                  className="px-4 py-2 rounded-xl bg-navy-800 border border-white/10 text-sky-300 text-xs hover:bg-navy-700"
                >
                  Revert to Auto
                </button>
              </div>
              </div>
            )}
          </div>

          {/* Lifecycle Status Overview */}
          <div className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 border border-white/10 flex flex-col justify-between space-y-4">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
              Calendar Health &amp; Status Counts
            </h2>
            <div className="grid grid-cols-5 gap-2 text-center">
              {[
                { label: 'Active', val: counts.active, cls: 'text-emerald-300 border-emerald-400/30 bg-emerald-500/10', filter: 'Active' },
                { label: 'Upcoming', val: counts.upcoming, cls: 'text-sky-300 border-sky-400/30 bg-sky-500/10', filter: 'Upcoming' },
                { label: 'Expired', val: counts.expired, cls: 'text-slate-300 border-white/15 bg-navy-900/70', filter: 'Expired' },
                { label: 'Disabled', val: counts.disabled, cls: 'text-rose-300 border-rose-400/25 bg-rose-500/10', filter: 'Disabled' },
                { label: 'Provisional', val: counts.provisional, cls: 'text-amber-300 border-amber-400/30 bg-amber-500/10', filter: 'Provisional' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => {
                    setStatusFilter(s.filter);
                    setActiveTab('events');
                  }}
                  className={`p-2.5 rounded-2xl border transition-transform hover:scale-[1.02] ${s.cls}`}
                >
                  <div className="font-display text-lg font-bold">{s.val}</div>
                  <div className="text-[10px] font-mono uppercase">{s.label}</div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Click any status counter above to inspect matching events. Shortcut:{' '}
              <kbd className="px-1.5 py-0.5 rounded bg-navy-900 border border-white/15 font-mono text-slate-200">
                Ctrl+Shift+A
              </kbd>
            </p>
          </div>
        </div>

        {/* Manager Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'calendar', label: 'Calendar View', icon: Calendar },
            { id: 'events', label: 'Events & Schedules', icon: Sliders },
            { id: 'library', label: 'Preset Library', icon: Layers },
            { id: 'preview', label: 'Live Preview Sandbox', icon: Eye },
            { id: 'data', label: 'Gazette Data & Security', icon: Shield },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  active
                    ? 'bg-white text-navy-950 font-semibold shadow-md shadow-white/10'
                    : 'bg-navy-900/80 text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ===================================================================
            TAB 1: CALENDAR VIEW
        =================================================================== */}
        {activeTab === 'calendar' && (
          <CalendarGridView
            events={calendarState.events}
            todayISO={todayISO}
            language={calendarState.greetingLanguage || 'en'}
            onPreviewEvent={handleOpenPreview}
            onSelectEventForEdit={(id) => {
              const found = calendarState.events.find((e) => e.id === id);
              if (found) {
                setActiveTab('events');
                startEditing(found);
              }
            }}
          />
        )}

        {/* ===================================================================
            TAB 2: EVENTS & SCHEDULES MANAGER
        =================================================================== */}
        {activeTab === 'events' && (
          <div className="space-y-5">
            {/* Toolbar */}
            <div className="glass-card rounded-3xl p-5 border border-white/10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  {['All', ...EVENT_CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-3 py-1 rounded-full text-xs transition-all ${
                        categoryFilter === cat
                          ? 'bg-sky-500 text-navy-950 font-semibold'
                          : 'bg-navy-900 text-slate-300 border border-white/10 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:w-64">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search EN / සිංහල / தமிழ்..."
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-navy-950 border border-white/10 text-xs text-white placeholder-slate-500"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowAddForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{showAddForm ? 'Close Form' : 'Add Custom Event'}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                <span className="text-[11px] font-mono uppercase text-slate-400 mr-2">Status:</span>
                {STATUS_FILTERS.map((sf) => (
                  <button
                    key={sf}
                    type="button"
                    onClick={() => setStatusFilter(sf)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono transition-colors ${
                      statusFilter === sf
                        ? 'bg-white/15 text-white border border-sky-400/50'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {sf}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Custom Event Form */}
            {showAddForm && (
              <form
                onSubmit={handleCreateCustomEvent}
                className="glass-card rounded-3xl p-6 border border-sky-400/30 space-y-4"
              >
                <h3 className="font-display text-base font-bold text-white">
                  Create Custom Special Day / Event
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Event Name (English) *"
                    value={newEvent.nameEn}
                    onChange={(e) => setNewEvent({ ...newEvent, nameEn: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Event Name (සිංහල)"
                    value={newEvent.nameSi}
                    onChange={(e) => setNewEvent({ ...newEvent, nameSi: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="text"
                    placeholder="Event Name (தமிழ்)"
                    value={newEvent.nameTa}
                    onChange={(e) => setNewEvent({ ...newEvent, nameTa: e.target.value })}
                    className="px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <select
                    value={newEvent.category}
                    onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  >
                    {EVENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={newEvent.holidayClassification}
                    onChange={(e) =>
                      setNewEvent({ ...newEvent, holidayClassification: e.target.value })
                    }
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  >
                    {Object.entries(HOLIDAY_CLASSIFICATIONS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>

                  <select
                    value={newEvent.recurrenceType}
                    onChange={(e) => setNewEvent({ ...newEvent, recurrenceType: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  >
                    <option value="one_time">One-Time Date(s) (YYYY-MM-DD)</option>
                    <option value="annual_variable">Annual Variable (YYYY-MM-DD)</option>
                    <option value="annual_fixed">Recurring Annual Fixed (MM-DD)</option>
                  </select>

                  <input
                    type="text"
                    required
                    placeholder={
                      newEvent.recurrenceType === 'annual_fixed'
                        ? 'MM-DD (e.g. 10-15)'
                        : 'YYYY-MM-DD (comma-separated)'
                    }
                    value={newEvent.datesText}
                    onChange={(e) => setNewEvent({ ...newEvent, datesText: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs font-mono text-white"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <select
                    value={newEvent.presetId}
                    onChange={(e) => setNewEvent({ ...newEvent, presetId: e.target.value })}
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white lg:col-span-2"
                  >
                    {ANIMATION_PRESETS.map((p) => (
                      <option key={p.id} value={p.id}>
                        Preset: {p.name}
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={newEvent.daysBefore}
                    onChange={(e) => setNewEvent({ ...newEvent, daysBefore: e.target.value })}
                    placeholder="Days before"
                    title="Days before primary date to start effect"
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="number"
                    min="0"
                    max="30"
                    value={newEvent.daysAfter}
                    onChange={(e) => setNewEvent({ ...newEvent, daysAfter: e.target.value })}
                    placeholder="Days after"
                    title="Days after primary date to continue effect"
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newEvent.priority}
                    onChange={(e) => setNewEvent({ ...newEvent, priority: e.target.value })}
                    placeholder="Priority (1-100)"
                    title="Priority level for overlap resolution"
                    className="px-3 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400 font-mono">Target Pages:</span>
                  {TARGET_PAGE_OPTIONS.map((tp) => {
                    const selected = newEvent.targetPages.includes(tp.id);
                    return (
                      <button
                        key={tp.id}
                        type="button"
                        onClick={() =>
                          setNewEvent({
                            ...newEvent,
                            targetPages: toggleTargetPage(newEvent.targetPages, tp.id),
                          })
                        }
                        className={`px-2.5 py-1 rounded-lg border ${
                          selected
                            ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                            : 'bg-navy-950 border-white/10 text-slate-400'
                        }`}
                      >
                        {tp.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="Greeting banner message (English)"
                    value={newEvent.greetingEn}
                    onChange={(e) => setNewEvent({ ...newEvent, greetingEn: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                  />
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300"
                  >
                    Save Custom Event
                  </button>
                </div>
              </form>
            )}

            {/* Events List */}
            <div className="space-y-3">
              {filteredEvents.map(({ event, lifecycle }) => {
                const preset = getPresetById(event.effectConfig?.presetId);
                const isEditing = editingId === event.id;
                const statusBadge =
                  lifecycle.status === 'active'
                    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                    : lifecycle.status === 'upcoming'
                      ? 'bg-sky-500/15 text-sky-300 border-sky-400/30'
                      : lifecycle.status === 'disabled'
                        ? 'bg-rose-500/15 text-rose-300 border-rose-400/30'
                        : 'bg-slate-700/40 text-slate-300 border-white/15';

                const dateDisplay =
                  event.recurrence.type === 'annual_fixed'
                    ? `Annual: ${(event.recurrence.monthDays || []).join(', ')}`
                    : (event.recurrence.dates || []).join(', ');

                return (
                  <div
                    key={event.id}
                    className="glass-card rounded-2xl p-4 sm:p-5 border border-white/10 space-y-3"
                  >
                    {isEditing && editDraft ? (
                      <div className="space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <input
                            type="text"
                            value={editDraft.nameEn}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, nameEn: e.target.value })
                            }
                            placeholder="English Name"
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={editDraft.nameSi}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, nameSi: e.target.value })
                            }
                            placeholder="Sinhala Name"
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          />
                          <input
                            type="text"
                            value={editDraft.nameTa}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, nameTa: e.target.value })
                            }
                            placeholder="Tamil Name"
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                          <input
                            type="text"
                            value={editDraft.datesText}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, datesText: e.target.value })
                            }
                            placeholder="YYYY-MM-DD or MM-DD"
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs font-mono text-white"
                          />
                          <select
                            value={editDraft.dateStatus}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, dateStatus: e.target.value })
                            }
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          >
                            <option value="confirmed">Confirmed Date</option>
                            <option value="provisional">Provisional Date</option>
                          </select>
                          <select
                            value={editDraft.presetId}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, presetId: e.target.value })
                            }
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          >
                            {ANIMATION_PRESETS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                          <select
                            value={editDraft.holidayClassification}
                            onChange={(e) =>
                              setEditDraft({
                                ...editDraft,
                                holidayClassification: e.target.value,
                              })
                            }
                            className="px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          >
                            {Object.entries(HOLIDAY_CLASSIFICATIONS).map(([k, label]) => (
                              <option key={k} value={k}>
                                {label}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                          <label className="text-[11px] text-slate-400">
                            Days Before
                            <input
                              type="number"
                              min="0"
                              value={editDraft.daysBefore}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, daysBefore: e.target.value })
                              }
                              className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-navy-950 border border-white/15 text-xs text-white"
                            />
                          </label>
                          <label className="text-[11px] text-slate-400">
                            Days After
                            <input
                              type="number"
                              min="0"
                              value={editDraft.daysAfter}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, daysAfter: e.target.value })
                              }
                              className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-navy-950 border border-white/15 text-xs text-white"
                            />
                          </label>
                          <label className="text-[11px] text-slate-400">
                            Priority
                            <input
                              type="number"
                              min="1"
                              max="100"
                              value={editDraft.priority}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, priority: e.target.value })
                              }
                              className="mt-1 w-full px-2.5 py-1.5 rounded-lg bg-navy-950 border border-white/15 text-xs text-white"
                            />
                          </label>
                          <label className="text-[11px] text-slate-400">
                            Speed
                            <select
                              value={editDraft.speed}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, speed: e.target.value })
                              }
                              className="mt-1 w-full px-2 py-1.5 rounded-lg bg-navy-950 border border-white/15 text-xs text-white"
                            >
                              <option value="calm">Calm</option>
                              <option value="normal">Normal</option>
                              <option value="lively">Lively</option>
                            </select>
                          </label>
                          <label className="text-[11px] text-slate-400">
                            Intensity
                            <select
                              value={editDraft.intensity}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, intensity: e.target.value })
                              }
                              className="mt-1 w-full px-2 py-1.5 rounded-lg bg-navy-950 border border-white/15 text-xs text-white"
                            >
                              <option value="subtle">Subtle</option>
                              <option value="balanced">Balanced</option>
                              <option value="festive">Festive</option>
                            </select>
                          </label>
                          <label className="text-[11px] text-slate-400">
                            Density
                            <select
                              value={editDraft.density}
                              onChange={(e) =>
                                setEditDraft({ ...editDraft, density: e.target.value })
                              }
                              className="mt-1 w-full px-2 py-1.5 rounded-lg bg-navy-950 border border-white/15 text-xs text-white"
                            >
                              <option value="low">Low</option>
                              <option value="medium">Medium</option>
                              <option value="high">High</option>
                            </select>
                          </label>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="text-slate-400 font-mono">Target Pages:</span>
                          {TARGET_PAGE_OPTIONS.map((tp) => {
                            const selected = editDraft.targetPages.includes(tp.id);
                            return (
                              <button
                                key={tp.id}
                                type="button"
                                onClick={() =>
                                  setEditDraft({
                                    ...editDraft,
                                    targetPages: toggleTargetPage(editDraft.targetPages, tp.id),
                                  })
                                }
                                className={`px-2.5 py-1 rounded-lg border ${
                                  selected
                                    ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                                    : 'bg-navy-950 border-white/10 text-slate-400'
                                }`}
                              >
                                {tp.label}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            type="text"
                            value={editDraft.source}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, source: e.target.value })
                            }
                            placeholder="Calendar source / gazette reference"
                            className="flex-1 px-3 py-2 rounded-xl bg-navy-950 border border-white/15 text-xs text-white"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(event.id)}
                              className="px-4 py-2 rounded-xl bg-white text-navy-950 font-semibold text-xs"
                            >
                              Save Changes
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingId(null);
                                setEditDraft(null);
                              }}
                              className="px-4 py-2 rounded-xl bg-navy-800 text-slate-300 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase border ${statusBadge}`}
                            >
                              {lifecycle.status}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-white/10 text-slate-300">
                              {event.category}
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-navy-900 text-slate-300 border border-white/10">
                              {HOLIDAY_CLASSIFICATIONS[event.holidayClassification]}
                            </span>
                            {event.dateStatus === 'provisional' ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 border border-amber-400/30">
                                <AlertCircle className="w-3 h-3" />
                                Provisional Date
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-300">
                                <CheckCircle2 className="w-3 h-3" />
                                Confirmed
                              </span>
                            )}
                            <span className="text-[11px] font-mono text-sky-400">
                              Priority {event.priority}
                            </span>
                          </div>

                          <div>
                            <h3 className="font-display text-base font-bold text-white">
                              {event.names.en}
                            </h3>
                            <p className="text-xs text-slate-300">
                              {event.names.si} <span className="text-slate-500">•</span> {event.names.ta}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-mono text-slate-400">
                            <span>Dates: {dateDisplay}</span>
                            <span>
                              Window: -{event.activationWindow?.daysBefore || 0}d / +
                              {event.activationWindow?.daysAfter || 0}d
                            </span>
                            {lifecycle.nextDateISO && (
                              <span className="text-sky-400">Next: {lifecycle.nextDateISO}</span>
                            )}
                            <span>Pages: {(event.targetPages || ['all']).join(', ')}</span>
                          </div>

                          <div className="text-[11px] text-slate-500">
                            Source: {event.source} • Updated: {event.lastUpdatedAt?.slice(0, 10)}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <select
                            value={event.effectConfig?.presetId || ANIMATION_PRESETS[0].id}
                            onChange={(e) =>
                              updateEventById(event.id, (ev) => ({
                                ...ev,
                                effectConfig: { ...ev.effectConfig, presetId: e.target.value },
                              }))
                            }
                            aria-label={`Animation preset for ${event.names.en}`}
                            className="px-2.5 py-1.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-slate-200 max-w-[200px]"
                          >
                            {ANIMATION_PRESETS.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>

                          {event.dateStatus === 'provisional' && (
                            <button
                              type="button"
                              onClick={() => {
                                updateEventById(event.id, (ev) => ({
                                  ...ev,
                                  dateStatus: 'confirmed',
                                }));
                                notify(`Confirmed official date for ${event.names.en}.`);
                              }}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-200 text-xs hover:bg-amber-500/30"
                            >
                              Confirm Date
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleOpenPreview(event)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-sky-500 hover:text-navy-950 text-slate-200 text-xs font-medium transition-colors"
                            title={`Preview ${preset.name} in Sandbox`}
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Preview</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleManualActivate(event.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-navy-800 hover:bg-white hover:text-navy-950 text-slate-200 text-xs font-medium transition-colors"
                            title="Manually activate on live website now"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Activate</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => startEditing(event)}
                            className="p-1.5 rounded-xl bg-navy-800 hover:bg-white/15 text-slate-300 hover:text-white"
                            title="Edit event"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              updateEventById(event.id, (ev) => ({ ...ev, enabled: !ev.enabled }))
                            }
                            className={`px-3 py-1.5 rounded-xl text-xs font-mono border ${
                              event.enabled
                                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30'
                                : 'bg-navy-950 text-slate-500 border-white/10'
                            }`}
                          >
                            {event.enabled ? 'Enabled' : 'Disabled'}
                          </button>

                          {event.isCustom && (
                            <button
                              type="button"
                              onClick={() => handleDeleteCustomEvent(event.id)}
                              className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/30 text-rose-300"
                              title="Delete custom event"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* ===================================================================
            TAB 3: LIVE PREVIEW SANDBOX
        =================================================================== */}
        {activeTab === 'library' && (
          <PresetLibrary
            calendarState={calendarState}
            onUpdateState={onUpdateState}
            execution={execution}
            notify={notify}
            greetingLanguage={calendarState.greetingLanguage || 'en'}
          />
        )}

        {activeTab === 'preview' && (
          <LivePreviewSandbox
            events={calendarState.events}
            initialEvent={previewEventSeed}
            greetingLanguage={calendarState.greetingLanguage || 'en'}
            onApplySettingsToEvent={(eventId, nextEffectConfig) => {
              updateEventById(eventId, (ev) => ({
                ...ev,
                effectConfig: { ...ev.effectConfig, ...nextEffectConfig },
              }));
              notify('Saved animation settings to event.');
            }}
          />
        )}

        {/* ===================================================================
            TAB 4: GAZETTE DATA & SECURITY
        =================================================================== */}
        {activeTab === 'data' && (
          <div className="space-y-6">
            {/* Global Publishing & Cloud Sync */}
            <div className="glass-card rounded-3xl p-6 border border-sky-400/25 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-white flex items-center gap-2">
                    <CloudUpload className="w-4 h-4 text-sky-400" />
                    <span>Global Publishing (All Visitors &amp; Mobile Devices)</span>
                  </h2>
                  <p className="text-xs text-slate-300 mt-1">
                    Browser edits save locally first. To make an activated theme visible to <strong>everyone</strong> visiting the website, connect a JSON endpoint (e.g. Firebase Realtime DB <code>.json</code> or JSONBin.io) or deploy <code>public/calendar-config.json</code>.
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-[11px] font-mono shrink-0 ${
                    cloudSync?.apiUrl
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                      : 'bg-amber-500/15 text-amber-200 border border-amber-400/30'
                  }`}
                >
                  {cloudSync?.apiUrl ? 'Cloud Sync Connected' : 'Static Config Mode'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                <input
                  type="url"
                  value={cloudSync.apiUrl}
                  onChange={(e) => setCloudSync({ ...cloudSync, apiUrl: e.target.value })}
                  placeholder="Cloud JSON API URL (e.g. https://your-project.firebaseio.com/csa-calendar.json)"
                  className="md:col-span-6 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white placeholder-slate-500"
                />
                <input
                  type="text"
                  value={cloudSync.headerName}
                  onChange={(e) => setCloudSync({ ...cloudSync, headerName: e.target.value })}
                  placeholder="Auth Header (e.g. X-Master-Key)"
                  className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white placeholder-slate-500"
                />
                <input
                  type="password"
                  value={cloudSync.apiKey}
                  onChange={(e) => setCloudSync({ ...cloudSync, apiKey: e.target.value })}
                  placeholder="API Key (optional)"
                  className="md:col-span-3 px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white placeholder-slate-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    saveCloudSyncConfig(cloudSync);
                    notify('Saved Cloud Sync settings.');
                  }}
                  className="px-4 py-2 rounded-xl bg-navy-800 border border-white/10 text-xs text-white hover:border-sky-400/40"
                >
                  Save Endpoint
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveCloudSyncConfig(cloudSync);
                    handlePublishLive();
                  }}
                  disabled={isPublishing}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 text-navy-950 font-semibold text-xs hover:bg-sky-400 disabled:opacity-50"
                >
                  <CloudUpload className="w-3.5 h-3.5" />
                  <span>{isPublishing ? 'Publishing...' : 'Publish Live Now'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPublicConfig}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download public/calendar-config.json</span>
                </button>
              </div>
            </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Gazette Import/Export & Global Accessibility */}
            <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-5">
              <div>
                <h2 className="font-display text-base font-bold text-white">
                  Annual Calendar Updates &amp; Gazette Sync
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Import official Sri Lankan Government Gazette updates for upcoming years (Poya &amp; Islamic lunar dates) without overwriting custom events.
                </p>
                <p className="text-[11px] font-mono text-sky-400 mt-2">
                  Last Calendar Sync: {calendarState.lastCalendarSyncAt}
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Import Gazette / Backup JSON</span>
                  <input
                    type="file"
                    accept="application/json"
                    onChange={handleImportCalendarJson}
                    className="hidden"
                  />
                </label>

                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 border border-white/10 text-xs text-white hover:border-sky-400/40"
                >
                  <Download className="w-3.5 h-3.5 text-sky-400" />
                  <span>Export Full Config</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadGazetteTemplate}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-navy-900 border border-white/10 text-xs text-slate-300 hover:border-sky-400/40"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Gazette Template</span>
                </button>
              </div>

              <div className="pt-4 border-t border-white/10 space-y-3">
                <h3 className="font-display text-sm font-bold text-white">
                  Global Accessibility &amp; Mobile Safeguards
                </h3>
                <label className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-navy-900/60 border border-white/10 cursor-pointer">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Show Discreet Holiday Greeting Pill
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Dismissible bottom-right pill with trilingual holiday greeting.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(calendarState.globalSettings?.showGreetingPill)}
                    onChange={(e) =>
                      onUpdateState({
                        ...calendarState,
                        globalSettings: {
                          ...calendarState.globalSettings,
                          showGreetingPill: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-sky-400"
                  />
                </label>

                <label className="flex items-center justify-between gap-4 p-3 rounded-2xl bg-navy-900/60 border border-white/10 cursor-pointer">
                  <div>
                    <span className="text-xs font-medium text-white block">
                      Respect OS prefers-reduced-motion
                    </span>
                    <span className="text-[11px] text-slate-400">
                      Automatically pauses particles for users preferring reduced motion.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(calendarState.globalSettings?.respectReducedMotion)}
                    onChange={(e) =>
                      onUpdateState({
                        ...calendarState,
                        globalSettings: {
                          ...calendarState.globalSettings,
                          respectReducedMotion: e.target.checked,
                        },
                      })
                    }
                    className="w-4 h-4 accent-sky-400"
                  />
                </label>
              </div>
            </div>

            {/* Security & Reset */}
            <div className="glass-card rounded-3xl p-6 border border-white/10 space-y-5 flex flex-col justify-between">
              <form onSubmit={handleUpdatePasscode} className="space-y-4">
                <h2 className="font-display text-base font-bold text-white">
                  Administrator Passcode
                </h2>
                <p className="text-xs text-slate-400">
                  Default passcode is <code className="text-sky-300">{DEFAULT_ADMIN_PASSCODE}</code> until updated.
                </p>
                <input
                  type="password"
                  value={newPasscode}
                  onChange={(e) => setNewPasscode(e.target.value)}
                  placeholder="New passcode (min 4 chars)"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                />
                <input
                  type="password"
                  value={confirmPasscode}
                  onChange={(e) => setConfirmPasscode(e.target.value)}
                  placeholder="Confirm new passcode"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-navy-950 border border-white/10 text-xs text-white"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-white text-navy-950 font-semibold text-xs hover:bg-sky-300"
                >
                  Update Passcode
                </button>
              </form>

              <div className="pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    const fresh = resetCalendarState();
                    onUpdateState(fresh);
                    notify('Calendar and effects reset to Sri Lankan Gazette defaults.');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-400/30 text-rose-200 hover:bg-rose-500/25 text-xs font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Calendar to Official Defaults</span>
                </button>
              </div>
            </div>
          </div>
          </div>
        )}
      </div>
    </section>
  );
}
