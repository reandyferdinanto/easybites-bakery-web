export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

export type KitchenTimer = {
  id: string;
  durationMs: number;
  remainingMs: number;
  status: TimerStatus;
  /** Epoch timestamp when a running timer ends; null for idle/paused/finished. */
  endsAt: number | null;
};

export type TimerAction =
  | { type: 'hydrate'; timers: KitchenTimer[] }
  | { type: 'add'; id: string; durationMs: number }
  | { type: 'start'; id: string; now: number }
  | { type: 'pause'; id: string; now: number }
  | { type: 'reset'; id: string }
  | { type: 'remove'; id: string }
  | { type: 'tick'; now: number };

export const MAX_KITCHEN_TIMERS = 8;
export const MINUTE_MS = 60_000;
export const MAX_TIMER_HOURS = 23;
export const MAX_TIMER_MINUTES = 59;
export const DEFAULT_TIMER_HOURS = 0;
export const DEFAULT_TIMER_MINUTES = 5;
export const TIMERS_STORAGE_KEY = 'easybites.tools.timers';
export const EMPTY_TIMERS: KitchenTimer[] = [];

export function timerDurationMs(hours: number, minutes: number): number {
  return (hours * 60 + minutes) * MINUTE_MS;
}

export function createKitchenTimer(id: string, durationMs: number): KitchenTimer {
  return {
    id,
    durationMs,
    remainingMs: durationMs,
    status: 'idle',
    endsAt: null
  };
}

export function createTimerId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `timer-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function timerRemainingMs(timer: KitchenTimer, now: number): number {
  if (timer.status === 'running' && timer.endsAt !== null) {
    return Math.max(0, timer.endsAt - now);
  }
  return timer.remainingMs;
}

export function kitchenTimerReducer(timers: KitchenTimer[], action: TimerAction): KitchenTimer[] {
  switch (action.type) {
    case 'hydrate':
      return action.timers.slice(0, MAX_KITCHEN_TIMERS);

    case 'add': {
      if (timers.length >= MAX_KITCHEN_TIMERS || action.durationMs <= 0) return timers;
      return [...timers, createKitchenTimer(action.id, action.durationMs)];
    }

    case 'start':
      return timers.map((timer) => {
        if (timer.id !== action.id || timer.status === 'running') return timer;
        const remaining = timer.remainingMs > 0 ? timer.remainingMs : timer.durationMs;
        return {
          ...timer,
          remainingMs: remaining,
          status: 'running' as const,
          endsAt: action.now + remaining
        };
      });

    case 'pause':
      return timers.map((timer) => {
        if (timer.id !== action.id || timer.status !== 'running' || timer.endsAt === null) {
          return timer;
        }
        const remaining = Math.max(0, timer.endsAt - action.now);
        return {
          ...timer,
          remainingMs: remaining,
          status: remaining > 0 ? ('paused' as const) : ('finished' as const),
          endsAt: null
        };
      });

    case 'reset':
      return timers.map((timer) =>
        timer.id === action.id
          ? { ...timer, remainingMs: timer.durationMs, status: 'idle' as const, endsAt: null }
          : timer
      );

    case 'remove':
      return timers.filter((timer) => timer.id !== action.id);

    case 'tick': {
      let changed = false;
      const next = timers.map((timer) => {
        if (timer.status !== 'running' || timer.endsAt === null) return timer;
        const remaining = Math.max(0, timer.endsAt - action.now);
        if (remaining <= 0) {
          changed = true;
          return { ...timer, remainingMs: 0, status: 'finished' as const, endsAt: null };
        }
        if (remaining === timer.remainingMs) return timer;
        changed = true;
        return { ...timer, remainingMs: remaining };
      });
      return changed ? next : timers;
    }
  }
}

/** Formats the countdown as MM:SS, or H:MM:SS once an hour is involved. */
export function formatTimerClock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const paddedMinutes = String(minutes).padStart(2, '0');
  const paddedSeconds = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${paddedMinutes}:${paddedSeconds}` : `${paddedMinutes}:${paddedSeconds}`;
}

/** Human duration for labels and announcements: "5 menit", "1 jam 30 menit". */
export function formatTimerDuration(durationMs: number): string {
  const totalMinutes = Math.max(1, Math.round(durationMs / MINUTE_MS));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0 && minutes > 0) return `${hours} jam ${minutes} menit`;
  if (hours > 0) return `${hours} jam`;
  return `${minutes} menit`;
}

function isTimerStatus(value: unknown): value is TimerStatus {
  return value === 'idle' || value === 'running' || value === 'paused' || value === 'finished';
}

/**
 * Parses persisted timers defensively. Running timers resume from their stored
 * deadline; ones that expired while the page was closed settle as finished.
 */
export function loadKitchenTimers(raw: string | null, now: number): KitchenTimer[] {
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const timers: KitchenTimer[] = [];
  for (const item of parsed) {
    if (!item || typeof item !== 'object') continue;
    const record = item as Record<string, unknown>;
    const id = typeof record.id === 'string' && record.id ? record.id : null;
    const durationMs =
      typeof record.durationMs === 'number' && Number.isFinite(record.durationMs)
        ? Math.round(record.durationMs)
        : 0;
    if (!id || durationMs <= 0 || !isTimerStatus(record.status)) continue;
    if (timers.some((timer) => timer.id === id)) continue;

    const status = record.status;
    const storedRemaining =
      typeof record.remainingMs === 'number' && Number.isFinite(record.remainingMs)
        ? Math.max(0, Math.min(record.remainingMs, durationMs))
        : durationMs;
    const storedEndsAt =
      typeof record.endsAt === 'number' && Number.isFinite(record.endsAt) ? record.endsAt : null;

    let nextStatus: TimerStatus = status;
    let remainingMs = storedRemaining;
    let endsAt: number | null = status === 'running' ? storedEndsAt : null;

    if (status === 'idle') {
      remainingMs = durationMs;
    } else if (status === 'finished') {
      remainingMs = 0;
    } else if (status === 'running') {
      if (endsAt === null) {
        nextStatus = 'paused';
      } else {
        remainingMs = Math.max(0, endsAt - now);
        if (remainingMs <= 0) {
          nextStatus = 'finished';
          remainingMs = 0;
          endsAt = null;
        }
      }
    }

    if (nextStatus === 'paused' && remainingMs <= 0) {
      nextStatus = 'finished';
      remainingMs = 0;
      endsAt = null;
    }

    timers.push({ id, durationMs, remainingMs, status: nextStatus, endsAt });
    if (timers.length >= MAX_KITCHEN_TIMERS) break;
  }
  return timers;
}
