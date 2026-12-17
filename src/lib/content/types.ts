export const PRODUCT_CATEGORIES = ['Kue kering', 'Roti'] as const;
export const ARTICLE_CATEGORIES = ['Tips', 'Resep'] as const;
export const ORDER_STATUSES = ['closed', 'scheduled', 'open', 'full'] as const;

export type ProductCategory = (typeof PRODUCT_CATEGORIES)[number];
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/**
 * How the shop presents ordering today. A scheduled batch becomes `open`
 * automatically once `opensAt` arrives; the other states are manual.
 */
export type OrderPhase = OrderStatus;

export type OrderSettings = {
  status: OrderStatus;
  batchName: string;
  /** ISO dates (YYYY-MM-DD) or an empty string when not decided yet. */
  opensAt: string;
  closesAt: string;
  /** Remaining slots, maintained by the owner; null hides the count. */
  slots: number | null;
  note: string;
};

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  image: string;
  price: number | null;
  unit: string;
  published: boolean;
};

export type Article = {
  id: string;
  name: string;
  category: ArticleCategory;
  description: string;
  image: string;
  published: boolean;
  question?: string;
  answer?: string;
};

export type PhoneSlideSettings = {
  title: string;
  caption: string;
  buttonLabel: string;
  destination: ProductCategory | 'Semua';
};

export type PhoneCarouselSettings = {
  autoplay: boolean;
  intervalSeconds: number;
  bread: PhoneSlideSettings;
  cookies: PhoneSlideSettings;
};

export type HomeContent = {
  title: string;
  description: string;
  image: string;
  instagram: string;
  breadTitle: string;
  breadDescription: string;
  breadImage: string;
  phoneCarousel: PhoneCarouselSettings;
};

export type ContentKind = 'products' | 'articles' | 'home' | 'order';
export type ContentItem = Product | Article | HomeContent | OrderSettings;

export type Revisioned<T> = T & { rev: number };

export type PublicSnapshot = {
  home: HomeContent;
  products: Product[];
  articles: Article[];
  order: OrderSettings;
  orderPhase: OrderPhase;
};

export type AdminSnapshot = {
  home: Revisioned<HomeContent>;
  products: Revisioned<Product>[];
  articles: Revisioned<Article>[];
  order: Revisioned<OrderSettings>;
  orderPhase: OrderPhase;
};

export const CONTENT_KINDS = ['products', 'articles', 'home', 'order'] as const;

export function isContentKind(value: string): value is ContentKind {
  return (CONTENT_KINDS as readonly string[]).includes(value);
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return (ORDER_STATUSES as readonly unknown[]).includes(value);
}

export function isProductCategory(value: unknown): value is ProductCategory {
  return (PRODUCT_CATEGORIES as readonly unknown[]).includes(value);
}

export function isArticleCategory(value: unknown): value is ArticleCategory {
  return (ARTICLE_CATEGORIES as readonly unknown[]).includes(value);
}
