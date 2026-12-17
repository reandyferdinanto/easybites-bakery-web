'use client';

import { Icon } from '@/components/ui/icon';
import Link from 'next/link';
import { articlePath, productPath } from '@/lib/content/paths';
import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import { ProductOrder } from './product-order';
import type { Article, OrderPhase, OrderSettings, Product } from '@/lib/content/types';

type DetailDialogProps =
  | {
      kind: 'product';
      item: Product | null;
      instagram: string;
      order: OrderSettings;
      orderPhase: OrderPhase;
      favoriteAction?: ReactNode;
      onClose: () => void;
    }
  | {
      kind: 'article';
      item: Article | null;
      onClose: () => void;
    };

export function DetailDialog(props: DetailDialogProps) {
  const { item, onClose } = props;
  const product = props.kind === 'product' ? props.item : null;
  const article = props.kind === 'article' ? props.item : null;

  return (
    <Modal open={Boolean(item)} onClose={onClose} labelId={item ? 'detail-title' : undefined}>
      <div className="detail-close">
        <button type="button" className="close" aria-label="Tutup detail" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>

      {item && (
        <>
          <img className="detail-photo" src={item.image} alt={item.name} data-category={item.category} />
          <div className="detail-copy">
            <span className="category">{item.category}</span>
            <h2 id="detail-title">{item.name}</h2>

            {article?.question && article.answer && (
              <div className="detail-qa">
                <p className="detail-question">{article.question}</p>
                <p className="detail-answer">{article.answer}</p>
              </div>
            )}

            <p className="multiline">{item.description}</p>

            {props.kind === 'product' && product && (
              <>
                <ProductOrder product={product} instagram={props.instagram} order={props.order} orderPhase={props.orderPhase} />
                {props.favoriteAction}
              </>
            )}
            <Link className="detail-link" href={product ? productPath(item.id) : articlePath(item.id)}>
              Buka halaman {product ? 'produk' : item.category.toLocaleLowerCase('id')}
              <Icon name="arrow-up-right" />
            </Link>
          </div>
        </>
      )}
    </Modal>
  );
}
