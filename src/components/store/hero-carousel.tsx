'use client';

import Link from 'next/link';
import { useRef, useState, type PointerEvent } from 'react';

import { Icon } from '@/components/ui/icon';
import type { HomeContent } from '@/lib/content/types';

type Slide = {
  title: string;
  description: string;
  image: string;
  category: 'Kue kering' | 'Roti';
};

type Gesture = { id: number; x: number; y: number };

export function HeroCarousel({ home }: { home: HomeContent }) {
  const slides: Slide[] = [
    {
      title: home.title,
      description: home.description,
      image: home.image,
      category: 'Kue kering'
    },
    {
      title: home.breadTitle,
      description: home.breadDescription,
      image: home.breadImage,
      category: 'Roti'
    }
  ];

  const [active, setActive] = useState(0);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const gesture = useRef<Gesture | null>(null);
  const slide = slides[active];
  const lines = slide.title.split('\n');

  function show(index: number) {
    setActive(index);
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (
      event.pointerType === 'mouse' ||
      !event.isPrimary ||
      (event.target as Element).closest('a,button')
    ) {
      return;
    }
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>) {
    const start = gesture.current;
    if (!start || event.pointerId !== start.id) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    gesture.current = null;
    if (dx >= 40 && dx > dy * 1.5) show(1 - active);
  }

  return (
    <section
      className="hero"
      aria-label="Pilihan panggangan"
      aria-roledescription="karusel"
      onPointerDown={handlePointerDown}
      onPointerCancel={() => {
        gesture.current = null;
      }}
      onPointerUp={handlePointerUp}
    >
      <div className="cover" data-category={slide.category}>
        <div className="hero-copy">
          <div className="slide-switch" role="group" aria-label="Pilih slide">
            {slides.map((item, index) => (
              <button
                key={item.category}
                ref={(element) => {
                  buttonRefs.current[index] = element;
                }}
                type="button"
                aria-pressed={index === active}
                aria-controls="hero-panel"
                onClick={() => show(index)}
                onKeyDown={(event) => {
                  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
                  event.preventDefault();
                  const next = 1 - active;
                  show(next);
                  buttonRefs.current[next]?.focus();
                }}
              >
                <Icon name={index === 0 ? 'cookie' : 'bread'} />
                {item.category}
              </button>
            ))}
          </div>

          <div id="hero-panel" className="hero-panel" key={active} aria-live="polite" aria-atomic="true">
            <h1 className="hero-title">
              {lines[0]}
              {lines.length > 1 && (
                <>
                  <br />
                  <em>{lines.slice(1).join(' ')}</em>
                </>
              )}
            </h1>
            <p className="hero-desc">{slide.description}</p>
          </div>

          <Link
            className="button sunshine hero-link"
            href={`/katalog?kategori=${encodeURIComponent(slide.category)}`}
          >
            <span>Lihat {slide.category.toLocaleLowerCase('id')}</span>
            <Icon name="chevron-right" />
          </Link>
        </div>

        <div className="cover-photo">
          <img key={slide.image} src={slide.image} alt="" fetchPriority="high" />
        </div>
      </div>
    </section>
  );
}
