'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type TouchEvent } from 'react';

import { phoneHeroSlides } from '@/lib/content/phone-carousel';
import type { HomeContent } from '@/lib/content/types';

export function PhoneHeroCarousel({ home }: { home: HomeContent }) {
  const slides = phoneHeroSlides(home);
  const { autoplay, intervalSeconds } = home.phoneCarousel;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [touching, setTouching] = useState(false);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    if (!autoplay || paused || touching) return;
    const media = window.matchMedia('(max-width: 680px) and (prefers-reduced-motion: no-preference)');
    let timer: number | undefined;
    function schedule() {
      window.clearInterval(timer);
      if (media.matches && !document.hidden) {
        timer = window.setInterval(() => setActive((index) => 1 - index), intervalSeconds * 1000);
      }
    }
    schedule();
    media.addEventListener('change', schedule);
    document.addEventListener('visibilitychange', schedule);
    return () => {
      window.clearInterval(timer);
      media.removeEventListener('change', schedule);
      document.removeEventListener('visibilitychange', schedule);
    };
  }, [autoplay, intervalSeconds, paused, touching]);

  function selectSlide(index: number) {
    setPaused(true);
    setActive(index);
  }

  function finishSwipe(event: TouchEvent) {
    const start = touchStart.current;
    touchStart.current = null;
    setTouching(false);
    if (!start || event.changedTouches.length !== 1) return;
    const dx = Math.abs(event.changedTouches[0].clientX - start.x);
    const dy = Math.abs(event.changedTouches[0].clientY - start.y);
    if (dx >= 40 && dx > dy * 1.5) selectSlide(1 - active);
  }

  return (
    <section className="phone-hero" aria-label="Pilihan panggangan" aria-roledescription="karusel">
      <div
        className="phone-hero-panels"
        onFocus={() => setPaused(true)}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          touchStart.current = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : null;
          setTouching(Boolean(touchStart.current));
        }}
        onTouchCancel={() => { touchStart.current = null; setTouching(false); }}
        onTouchEnd={finishSwipe}
      >
        {slides.map((slide, index) => (
          <div
            key={slide.category}
            id={`phone-slide-${index}`}
            className="phone-hero-copy"
            data-active={active === index}
            inert={active !== index}
            aria-hidden={active !== index}
            style={{ '--slide-photo': `url("${slide.image}")` } as CSSProperties}
          >
            <h2>{slide.title}</h2>
            {slide.caption && <p>{slide.caption}</p>}
            <Link
              className="button sunshine"
              href={slide.destination === 'Semua' ? '/katalog' : `/katalog?kategori=${encodeURIComponent(slide.destination)}`}
            >
              {slide.buttonLabel}
            </Link>
          </div>
        ))}
      </div>
      <div className="phone-hero-controls liquid-track" role="group" aria-label="Kontrol slide">
        {slides.map((slide, index) => (
          <button type="button" key={slide.category} aria-pressed={active === index}
            aria-controls={`phone-slide-${index}`} onClick={() => selectSlide(index)}>
            {slide.category}
          </button>
        ))}
        {autoplay && (
          <button type="button" className="phone-playback"
            aria-label={paused ? 'Lanjutkan slide otomatis' : 'Jeda slide otomatis'}
            onClick={() => setPaused((current) => !current)}>
            <span aria-hidden="true">{paused ? '▶' : 'Ⅱ'}</span>
          </button>
        )}
      </div>
    </section>
  );
}
