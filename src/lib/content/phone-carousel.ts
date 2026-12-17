import type { HomeContent, PhoneCarouselSettings } from './types';

export const CAROUSEL_INTERVALS = [2, 2.5, 3, 4, 5] as const;

export const defaultPhoneCarousel: PhoneCarouselSettings = {
  autoplay: true,
  intervalSeconds: 2.5,
  bread: { title: '', caption: '', buttonLabel: 'Lihat roti', destination: 'Roti' },
  cookies: { title: '', caption: '', buttonLabel: 'Lihat kue kering', destination: 'Kue kering' }
};

export function phoneHeroSlides(home: HomeContent) {
  const { bread, cookies } = home.phoneCarousel;
  return [
    {
      ...bread, category: 'Roti', title: bread.title || home.breadTitle,
      image: home.breadImage === '/images/salt-bread.jpg' ? '/images/roti-kopi-mobile.webp' : home.breadImage
    },
    {
      ...cookies, category: 'Kue kering', title: cookies.title || home.title, image: home.image
    }
  ];
}
