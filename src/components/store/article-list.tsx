'use client';

import { useState } from 'react';

import { ArticleRotator } from './article-rotator';
import { articlePath } from '@/lib/content/paths';
import { DetailLink } from './detail-link';
import { DetailDialog } from './detail-dialog';
import { ARTICLE_CATEGORIES, type Article, type ArticleCategory } from '@/lib/content/types';

type ArticleListProps = {
  articles: Article[];
  variant: 'home' | 'journal';
  emptyMessage: string;
};

export function ArticleList({ articles, variant, emptyMessage }: ArticleListProps) {
  const [filter, setFilter] = useState<ArticleCategory | 'Semua'>('Semua');
  const groups = {
    Semua: articles,
    Tips: articles.filter((item) => item.category === 'Tips'),
    Resep: articles.filter((item) => item.category === 'Resep')
  };
  const canFilter = groups.Tips.length > 0 && groups.Resep.length > 0;
  const active = canFilter ? filter : 'Semua';
  const visible = groups[active];

  return (
    <>
      {canFilter && (
        <div className="slide-switch article-filter liquid-track" role="group" aria-label="Kategori artikel">
          {(['Semua', ...ARTICLE_CATEGORIES] as const).map((category) => (
            <button
              key={category}
              type="button"
              aria-pressed={active === category}
              onClick={() => setFilter(category)}
            >
              {category}
              {category !== 'Semua' && ` (${groups[category].length})`}
            </button>
          ))}
        </div>
      )}
      {variant === 'home' ? (
        <ArticleRotator key={active} articles={visible} emptyMessage={emptyMessage} />
      ) : (
        <ArticleGrid articles={visible} emptyMessage={emptyMessage} />
      )}
    </>
  );
}


function ArticleGrid({ articles, emptyMessage }: { articles: Article[]; emptyMessage: string }) {
  const [selected, setSelected] = useState<Article | null>(null);

  return (
    <>
      <div className="article-grid">
        {articles.length ? (
          articles.map((article) => (
            <DetailLink
              key={article.id}
              href={articlePath(article.id)}
              className="article"
              onOpen={() => setSelected(article)}
            >
              <img loading="lazy" src={article.image} alt="" />
              <span>
                <span className="category">{article.category}</span>
                <strong>{article.name}</strong>
                <span className="read">Baca {article.category.toLocaleLowerCase('id')}</span>
              </span>
            </DetailLink>
          ))
        ) : (
          <p className="empty">{emptyMessage}</p>
        )}
      </div>

      <DetailDialog kind="article" item={selected} onClose={() => setSelected(null)} />
    </>
  );
}
