'use client';

import Link from 'next/link';
import { useState } from 'react';
import { Honey, fillLimit, useCardLiquid, useLiquid, waveHeight } from '@/components/store/card-liquid';

import { Icon } from '@/components/ui/icon';
import type { Product } from '@/lib/content/types';
import styles from './page.module.css';


type CardProps = {
  product: Product;
  frame: { level: number; time: number };
  height: number;
  zoomed: boolean;
  action: string;
  onToggle: () => void;
  onHover?: (active: boolean) => void;
};

function ProductCard({ product, frame, height, zoomed, action, onToggle, onHover }: CardProps) {
  const [favorite, setFavorite] = useState(false);
  return (
    <article className={`product-tile ${styles.product}`} data-high={frame.level >= 55 || undefined}
      data-zoomed={zoomed || undefined}
      onPointerEnter={event => { if (event.pointerType === 'mouse') onHover?.(true); }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') onHover?.(false); }}>
      <Honey {...frame} height={height} />
      <button type="button" className={styles.trigger} onClick={onToggle}
        aria-label={onHover ? `${action} ${product.name}` : action} />
      <span className={`card-copy ${styles.copy}`}>
        <span className="category">{product.category}</span>
        <strong className="product-name">{product.name}</strong>
        <span className="card-price">Tanyakan harga</span>
        <Link href={`/katalog/${product.id}`} className="open-icon" aria-label={`Lihat ${product.name}`}>
          <Icon name="chevron-right" />
        </Link>
      </span>
      <span className="product-photo">
        <img src={product.image} alt={product.name} />
      </span>
      <button type="button" className={`favorite ${styles.favorite}`} aria-pressed={favorite}
        aria-label={`Favorit ${product.name}`} onClick={() => setFavorite(!favorite)}>
        <Icon name="heart" />
      </button>
    </article>
  );
}

export function HoverProduct({ product }: { product: Product }) {
  const { frame, active, activate } = useCardLiquid();
  return (
    <ProductCard product={product} frame={frame} height={waveHeight} onHover={activate} zoomed={active}
      action={active ? 'Kosongkan kartu' : 'Isi kartu'} onToggle={() => activate(!active)} />
  );
}

export function LiquidDemo({ product }: { product: Product }) {
  const [recipe, setRecipe] = useState(false);
  const [height, setHeight] = useState(waveHeight);
  const [duration, setDuration] = useState(2.5);
  const { frame, running, target, play, stop, seek } = useLiquid(70);
  const percent = Math.round(frame.level);

  function toggle() {
    if (running) return stop();
    play(frame.level, draining ? 0 : fillLimit, duration);
  }

  const draining = frame.level >= fillLimit || (frame.level > 0 && target === 0);
  const action = running ? 'Jeda' : draining ? 'Kosongkan kartu' : 'Isi kartu';

  return (
    <section className={styles.demo}>
      <div className={styles.intro}>
        <h1>Gelombang madu</h1>
        <p>Ketuk kartu untuk mengisi hingga {fillLimit}%, menjeda, atau mengosongkannya.</p>
      </div>

      <div className={styles.preview}>
        <div className={`slide-switch liquid-track ${styles.switcher}`} role="group" aria-label="Contoh kartu">
          <button type="button" aria-pressed={recipe} onClick={() => setRecipe(true)}>
            <Icon name="book" /> Kartu resep
          </button>
          <button type="button" aria-pressed={!recipe} onClick={() => setRecipe(false)}>
            <Icon name="cookie" /> Kartu produk
          </button>
        </div>

        {recipe ? (
          <div data-page="journal">
            <article className={`article ${styles.recipe}`} data-high={percent >= 60 || undefined}>
              <Honey {...frame} height={height} />
              <img src="/images/kaastangel.jpg" alt="" />
              <button type="button" className={styles.trigger} onClick={toggle} aria-label={action} />
              <span>
                <span className={`category ${styles.recipeCategory}`}>Resep</span>
                <strong>Kastengel cheddar empat bahan</strong>
                <Link className="read" href="/tips-resep/kastengel-cheddar">Baca resep</Link>
              </span>
            </article>
          </div>
        ) : (
          <ProductCard product={product} frame={frame} height={height} action={action} onToggle={toggle}
            zoomed={running ? target === fillLimit : frame.level === fillLimit} />
        )}
      </div>

      <div className={styles.controls}>
        <label>
          Isi kartu <span aria-hidden="true">{percent}%</span>
          <input type="range" min="0" max={fillLimit} value={percent} aria-valuetext={percent + '%'}
            onChange={event => seek(event.target.valueAsNumber)} />
        </label>
        <label>
          Tinggi gelombang <span aria-hidden="true">{height}</span>
          <input type="range" min="0" max="36" value={height}
            onChange={event => setHeight(event.target.valueAsNumber)} />
        </label>
        <label>
          Durasi pengisian <span aria-hidden="true">{duration.toLocaleString('id-ID')} detik</span>
          <input type="range" min=".5" max="5" step=".5" value={duration}
            aria-valuetext={duration.toLocaleString('id-ID') + ' detik'}
            onChange={event => {
              const seconds = event.target.valueAsNumber;
              setDuration(seconds);
              if (running) play(frame.level, target, seconds);
            }} />
        </label>
        <button type="button" className="button primary" onClick={() => play(0, fillLimit, duration)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3 4v6h6M3.5 10a9 9 0 1 1 1.8 8" />
          </svg>
          Putar dari awal
        </button>
      </div>
    </section>
  );
}
