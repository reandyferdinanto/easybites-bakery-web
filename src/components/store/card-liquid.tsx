'use client';

import { useEffect, useId, useRef, useState } from 'react';

export const waveHeight = 30;
type Size = { width: number; height: number };
export const fillLimit = 95;

// Sample in pixels so a wide recipe card gets more crests, not stretched waves.
function surface(level: number, height: number, time: number, size: Size) {
  const baseline = size.height * (1 - level / 100);
  const amplitude = Math.min(height, baseline * .75, (size.height - baseline) * .75);
  function sample(x: number) {
    const wave = .62 * Math.sin(x * .024 + time * 2.8)
      + .39 * Math.sin(x * .046 - time * 3.6 + 1.2)
      + .19 * Math.sin(x * .079 + time * 4.3 - .6)
      + .09 * Math.cos(x * .121 - time * 2.1);
    return baseline + amplitude * wave;
  }

  // Join adjacent midpoints with a common tangent, including at steep crests.
  let y = sample(0);
  let path = `M0 ${y}`;
  for (let x = 0; x < size.width; x += 8) {
    const end = Math.min(x + 8, size.width);
    const next = sample(end);
    path += `Q${x} ${y.toFixed(2)} ${(x + end) / 2} ${((y + next) / 2).toFixed(2)}`;
    y = next;
  }
  return path + `L${size.width} ${y}`;
}

export function Honey({ level, height, time }: { level: number; height: number; time: number }) {
  const id = useId();
  const svg = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<Size>({ width: 360, height: 360 });
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize(entry.contentRect));
    observer.observe(svg.current!);
    return () => observer.disconnect();
  }, []);

  const front = surface(level, height, time, size);
  const back = surface(level, height * .8, 1.6 - time * .72, size);
  const bottom = `V${size.height + 2}H0Z`;
  return (
    <svg ref={svg} className="card-liquid" aria-hidden="true"
      viewBox={`0 0 ${size.width} ${size.height}`} preserveAspectRatio="none">
      <defs>
        <linearGradient id={`${id}-honey`} x2="0" y2="1">
          <stop stopColor="var(--brand-gold)" />
          <stop offset="1" stopColor="var(--accent)" />
        </linearGradient>
        <clipPath id={`${id}-fill`}>
          <path d={front + bottom} />
        </clipPath>
      </defs>
      <path d={back + bottom} fill="var(--brand-gold)" opacity=".48" />
      <g clipPath={`url(#${id}-fill)`}>
        <rect width={size.width} height={size.height} fill={`url(#${id}-honey)`} />
        {bubbles.map(([x, y, radius], i) => (
          <circle
            key={x}
            cx={size.width * x / 360 + 3 * Math.sin(i + time * 2)}
            cy={size.height + 6 - (((360 - y) * size.height / 360 + 6 + time * (9 + i)) % (size.height + 12))}
            r={radius}
            fill="var(--glow-sm)"
            opacity=".45"
          />
        ))}
      </g>
    </svg>
  );
}

const bubbles = [
  [22, 245, 2], [60, 181, 4], [79, 212, 2], [124, 233, 3],
  [195, 312, 4], [221, 254, 2], [236, 262, 5], [286, 215, 3], [328, 240, 2]
];

export function useLiquid(initialLevel: number) {
  const [frame, setFrame] = useState({ level: initialLevel, time: 0 });
  const [running, setRunning] = useState(false);
  const animation = useRef(0);
  const [target, setTarget] = useState(fillLimit);

  useEffect(() => () => cancelAnimationFrame(animation.current), []);

  // Keep the surface moving at the fill limit without restarting the fill controls.
  useEffect(() => {
    if (running || frame.level !== fillLimit) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let ripple = 0;
    let previous = performance.now();
    function tick(now: number) {
      const elapsed = Math.min(Math.max(now - previous, 0), 64);
      previous = now;
      setFrame(current => ({ ...current, time: current.time + elapsed * .00035 }));
      ripple = requestAnimationFrame(tick);
    }
    function syncMotion() {
      cancelAnimationFrame(ripple);
      if (!motion.matches) {
        previous = performance.now();
        ripple = requestAnimationFrame(tick);
      }
    }
    syncMotion();
    motion.addEventListener('change', syncMotion);
    return () => {
      cancelAnimationFrame(ripple);
      motion.removeEventListener('change', syncMotion);
    };
  }, [frame.level, running]);

  function stop() {
    cancelAnimationFrame(animation.current);
    setRunning(false);
  }

  function play(from: number, to: number, seconds: number) {
    cancelAnimationFrame(animation.current);
    setTarget(to);
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    const ms = seconds * 1000 * Math.abs(to - from) / fillLimit;
    setRunning(true);
    function tick(now: number) {
      const elapsed = Math.max(0, now - start);
      const progress = motion.matches || !ms ? 1 : Math.min(elapsed / ms, 1);
      setFrame({
        level: progress === 1 ? to : from + (to - from) * progress,
        time: frame.time + elapsed / 1000
      });
      if (progress < 1) animation.current = requestAnimationFrame(tick);
      else setRunning(false);
    }
    tick(start);
  }

  function seek(level: number) {
    stop();
    setTarget(fillLimit);
    setFrame({ ...frame, level });
  }

  return { frame, running, target, play, stop, seek };
}

export function useCardLiquid() {
  const { frame, play, target, running } = useLiquid(0);
  const active = running ? target === fillLimit : frame.level === fillLimit;

  function activate(fill: boolean) {
    if (active === fill) return;
    play(frame.level, fill ? fillLimit : 0, fill ? .45 : .25);
  }

  return { frame, active, activate };
}
