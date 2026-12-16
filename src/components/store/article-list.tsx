'use client';

import { useState } from 'react';

import { ArticleRotator } from './article-rotator';
import { DetailDialog } from './detail-dialog';
import type { Article } from '@/lib/content/types';

type ArticleListProps = {
  articles: Article[];
  variant: 'home' | 'journal';
  emptyMessage: string;
};

export function ArticleList({ articles, variant, emptyMessage }: ArticleListProps) {
  if (variant === 'home') {
    return <ArticleRotator articles={articles} emptyMessage={emptyMessage} />;
  }

  return <ArticleGrid articles={articles} emptyMessage={emptyMessage} />;
}

function ArticleGrid({ articles, emptyMessage }: { articles: Article[]; emptyMessage: string }) {
  const [selected, setSelected] = useState<Article | null>(null);

  return (
    <>
      <div className="article-grid">
        {articles.length ? (
          articles.map((article) => (
            <button
              key={article.id}
              type="button"
              className="article"
              onClick={() => setSelected(article)}
            >
              <img loading="lazy" src={article.image} alt="" />
              <span>
                <span className="category">{article.category}</span>
                <strong>{article.name}</strong>
                <span className="read">Baca {article.category.toLocaleLowerCase('id')}</span>
              </span>
            </button>
          ))
        ) : (
          <p className="empty">{emptyMessage}</p>
        )}
      </div>

      <DetailDialog kind="article" item={selected} onClose={() => setSelected(null)} />
    </>
  );
}
