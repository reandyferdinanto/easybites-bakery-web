'use client';

import { useEffect, useState } from 'react';

import { Icon } from '@/components/ui/icon';
import { DetailDialog } from './detail-dialog';
import { articlePath } from '@/lib/content/paths';
import { DetailLink } from './detail-link';
import type { Article } from '@/lib/content/types';

type ArticleRotatorProps = {
  articles: Article[];
  emptyMessage: string;
};

const ROTATE_MS = 6000;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function articleTitle(article: Article): string {
  return article.question || article.name;
}

export function ArticleRotator({ articles, emptyMessage }: ArticleRotatorProps) {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState<Article | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const count = articles.length;
  const index = count > 0 ? active % count : 0;
  const autoPlaying = count > 1 && !reducedMotion && !hovered && !focused && !selected;

  useEffect(() => {
    const media = window.matchMedia(REDUCED_MOTION);
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!autoPlaying) return;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % count);
    }, ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [autoPlaying, count, index]);

  if (!count) {
    return <p className="empty">{emptyMessage}</p>;
  }

  function goTo(next: number) {
    setActive(((next % count) + count) % count);
  }

  return (
    <>
      <div
        className="article-rotator"
        role="region"
        aria-roledescription="karusel"
        aria-label="Tips dan resep"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div
          className="article-grid article-rotator-grid"
          aria-live={autoPlaying ? 'off' : 'polite'}
        >
          {articles.map((article, i) => {
            const isActive = i === index;
            return (
              <DetailLink
                key={article.id}
                href={articlePath(article.id)}
                className="article article-slide"
                data-active={isActive}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                onOpen={() => setSelected(article)}
              >
                <img loading="lazy" src={article.image} alt="" />
                <span>
                  <span className="category">{article.category}</span>
                  <strong>{articleTitle(article)}</strong>
                  <span className="article-excerpt">
                    {article.answer || article.description.split('\n')[0]}
                  </span>
                  <span className="read">Baca {article.category.toLocaleLowerCase('id')}</span>
                </span>
              </DetailLink>
            );
          })}
        </div>

        {count > 1 && (
          <div className="article-rotator-bar">
            <button
              type="button"
              className="rotator-btn rotator-prev"
              aria-label="Artikel sebelumnya"
              onClick={() => goTo(index - 1)}
            >
              <Icon name="chevron-right" />
            </button>
            {count > 5 ? (
              <span className="rotator-count">{index + 1} dari {count}</span>
            ) : (
              <div className="rotator-dots liquid-track" role="group" aria-label="Pilih artikel">
                {articles.map((article, i) => (
                  <button
                    key={article.id}
                    type="button"
                    className="rotator-dot"
                    aria-label={`Tampilkan ${articleTitle(article)}`}
                    aria-current={i === index ? 'true' : undefined}
                    onClick={() => goTo(i)}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              className="rotator-btn"
              aria-label="Artikel berikutnya"
              onClick={() => goTo(index + 1)}
            >
              <Icon name="chevron-right" />
            </button>
          </div>
        )}
      </div>

      <DetailDialog kind="article" item={selected} onClose={() => setSelected(null)} />
    </>
  );
}
