import React, { useEffect, useRef, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { getPresetById } from '../data/animationPresets';
import { buildParticles, runFrame } from '../effects/layerLibrary';

const SPEED_MAP = { calm: 0.68, normal: 1.0, lively: 1.38 };
const INTENSITY_ALPHA_MAP = { subtle: 0.72, balanced: 1.0, festive: 1.25 };
const DENSITY_COUNT_MAP = { low: 0.6, medium: 1.0, high: 1.45 };

function isLowPerfDevice() {
  if (typeof navigator === 'undefined') return false;
  return (navigator.hardwareConcurrency || 4) <= 2 || (navigator.deviceMemory || 4) <= 2;
}

/**
 * Single rendering layer for every preset (live site, admin preview, library thumbnails).
 * - animate=false renders ONE static frame (thumbnails, reduced-motion users) and runs no loop.
 * - contained=true sizes to its parent instead of the viewport.
 */
export default function HolidayEffectsOverlay({
  activeEvent = null,
  preset: explicitPreset = null,
  settings = {},
  greetingLanguage = 'en',
  contained = false,
  animate = true,
  className = '',
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [dismissedId, setDismissedId] = useState(null);

  const preset = explicitPreset || (activeEvent ? getPresetById(activeEvent.effectConfig?.presetId) : null);

  useEffect(() => {
    setDismissedId(null);
  }, [activeEvent?.id, preset?.id]);

  useEffect(() => {
    if (!preset) return undefined;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const reduced =
      settings.respectReducedMotion !== false &&
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const shouldAnimate = animate && !reduced;

    const env = {
      width: 0,
      height: 0,
      speed: SPEED_MAP[settings.speed] ?? 0.68,
      alphaMult: INTENSITY_ALPHA_MAP[settings.intensity] ?? 0.72,
      palette: preset.palette,
      tick: shouldAnimate ? 0 : 240,
      compact: false,
    };
    const densityMult = DENSITY_COUNT_MAP[settings.density] ?? 0.8;
    const perfScale = isLowPerfDevice() ? 0.55 : 1;
    const layers = [...new Set(preset.layers)];

    let particles = [];
    let rafId = null;
    let disabled = false;
    let prevCompact = null;

    const drawOnce = () => runFrame(ctx, particles, layers, env, preset.ambientGlow);

    const setup = (forceRebuild = false) => {
      const rect =
        contained && containerRef.current
          ? containerRef.current.getBoundingClientRect()
          : {
              width: document.documentElement?.clientWidth || window.innerWidth,
              height: window.innerHeight,
            };
      const nextWidth = Math.max(120, Math.floor(rect.width));
      const nextHeight = Math.max(120, Math.floor(rect.height));
      const nextCompact = nextWidth < 640;

      env.width = nextWidth;
      env.height = nextHeight;
      env.compact = nextCompact;

      disabled = env.compact && !contained && settings.mobileBehavior === 'disabled';
      if (disabled) {
        particles = [];
        canvas.width = 1;
        canvas.height = 1;
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(env.width * dpr);
      canvas.height = Math.floor(env.height * dpr);
      canvas.style.width = `${env.width}px`;
      canvas.style.height = `${env.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Avoid resetting particles on mobile address-bar scroll resize unless breakpoint changed
      if (forceRebuild || particles.length === 0 || prevCompact !== nextCompact) {
        prevCompact = nextCompact;
        const mobileScale = env.compact && settings.mobileBehavior !== 'auto' ? 0.78 : 1;
        const areaScale = contained ? Math.max(0.45, (env.width * env.height) / (1280 * 720)) : 1;
        particles = buildParticles(layers, env, densityMult * mobileScale * perfScale * areaScale);
      } else {
        for (let i = 0; i < particles.length; i++) {
          if (particles[i].x > env.width) particles[i].x = Math.random() * env.width;
          if (particles[i].y > env.height) particles[i].y = Math.random() * env.height;
        }
      }
      if (!shouldAnimate) drawOnce();
    };

    const onResize = () => setup(false);

    const loop = () => {
      if (!document.hidden && !disabled) {
        env.tick += 1;
        drawOnce();
      }
      rafId = requestAnimationFrame(loop);
    };

    setup(true);
    if (shouldAnimate) rafId = requestAnimationFrame(loop);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    let resizeObserver = null;
    if (contained && containerRef.current && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
      resizeObserver?.disconnect();
      particles = [];
    };
  }, [
    preset?.id,
    settings.speed,
    settings.intensity,
    settings.density,
    settings.mobileBehavior,
    settings.respectReducedMotion,
    contained,
    animate,
  ]);

  if (!preset) return null;

  const greetingText =
    activeEvent?.greetings?.[greetingLanguage] ||
    activeEvent?.greetings?.en ||
    activeEvent?.names?.[greetingLanguage] ||
    activeEvent?.names?.en ||
    '';

  const showPill =
    !contained &&
    Boolean(activeEvent) &&
    Boolean(settings.showGreetingPill) &&
    activeEvent.effectConfig?.showBanner !== false &&
    Boolean(greetingText) &&
    dismissedId !== activeEvent.id;

  return (
    <div
      ref={containerRef}
      className={
        contained
          ? `absolute inset-0 w-full h-full pointer-events-none overflow-hidden ${className}`
          : 'fixed inset-0 w-full h-full pointer-events-none z-[35]'
      }
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block pointer-events-none" />

      {showPill && (
        <div className="fixed bottom-4 right-4 z-40 max-w-xs sm:max-w-sm pointer-events-auto">
          <div className="flex items-center gap-2.5 pl-3.5 pr-2.5 py-2 rounded-full bg-navy-900/88 border border-sky-400/25 backdrop-blur-xl shadow-lg shadow-navy-950/60 text-xs text-slate-200">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="truncate font-medium">{greetingText}</span>
            <button
              type="button"
              onClick={() => setDismissedId(activeEvent.id)}
              aria-label="Dismiss holiday greeting"
              className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
