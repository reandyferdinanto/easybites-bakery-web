'use client';

import { useEffect, useState } from 'react';

import { Icon } from '@/components/ui/icon';
import { DetailDialog } from './detail-dialog';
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

  const count = articles.length;
  const index = count > 0 ? active % count : 0;
  const autoPlaying = count > 1 && !reducedMotion;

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
        aria-roledescription="carousel"
        aria-label="Tips dan resep"
      >
        <div
          className="article-grid article-rotator-grid"
          aria-live={autoPlaying ? 'off' : 'polite'}
        >
          {articles.map((article, i) => {
            const isActive = i === index;
            return (
              <button
                key={article.id}
                type="button"
                className="article article-slide"
                data-active={isActive}
                aria-hidden={!isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => setSelected(article)}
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
              </button>
            );
          })}
        </div>

        {count > 1 && (
          <div className="article-rotator-bar">
            <button
              type="button"
              className="rotator-btn rotator-prev"
              aria-label="Tips sebelumnya"
              onClick={() => goTo(index - 1)}
            >
              <Icon name="chevron-right" />
            </button>
            <div className="rotator-dots" role="group" aria-label="Pilih tips">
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
            <button
              type="button"
              className="rotator-btn"
              aria-label="Tips berikutnya"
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
