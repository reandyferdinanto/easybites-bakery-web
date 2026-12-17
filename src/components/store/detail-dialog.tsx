'use client';

import { Icon } from '@/components/ui/icon';
import type { ReactNode } from 'react';
import { Modal } from '@/components/ui/modal';
import { formatPrice } from '@/lib/numbers';
import { orderProductCopy } from '@/lib/content/order';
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
  const productCopy =
    props.kind === 'product' ? orderProductCopy(props.order, props.orderPhase) : null;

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

            {props.kind === 'product' && product && productCopy && (
              <>
                <p className="detail-availability" data-phase={props.orderPhase}>
                  <span className="detail-dot" aria-hidden="true" />
                  {productCopy.availability}
                </p>
                <p className="detail-price">{formatPrice(product)}</p>
                <a
                  className="button primary"
                  href={`https://www.instagram.com/${props.instagram}/`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name="ig" /> {productCopy.cta}
                </a>
                {props.favoriteAction}
              </>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
