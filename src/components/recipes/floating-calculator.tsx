'use client';

import {
  useCallback,
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent
} from 'react';

import { Icon, type IconName } from '@/components/ui/icon';
import {
  calculatorActionForKey,
  calculatorReducer,
  createInitialCalculatorState,
  formatCalculatorNumber,
  formatCalculatorValue,
  type CalculatorAction,
  type CalculatorOperator
} from '@/lib/calculator';
import {
  createTimerId,
  DEFAULT_TIMER_HOURS,
  DEFAULT_TIMER_MINUTES,
  EMPTY_TIMERS,
  formatTimerClock,
  formatTimerDuration,
  kitchenTimerReducer,
  loadKitchenTimers,
  MAX_KITCHEN_TIMERS,
  MAX_TIMER_HOURS,
  MAX_TIMER_MINUTES,
  TIMERS_STORAGE_KEY,
  timerDurationMs,
  type KitchenTimer,
  type TimerStatus
} from '@/lib/timers';

type CalcStyle = CSSProperties & {
  '--calc-drag-x'?: string;
  '--calc-drag-y'?: string;
  '--calc-launcher-top'?: string;
};

type TimerProgressStyle = CSSProperties & {
  '--timer-progress'?: string;
};

type ToolTab = 'calculator' | 'timer';

type PadKey =
  | { kind: 'digit'; digit: string }
  | {
      kind: 'action';
      label: string;
      ariaLabel: string;
      action: CalculatorAction;
      tone?: 'fn';
      icon?: 'backspace';
    };

type ModalDrag = {
  pointerId: number;
  startX: number;
  startY: number;
  startOffsetX: number;
  startOffsetY: number;
  minDx: number;
  maxDx: number;
  minDy: number;
  maxDy: number;
};

type SwipeSession = {
  pointerId: number;
  startX: number;
  startY: number;
  active: boolean;
};

type TimerDialProps = {
  label: string;
  ariaLabel: string;
  value: number;
  min: number;
  max: number;
  /** Vertical pointer travel that advances one unit; dragging up increases. */
  pxPerStep: number;
  pageStep: number;
  onChange: (value: number) => void;
};

const LAUNCHER_SIZE = 48;
const LAUNCHER_EDGE = 12;
const LAUNCHER_STORAGE_KEY = 'easybites.calculator.launcher';
const DEFAULT_LAUNCHER_RATIO = 0.62;
const LAUNCHER_DRAG_THRESHOLD = 4;
const SWIPE_START_DISTANCE = 8;
const SWIPE_CANCEL_DISTANCE = 10;
const SWIPE_CLOSE_DISTANCE = 64;
const MODAL_EDGE = 8;
const DRAWER_QUERY = '(max-width: 1024px)';
const DESKTOP_QUERY = '(min-width: 1025px)';
const HOUR_DRAG_STEP_PX = 14;
const MINUTE_DRAG_STEP_PX = 6;
const HOUR_PAGE_STEP = 1;
const MINUTE_PAGE_STEP = 5;
/** Two 48px satellites plus 12px gaps need this much room above the launcher. */
const FAN_UP_MIN_TOP = 48 * 2 + 12 * 2 + 12;
/** How long a finished timer keeps chiming and holds the screen wake lock. */
const TIMER_RING_DURATION_MS = 10_000;
const TIMER_CHIME_CYCLE_MS = 1_000;
const TIMER_CHIME_TONES = [880, 660, 880] as const;
const TIMER_CHIME_TONE_GAP_SECONDS = 0.22;
const TIMER_CHIME_TONE_LENGTH_SECONDS = 0.2;
/** One 24px displayed period fits in 150% width so drifting by one period loops. */
const LAUNCHER_LIQUID_BACK_WAVE =
  'M0 8 C8 11 16 11 24 8 S40 5 48 8 S64 11 72 8 S88 5 96 8 S112 11 120 8 S136 5 144 8 V48 H0 Z';
const LAUNCHER_LIQUID_FRONT_WAVE =
  'M0 6 C8 3 16 3 24 6 S40 9 48 6 S64 3 72 6 S88 9 96 6 S112 3 120 6 S136 9 144 6 V48 H0 Z';

const TIMER_STATUS_LABELS: Record<TimerStatus, string> = {
  idle: 'Siap',
  running: 'Berjalan',
  paused: 'Dijeda',
  finished: 'Selesai'
};

const PAD_KEYS: PadKey[] = [
  { kind: 'action', label: 'C', ariaLabel: 'C, hapus semua', action: { type: 'clear' }, tone: 'fn' },
  {
    kind: 'action',
    label: '±',
    ariaLabel: 'Ubah tanda',
    action: { type: 'toggle-sign' },
    tone: 'fn'
  },
  { kind: 'action', label: '%', ariaLabel: 'Persen', action: { type: 'percent' }, tone: 'fn' },
  { kind: 'digit', digit: '7' },
  { kind: 'digit', digit: '8' },
  { kind: 'digit', digit: '9' },
  { kind: 'digit', digit: '4' },
  { kind: 'digit', digit: '5' },
  { kind: 'digit', digit: '6' },
  { kind: 'digit', digit: '1' },
  { kind: 'digit', digit: '2' },
  { kind: 'digit', digit: '3' },
  {
    kind: 'action',
    label: '',
    ariaLabel: 'Hapus satu digit',
    action: { type: 'backspace' },
    tone: 'fn',
    icon: 'backspace'
  },
  { kind: 'digit', digit: '0' },
  { kind: 'action', label: ',', ariaLabel: 'Tanda desimal', action: { type: 'decimal' } }
];

const OPERATOR_KEYS: { operator: CalculatorOperator; label: string; ariaLabel: string }[] = [
  { operator: '÷', label: '÷', ariaLabel: 'Bagi' },
  { operator: '×', label: '×', ariaLabel: 'Kali' },
  { operator: '−', label: '−', ariaLabel: 'Kurang' },
  { operator: '+', label: '+', ariaLabel: 'Tambah' }
];

function clampValue(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function launcherRange() {
  return Math.max(0, window.innerHeight - LAUNCHER_SIZE - LAUNCHER_EDGE * 2);
}

function clampLauncherTop(top: number) {
  const max = LAUNCHER_EDGE + launcherRange();
  return clampValue(top, LAUNCHER_EDGE, max);
}

function launcherTopFromRatio(ratio: number) {
  return clampLauncherTop(LAUNCHER_EDGE + launcherRange() * clampValue(ratio, 0, 1));
}

function readStoredLauncherRatio() {
  try {
    const saved = window.localStorage.getItem(LAUNCHER_STORAGE_KEY);
    if (saved === null) return null;
    const ratio = Number(saved);
    return Number.isFinite(ratio) ? clampValue(ratio, 0, 1) : null;
  } catch {
    return null;
  }
}

function persistLauncherTop(top: number) {
  const range = launcherRange();
  if (range <= 0) return;
  const ratio = clampValue((top - LAUNCHER_EDGE) / range, 0, 1);
  try {
    window.localStorage.setItem(LAUNCHER_STORAGE_KEY, String(Number(ratio.toFixed(4))));
  } catch {
    // Private browsing can refuse storage; the position still works for this visit.
  }
}

function isDrawerMode() {
  return window.matchMedia(DRAWER_QUERY).matches;
}

function isDesktopMode() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

/** Keeps a dragged desktop modal inside the viewport for its current rendered size. */
function clampModalOffset(
  offset: { x: number; y: number },
  panelWidth: number,
  panelHeight: number
) {
  const centeredLeft = (window.innerWidth - panelWidth) / 2;
  const centeredTop = (window.innerHeight - panelHeight) / 2;
  const rawMinX = MODAL_EDGE - centeredLeft;
  const rawMaxX = window.innerWidth - MODAL_EDGE - (centeredLeft + panelWidth);
  const rawMinY = MODAL_EDGE - centeredTop;
  const rawMaxY = window.innerHeight - MODAL_EDGE - (centeredTop + panelHeight);
  return {
    x: clampValue(offset.x, Math.min(rawMinX, rawMaxX), Math.max(rawMinX, rawMaxX)),
    y: clampValue(offset.y, Math.min(rawMinY, rawMaxY), Math.max(rawMinY, rawMaxY))
  };
}

/**
 * Pointer capture is best-effort: a touch scroll or cancelled gesture can leave the
 * browser with no active pointer by the time pointerup/pointercancel arrives, and
 * releasePointerCapture then throws NotFoundError. Never let that crash a drag.
 */
function capturePointer(element: Element, pointerId: number) {
  try {
    element.setPointerCapture(pointerId);
  } catch {
    // The drag still works while the pointer stays over the element.
  }
}

function releasePointer(element: Element, pointerId: number) {
  try {
    if (element.hasPointerCapture(pointerId)) element.releasePointerCapture(pointerId);
  } catch {
    // The pointer is already gone; there is nothing left to release.
  }
}

/** Mouse clicks on keypad keys should not steal focus from the panel, so Enter keeps computing. */
function keepPanelFocus(event: ReactMouseEvent<HTMLButtonElement>) {
  if (event.button === 0) event.preventDefault();
}

function playTimerChime(context: AudioContext) {
  try {
    const start = context.currentTime + 0.03;
    const cycles = Math.ceil(TIMER_RING_DURATION_MS / TIMER_CHIME_CYCLE_MS);
    for (let cycle = 0; cycle < cycles; cycle += 1) {
      const cycleStart = start + (cycle * TIMER_CHIME_CYCLE_MS) / 1000;
      TIMER_CHIME_TONES.forEach((frequency, index) => {
        const toneStart = cycleStart + index * TIMER_CHIME_TONE_GAP_SECONDS;
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, toneStart);
        gain.gain.exponentialRampToValueAtTime(0.16, toneStart + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, toneStart + 0.19);
        oscillator.connect(gain);
        gain.connect(context.destination);
        oscillator.start(toneStart);
        oscillator.stop(toneStart + TIMER_CHIME_TONE_LENGTH_SECONDS);
      });
    }
  } catch {
    // Blocked audio must never break the countdown UI.
  }
}

function timerToggleMeta(timer: KitchenTimer): { icon: IconName; label: string } {
  const duration = formatTimerDuration(timer.durationMs);
  switch (timer.status) {
    case 'running':
      return { icon: 'pause', label: `Jeda timer ${duration}` };
    case 'paused':
      return { icon: 'play', label: `Lanjutkan timer ${duration}` };
    case 'finished':
      return { icon: 'replay', label: `Mulai ulang timer ${duration}` };
    default:
      return { icon: 'play', label: `Mulai timer ${duration}` };
  }
}

/** A vertical drag dial with keyboard slider semantics for the new-timer duration. */
function TimerDial({
  label,
  ariaLabel,
  value,
  min,
  max,
  pxPerStep,
  pageStep,
  onChange
}: TimerDialProps) {
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ pointerId: number; startY: number; startValue: number } | null>(null);

  function apply(next: number) {
    onChange(clampValue(Math.round(next), min, max));
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    // The drawer panel watches pointer events to start its swipe; a dial drag is not a swipe.
    event.stopPropagation();
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    capturePointer(event.currentTarget, event.pointerId);
    dragRef.current = { pointerId: event.pointerId, startY: event.clientY, startValue: value };
    setDragging(true);
  }

  function handlePointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const steps = Math.round((drag.startY - event.clientY) / pxPerStep);
    apply(drag.startValue + steps);
  }

  function finishPointer(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    dragRef.current = null;
    releasePointer(event.currentTarget, event.pointerId);
    setDragging(false);
    if (cancelled) apply(drag.startValue);
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    let next = value;
    switch (event.key) {
      case 'ArrowUp':
      case 'ArrowRight':
        next = value + 1;
        break;
      case 'ArrowDown':
      case 'ArrowLeft':
        next = value - 1;
        break;
      case 'PageUp':
        next = value + pageStep;
        break;
      case 'PageDown':
        next = value - pageStep;
        break;
      case 'Home':
        next = min;
        break;
      case 'End':
        next = max;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    apply(next);
  }

  return (
    <div
      className="floating-timer-dial"
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-orientation="vertical"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${value} ${label.toLowerCase()}`}
      data-dragging={dragging ? 'true' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event, false)}
      onPointerCancel={(event) => finishPointer(event, true)}
      onKeyDown={handleKeyDown}
    >
      <Icon name="chevron-up" className="floating-timer-dial-chevron" />
      <span className="floating-timer-dial-value" aria-hidden="true">
        {String(value).padStart(2, '0')}
      </span>
      <span className="floating-timer-dial-unit" aria-hidden="true">
        {label}
      </span>
      <Icon name="chevron-down" className="floating-timer-dial-chevron" />
    </div>
  );
}

export function FloatingCalculator() {
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<ToolTab>('calculator');
  const [state, dispatch] = useReducer(calculatorReducer, createInitialCalculatorState());
  const [timers, dispatchTimers] = useReducer(kitchenTimerReducer, EMPTY_TIMERS);
  const [timersLoaded, setTimersLoaded] = useState(false);
  const [draftHours, setDraftHours] = useState(DEFAULT_TIMER_HOURS);
  const [draftMinutes, setDraftMinutes] = useState(DEFAULT_TIMER_MINUTES);
  const [announcement, setAnnouncement] = useState('');
  const [launcherTop, setLauncherTop] = useState<number | null>(null);
  const [launcherDragging, setLauncherDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [modalDragging, setModalDragging] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState<number | null>(null);
  const [ringing, setRinging] = useState(false);

  const fanRef = useRef<HTMLDivElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const wasOpenRef = useRef(false);
  const launcherDragRef = useRef<{
    pointerId: number;
    startY: number;
    startTop: number;
    moved: boolean;
  } | null>(null);
  const suppressLauncherClickRef = useRef(false);
  const modalDragRef = useRef<ModalDrag | null>(null);
  const swipeRef = useRef<SwipeSession | null>(null);
  const suppressPanelClickRef = useRef(false);
  const announcedFinishedRef = useRef<Set<string>>(new Set());
  const audioContextRef = useRef<AudioContext | null>(null);
  const ringTimeoutRef = useRef<number | null>(null);
  const liquidId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const liquidGradientId = `floating-calc-liquid-gradient-${liquidId}`;

  const openTool = useCallback((tab: ToolTab) => {
    setActiveTab(tab);
    setDragOffset({ x: 0, y: 0 });
    setSwipeOffset(null);
    setMenuOpen(false);
    setOpen(true);
  }, []);

  const closeCalculator = useCallback(() => {
    setMenuOpen(false);
    modalDragRef.current = null;
    swipeRef.current = null;
    setModalDragging(false);
    setSwipeOffset(null);
    setOpen(false);
  }, []);

  // The floating fan menu closes on Escape or any pointer press outside of it.
  useEffect(() => {
    if (!menuOpen || open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && fanRef.current?.contains(target)) return;
      setMenuOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      setMenuOpen(false);
      launcherRef.current?.focus({ preventScroll: true });
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen, open]);

  // Timers live in localStorage so running countdowns survive a reload; read after
  // mount to keep the server-rendered markup identical.
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = window.localStorage.getItem(TIMERS_STORAGE_KEY);
    } catch {
      stored = null;
    }
    const loaded = loadKitchenTimers(stored, Date.now());
    announcedFinishedRef.current = new Set(
      loaded.filter((timer) => timer.status === 'finished').map((timer) => timer.id)
    );
    dispatchTimers({ type: 'hydrate', timers: loaded });
    setTimersLoaded(true);
  }, []);

  useEffect(() => {
    if (!timersLoaded) return;
    try {
      window.localStorage.setItem(TIMERS_STORAGE_KEY, JSON.stringify(timers));
    } catch {
      // Storage can be unavailable; timers still work for this visit.
    }
  }, [timers, timersLoaded]);

  const hasRunningTimers = timers.some((timer) => timer.status === 'running');
  useEffect(() => {
    if (!hasRunningTimers) return;
    const interval = window.setInterval(() => {
      dispatchTimers({ type: 'tick', now: Date.now() });
    }, 250);
    return () => window.clearInterval(interval);
  }, [hasRunningTimers]);

  // Keep the screen on while a timer counts down and while a finished timer rings.
  // The browser releases wake locks on hidden tabs, so reacquire when visible again.
  const keepScreenAwake = hasRunningTimers || ringing;
  useEffect(() => {
    if (!keepScreenAwake) return;
    const wakeLock = 'wakeLock' in navigator ? navigator.wakeLock : null;
    if (!wakeLock || typeof wakeLock.request !== 'function') return;
    let cancelled = false;
    let sentinel: WakeLockSentinel | null = null;

    const acquire = async () => {
      if (cancelled || sentinel || document.visibilityState !== 'visible') return;
      try {
        const lock = await wakeLock.request('screen');
        if (cancelled) {
          void lock.release().catch(() => undefined);
          return;
        }
        sentinel = lock;
        lock.addEventListener('release', () => {
          if (sentinel === lock) sentinel = null;
        });
      } catch {
        // Battery saver or browser policy can refuse the lock; timers still count down.
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') void acquire();
    };

    void acquire();
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      const lock = sentinel;
      sentinel = null;
      if (lock) void lock.release().catch(() => undefined);
    };
  }, [keepScreenAwake]);

  useEffect(() => {
    return () => {
      if (ringTimeoutRef.current !== null) {
        window.clearTimeout(ringTimeoutRef.current);
        ringTimeoutRef.current = null;
      }
      const context = audioContextRef.current;
      audioContextRef.current = null;
      if (context) void context.close().catch(() => undefined);
    };
  }, []);

  // Announce and chime once per timer that reaches zero while this widget is mounted.
  // Wait for hydration so finished timers restored from storage are not announced again.
  useEffect(() => {
    if (!timersLoaded) return;
    const finishedIds = new Set(
      timers.filter((timer) => timer.status === 'finished').map((timer) => timer.id)
    );
    for (const id of Array.from(announcedFinishedRef.current)) {
      if (!finishedIds.has(id)) announcedFinishedRef.current.delete(id);
    }
    const newlyFinished = timers.filter(
      (timer) => timer.status === 'finished' && !announcedFinishedRef.current.has(timer.id)
    );
    if (!newlyFinished.length) return;
    for (const timer of newlyFinished) announcedFinishedRef.current.add(timer.id);
    const durations = newlyFinished.map((timer) => formatTimerDuration(timer.durationMs));
    setAnnouncement(`Timer ${durations.join(', ')} selesai.`);
    const context = audioContextRef.current;
    if (!context) return;
    setRinging(true);
    if (ringTimeoutRef.current !== null) window.clearTimeout(ringTimeoutRef.current);
    ringTimeoutRef.current = window.setTimeout(() => {
      ringTimeoutRef.current = null;
      setRinging(false);
    }, TIMER_RING_DURATION_MS);
    const play = () => playTimerChime(context);
    if (context.state === 'suspended') {
      void context
        .resume()
        .then(play)
        .catch(() => undefined);
    } else {
      play();
    }
  }, [timers, timersLoaded]);

  useEffect(() => {
    const stored = readStoredLauncherRatio();
    setLauncherTop(launcherTopFromRatio(stored ?? DEFAULT_LAUNCHER_RATIO));

    const handleResize = () => {
      setLauncherTop((current) => (current === null ? current : clampLauncherTop(current)));
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  // Hand focus to the dialog on open and back to the launcher on close.
  useEffect(() => {
    if (open) {
      wasOpenRef.current = true;
      const frame = window.requestAnimationFrame(() => {
        panelRef.current?.focus({ preventScroll: true });
      });
      return () => window.cancelAnimationFrame(frame);
    }

    if (!wasOpenRef.current) return;
    wasOpenRef.current = false;
    const frame = window.requestAnimationFrame(() => {
      launcherRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  // Opening another tool or adding timers changes the panel height; keep a dragged modal on screen.
  const timerCount = timers.length;
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    if (!panel || !isDesktopMode()) return;
    setDragOffset((current) => {
      const next = clampModalOffset(current, panel.offsetWidth, panel.offsetHeight);
      return next.x === current.x && next.y === current.y ? current : next;
    });
  }, [activeTab, timerCount, open]);

  useEffect(() => {
    if (!open) return;
    const handleResize = () => {
      const panel = panelRef.current;
      if (!panel || !isDesktopMode()) return;
      setDragOffset((current) => {
        const next = clampModalOffset(current, panel.offsetWidth, panel.offsetHeight);
        return next.x === current.x && next.y === current.y ? current : next;
      });
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      const panel = panelRef.current;
      if (!panel) return;
      const target = event.target instanceof HTMLElement ? event.target : null;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeCalculator();
        return;
      }

      if (event.key === 'Tab') {
        const focusables = Array.from(
          panel.querySelectorAll<HTMLElement>(
            'button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'
          )
        ).filter((element) => !element.closest('[hidden]'));
        if (!focusables.length) {
          event.preventDefault();
          panel.focus({ preventScroll: true });
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        if (event.shiftKey) {
          if (active === first || active === panel || !panel.contains(active)) {
            event.preventDefault();
            last.focus({ preventScroll: true });
          }
        } else if (active === last || !panel.contains(active)) {
          event.preventDefault();
          first.focus({ preventScroll: true });
        }
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (activeTab !== 'calculator') return;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') &&
        !panel.contains(target)
      ) {
        return;
      }

      const action = calculatorActionForKey(event.key);
      if (!action) return;

      // A focused button already answers Enter with its own click.
      const onPanelButton = target instanceof HTMLButtonElement && panel.contains(target);
      if (action.type === 'equals' && event.key === 'Enter' && onPanelButton) return;

      event.preventDefault();
      dispatch(action);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [open, closeCalculator, activeTab]);

  function primeTimerAudio() {
    try {
      let context = audioContextRef.current;
      if (!context) {
        if (typeof window.AudioContext !== 'function') return;
        context = new window.AudioContext();
        audioContextRef.current = context;
      }
      if (context.state === 'suspended') {
        void context.resume().catch(() => undefined);
      }
    } catch {
      // Audio is optional; visual and live-region feedback still report finishes.
    }
  }

  function handleLauncherPointerDown(event: ReactPointerEvent<HTMLButtonElement>) {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    launcherDragRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startTop: rect.top,
      moved: false
    };
    suppressLauncherClickRef.current = false;
    capturePointer(event.currentTarget, event.pointerId);
  }

  function handleLauncherPointerMove(event: ReactPointerEvent<HTMLButtonElement>) {
    const drag = launcherDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dy = event.clientY - drag.startY;
    if (!drag.moved) {
      if (Math.abs(dy) < LAUNCHER_DRAG_THRESHOLD) return;
      drag.moved = true;
      setMenuOpen(false);
      setLauncherDragging(true);
    }
    setLauncherTop(clampLauncherTop(drag.startTop + dy));
  }

  function finishLauncherPointer(
    event: ReactPointerEvent<HTMLButtonElement>,
    cancelled: boolean
  ) {
    const drag = launcherDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    launcherDragRef.current = null;
    releasePointer(event.currentTarget, event.pointerId);
    setLauncherDragging(false);
    if (!drag.moved) return;
    if (cancelled) {
      setLauncherTop(clampLauncherTop(drag.startTop));
      return;
    }
    const finalTop = clampLauncherTop(drag.startTop + event.clientY - drag.startY);
    setLauncherTop(finalTop);
    persistLauncherTop(finalTop);
    suppressLauncherClickRef.current = true;
    window.setTimeout(() => {
      suppressLauncherClickRef.current = false;
    }, 0);
  }

  function handleLauncherClick() {
    if (suppressLauncherClickRef.current) {
      suppressLauncherClickRef.current = false;
      return;
    }
    setMenuOpen((current) => !current);
  }

  function handlePanelPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDrawerMode() || !event.isPrimary || event.button !== 0) return;
    suppressPanelClickRef.current = false;
    swipeRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false
    };
  }

  function handlePanelPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;

    if (!swipe.active) {
      if (dx > SWIPE_START_DISTANCE && dx > Math.abs(dy) * 1.25) {
        swipe.active = true;
        suppressPanelClickRef.current = true;
        capturePointer(event.currentTarget, event.pointerId);
      } else if (Math.abs(dy) > SWIPE_CANCEL_DISTANCE || dx < -SWIPE_CANCEL_DISTANCE) {
        swipeRef.current = null;
      }
      return;
    }

    const width = event.currentTarget.getBoundingClientRect().width;
    setSwipeOffset(clampValue(dx, 0, width));
  }

  function finishPanelPointer(event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) {
    const swipe = swipeRef.current;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    swipeRef.current = null;
    // A plain tap never captured the pointer, so there is nothing to release.
    if (!swipe.active) return;
    releasePointer(event.currentTarget, event.pointerId);

    if (cancelled) {
      setSwipeOffset(null);
      suppressPanelClickRef.current = false;
      return;
    }

    const dx = event.clientX - swipe.startX;
    if (dx >= SWIPE_CLOSE_DISTANCE) {
      closeCalculator();
    } else {
      setSwipeOffset(null);
    }
    window.setTimeout(() => {
      suppressPanelClickRef.current = false;
    }, 0);
  }

  function handlePanelClickCapture(event: ReactMouseEvent<HTMLDivElement>) {
    if (!suppressPanelClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressPanelClickRef.current = false;
  }

  function handleHeaderPointerDown(event: ReactPointerEvent<HTMLElement>) {
    if (!isDesktopMode() || !event.isPrimary || event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('button')) return;
    const panel = panelRef.current;
    if (!panel) return;
    const rect = panel.getBoundingClientRect();
    const rawMinDx = MODAL_EDGE - rect.left;
    const rawMaxDx = window.innerWidth - MODAL_EDGE - rect.right;
    const rawMinDy = MODAL_EDGE - rect.top;
    const rawMaxDy = window.innerHeight - MODAL_EDGE - rect.bottom;
    modalDragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startOffsetX: dragOffset.x,
      startOffsetY: dragOffset.y,
      minDx: Math.min(rawMinDx, rawMaxDx),
      maxDx: Math.max(rawMinDx, rawMaxDx),
      minDy: Math.min(rawMinDy, rawMaxDy),
      maxDy: Math.max(rawMinDy, rawMaxDy)
    };
    capturePointer(event.currentTarget, event.pointerId);
    setModalDragging(true);
  }

  function handleHeaderPointerMove(event: ReactPointerEvent<HTMLElement>) {
    const drag = modalDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const dx = clampValue(event.clientX - drag.startX, drag.minDx, drag.maxDx);
    const dy = clampValue(event.clientY - drag.startY, drag.minDy, drag.maxDy);
    setDragOffset({ x: drag.startOffsetX + dx, y: drag.startOffsetY + dy });
  }

  function finishHeaderPointer(event: ReactPointerEvent<HTMLElement>) {
    const drag = modalDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    modalDragRef.current = null;
    releasePointer(event.currentTarget, event.pointerId);
    setModalDragging(false);
  }

  function handleBackdropClick(event: ReactMouseEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (open) closeCalculator();
  }

  function handleAddTimer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const durationMs = timerDurationMs(draftHours, draftMinutes);
    if (durationMs <= 0 || timers.length >= MAX_KITCHEN_TIMERS) return;
    primeTimerAudio();
    dispatchTimers({ type: 'add', id: createTimerId(), durationMs });
    setAnnouncement(`Timer ${formatTimerDuration(durationMs)} ditambahkan.`);
  }

  function handleToggleTimer(timer: KitchenTimer) {
    primeTimerAudio();
    const duration = formatTimerDuration(timer.durationMs);
    if (timer.status === 'running') {
      dispatchTimers({ type: 'pause', id: timer.id, now: Date.now() });
      setAnnouncement(`Timer ${duration} dijeda.`);
      return;
    }
    dispatchTimers({ type: 'start', id: timer.id, now: Date.now() });
    const verb =
      timer.status === 'paused' ? 'dilanjutkan' : timer.status === 'finished' ? 'dimulai ulang' : 'dimulai';
    setAnnouncement(`Timer ${duration} ${verb}.`);
  }

  function handleResetTimer(timer: KitchenTimer) {
    dispatchTimers({ type: 'reset', id: timer.id });
    setAnnouncement(`Timer ${formatTimerDuration(timer.durationMs)} diatur ulang.`);
  }

  function handleRemoveTimer(timer: KitchenTimer) {
    dispatchTimers({ type: 'remove', id: timer.id });
    setAnnouncement(`Timer ${formatTimerDuration(timer.durationMs)} dihapus.`);
  }

  const displayText = formatCalculatorValue(state.display);
  let expression = '';
  if (state.error) {
    expression = state.error;
  } else if (state.history) {
    expression = state.history;
  } else if (state.operator && state.accumulator !== null) {
    const right = state.waiting ? '' : ` ${formatCalculatorValue(state.display)}`;
    expression = `${formatCalculatorNumber(state.accumulator)} ${state.operator}${right}`;
  }
  const valueClass =
    displayText.length > 16
      ? 'floating-calc-value is-longest'
      : displayText.length > 11
        ? 'floating-calc-value is-long'
        : 'floating-calc-value';

  const finishedCount = timers.filter((timer) => timer.status === 'finished').length;
  const toolTitle = activeTab === 'timer' ? 'Timer' : 'Kalkulator';
  const launcherLabel = menuOpen
    ? 'Tutup menu kalkulator dan timer'
    : finishedCount > 0
      ? `Buka menu kalkulator dan timer, ${finishedCount} timer selesai`
      : 'Buka menu kalkulator dan timer';
  const timerMenuLabel =
    finishedCount > 0 ? `Buka timer, ${finishedCount} timer selesai` : 'Buka timer';
  const fanDirection = launcherTop !== null && launcherTop >= FAN_UP_MIN_TOP ? 'up' : 'down';
  const draftDurationMs = timerDurationMs(draftHours, draftMinutes);
  const timersFull = timers.length >= MAX_KITCHEN_TIMERS;
  const addDisabled = draftDurationMs <= 0 || timersFull;

  const launcherStyle: CalcStyle =
    launcherTop !== null ? { '--calc-launcher-top': `${launcherTop}px` } : {};
  const panelStyle: CalcStyle = {
    '--calc-drag-x': `${dragOffset.x}px`,
    '--calc-drag-y': `${dragOffset.y}px`,
    ...(swipeOffset !== null ? { transform: `translateX(${swipeOffset}px)` } : {})
  };

  return (
    <>
      <div
        ref={fanRef}
        className="floating-calc-fan"
        hidden={open}
        data-menu-open={menuOpen ? 'true' : 'false'}
        data-direction={fanDirection}
        data-timer-running={hasRunningTimers ? 'true' : undefined}
        style={launcherStyle}
      >
        <button
          ref={launcherRef}
          type="button"
          className="floating-calc-launcher"
          aria-label={launcherLabel}
          aria-expanded={menuOpen}
          aria-controls="floating-tools-menu"
          data-dragging={launcherDragging ? 'true' : undefined}
          onClick={handleLauncherClick}
          onPointerDown={handleLauncherPointerDown}
          onPointerMove={handleLauncherPointerMove}
          onPointerUp={(event) => finishLauncherPointer(event, false)}
          onPointerCancel={(event) => finishLauncherPointer(event, true)}
        >
          {hasRunningTimers && (
            <span className="floating-calc-liquid" aria-hidden="true">
              <span className="floating-calc-liquid-rise">
                <svg
                  className="floating-calc-liquid-wave floating-calc-liquid-wave--back"
                  viewBox="0 0 144 48"
                  preserveAspectRatio="none"
                  focusable="false"
                >
                  <path d={LAUNCHER_LIQUID_BACK_WAVE} fill="var(--brand-gold)" opacity=".48" />
                </svg>
                <svg
                  className="floating-calc-liquid-wave floating-calc-liquid-wave--front"
                  viewBox="0 0 144 48"
                  preserveAspectRatio="none"
                  focusable="false"
                >
                  <defs>
                    <linearGradient id={liquidGradientId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="var(--brand-gold)" />
                      <stop offset="1" stopColor="var(--accent)" />
                    </linearGradient>
                  </defs>
                  <path d={LAUNCHER_LIQUID_FRONT_WAVE} fill={`url(#${liquidGradientId})`} />
                </svg>
                <span className="floating-calc-liquid-bubbles">
                  <span className="floating-calc-liquid-bubble" />
                  <span className="floating-calc-liquid-bubble" />
                  <span className="floating-calc-liquid-bubble" />
                  <span className="floating-calc-liquid-bubble" />
                  <span className="floating-calc-liquid-bubble" />
                </span>
              </span>
            </span>
          )}
          <Icon name="plus" />
          {finishedCount > 0 && !menuOpen && (
            <span className="floating-calc-launcher-badge" aria-hidden="true">
              {finishedCount}
            </span>
          )}
        </button>

        <div
          id="floating-tools-menu"
          className="floating-calc-fan-options"
          role="group"
          aria-label="Pilih kalkulator atau timer"
          inert={!menuOpen}
        >
          <button
            type="button"
            className="floating-calc-fan-item floating-calc-fan-item--near"
            aria-label="Buka kalkulator"
            onClick={() => openTool('calculator')}
          >
            <Icon name="calculator" />
            <span className="floating-calc-fan-label" aria-hidden="true">
              Kalkulator
            </span>
          </button>
          <button
            type="button"
            className="floating-calc-fan-item floating-calc-fan-item--far"
            aria-label={timerMenuLabel}
            onClick={() => openTool('timer')}
          >
            <Icon name="timer" />
            <span className="floating-calc-fan-label" aria-hidden="true">
              Timer
            </span>
            {finishedCount > 0 && (
              <span className="floating-calc-launcher-badge" aria-hidden="true">
                {finishedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      <div
        className="floating-calc-backdrop"
        data-open={open ? 'true' : 'false'}
        aria-hidden="true"
        onClick={handleBackdropClick}
      />

      <div
        ref={panelRef}
        id="floating-calc-panel"
        className="floating-calc-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="floating-calc-title"
        aria-hidden={!open}
        inert={!open}
        tabIndex={-1}
        data-open={open ? 'true' : 'false'}
        data-dragging={modalDragging ? 'true' : undefined}
        data-swiping={swipeOffset !== null ? 'true' : undefined}
        style={panelStyle}
        onPointerDown={handlePanelPointerDown}
        onPointerMove={handlePanelPointerMove}
        onPointerUp={(event) => finishPanelPointer(event, false)}
        onPointerCancel={(event) => finishPanelPointer(event, true)}
        onClickCapture={handlePanelClickCapture}
      >
        <header
          className="floating-calc-head"
          onPointerDown={handleHeaderPointerDown}
          onPointerMove={handleHeaderPointerMove}
          onPointerUp={finishHeaderPointer}
          onPointerCancel={finishHeaderPointer}
        >
          <span className="floating-calc-grip" aria-hidden="true">
            <Icon name="grip" />
          </span>
          <div className="floating-calc-heading">
            <h2 id="floating-calc-title" className="floating-calc-title">
              {toolTitle}
            </h2>
            <p className="floating-calc-sub">
              <span className="floating-calc-sub-drawer">Geser ke kanan untuk menutup</span>
              <span className="floating-calc-sub-desktop">Seret judul untuk memindahkan</span>
            </p>
          </div>
          <button
            type="button"
            className="floating-calc-close"
            aria-label={`Tutup ${toolTitle.toLowerCase()}`}
            onClick={closeCalculator}
          >
            <Icon name="close" />
          </button>
        </header>

        <div className="floating-calc-view" hidden={activeTab !== 'calculator'}>
          <div className="floating-calc-display" role="group" aria-label="Tampilan kalkulator">
            <p
              className={`floating-calc-expression${state.error ? ' is-error' : ''}`}
              role={state.error ? 'alert' : undefined}
            >
              {expression}
            </p>
            <output
              className={valueClass}
              aria-label="Hasil kalkulator"
              aria-live="polite"
              aria-atomic="true"
            >
              {displayText}
            </output>
          </div>

          <div className="floating-calc-pad">
            <div className="floating-calc-keys" role="group" aria-label="Angka dan fungsi">
              {PAD_KEYS.map((key) => {
                if (key.kind === 'digit') {
                  return (
                    <button
                      key={`digit-${key.digit}`}
                      type="button"
                      className="floating-calc-key"
                      onClick={() => dispatch({ type: 'digit', digit: key.digit })}
                      onMouseDown={keepPanelFocus}
                    >
                      {key.digit}
                    </button>
                  );
                }
                return (
                  <button
                    key={`action-${key.action.type}`}
                    type="button"
                    className={`floating-calc-key${key.tone === 'fn' ? ' floating-calc-key--fn' : ''}`}
                    aria-label={key.ariaLabel}
                    onClick={() => dispatch(key.action)}
                    onMouseDown={keepPanelFocus}
                  >
                    {key.icon ? <Icon name={key.icon} /> : key.label}
                  </button>
                );
              })}
            </div>

            <div className="floating-calc-side">
              <div className="floating-calc-ops" role="group" aria-label="Operasi hitung">
                {OPERATOR_KEYS.map((item) => (
                  <button
                    key={item.operator}
                    type="button"
                    aria-label={item.ariaLabel}
                    aria-pressed={state.operator === item.operator}
                    onClick={() => dispatch({ type: 'operator', operator: item.operator })}
                    onMouseDown={keepPanelFocus}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="floating-calc-key floating-calc-equals"
                aria-label="Sama dengan"
                onClick={() => dispatch({ type: 'equals' })}
                onMouseDown={keepPanelFocus}
              >
                =
              </button>
            </div>
          </div>

          <p className="floating-calc-foot">Enter untuk menghitung · Esc untuk menutup</p>
        </div>

        <section className="floating-timer" hidden={activeTab !== 'timer'} aria-label="Timer dapur">
          <form
            className="floating-timer-setter"
            onSubmit={handleAddTimer}
            aria-label="Atur timer baru"
          >
            <div className="floating-timer-setter-head">
              <span id="floating-timer-setter-title" className="floating-timer-setter-title">
                Durasi timer baru
              </span>
              <span id="floating-timer-hint" className="floating-timer-hint">
                {timersFull ? (
                  `Maksimal ${MAX_KITCHEN_TIMERS} timer`
                ) : (
                  <>
                    <Icon name="grip" />
                    Geser atau ↑↓
                  </>
                )}
              </span>
            </div>

            <div
              className="floating-timer-dials"
              role="group"
              aria-labelledby="floating-timer-setter-title"
            >
              <TimerDial
                label="Jam"
                ariaLabel="Jam timer baru"
                value={draftHours}
                min={0}
                max={MAX_TIMER_HOURS}
                pxPerStep={HOUR_DRAG_STEP_PX}
                pageStep={HOUR_PAGE_STEP}
                onChange={setDraftHours}
              />
              <TimerDial
                label="Menit"
                ariaLabel="Menit timer baru"
                value={draftMinutes}
                min={0}
                max={MAX_TIMER_MINUTES}
                pxPerStep={MINUTE_DRAG_STEP_PX}
                pageStep={MINUTE_PAGE_STEP}
                onChange={setDraftMinutes}
              />
            </div>

            <button
              type="submit"
              className="floating-timer-add"
              disabled={addDisabled}
              aria-describedby={timersFull ? 'floating-timer-hint' : undefined}
            >
              <Icon name="plus" />
              Tambah timer
            </button>
          </form>

          {timers.length === 0 ? (
            <p className="floating-timer-empty">
              Belum ada timer. Atur jam dan menit di atas, lalu pilih Tambah timer.
            </p>
          ) : (
            <ol className="floating-timer-list" aria-label="Daftar timer">
              {timers.map((timer) => {
                const toggle = timerToggleMeta(timer);
                const duration = formatTimerDuration(timer.durationMs);
                const progress =
                  timer.durationMs > 0
                    ? clampValue(timer.remainingMs / timer.durationMs, 0, 1)
                    : 0;
                const progressStyle: TimerProgressStyle = {
                  '--timer-progress': String(progress)
                };
                return (
                  <li key={timer.id} className="floating-timer-item" data-status={timer.status}>
                    <div className="floating-timer-readout">
                      <span className="floating-timer-clock">
                        {formatTimerClock(timer.remainingMs)}
                      </span>
                      <span className="floating-timer-state">
                        {TIMER_STATUS_LABELS[timer.status]}
                      </span>
                    </div>
                    <div className="floating-timer-actions">
                      <button
                        type="button"
                        className="floating-timer-action floating-timer-action--primary"
                        aria-label={toggle.label}
                        onClick={() => handleToggleTimer(timer)}
                      >
                        <Icon name={toggle.icon} />
                      </button>
                      <button
                        type="button"
                        className="floating-timer-action"
                        aria-label={`Reset timer ${duration}`}
                        disabled={timer.status === 'idle' && timer.remainingMs === timer.durationMs}
                        onClick={() => handleResetTimer(timer)}
                      >
                        <Icon name="replay" />
                      </button>
                      <button
                        type="button"
                        className="floating-timer-action floating-timer-action--danger"
                        aria-label={`Hapus timer ${duration}`}
                        onClick={() => handleRemoveTimer(timer)}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                    <span className="floating-timer-progress" aria-hidden="true">
                      <span style={progressStyle} />
                    </span>
                  </li>
                );
              })}
            </ol>
          )}

          <p className="floating-calc-foot">
            Geser vertikal atau pakai panah ↑↓ · Esc menutup
          </p>
        </section>
      </div>

      <div
        className="floating-calc-live"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>
    </>
  );
}
