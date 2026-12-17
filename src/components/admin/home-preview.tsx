import { Icon } from '@/components/ui/icon';
import type { HomeContent } from '@/lib/content/types';
import { phoneHeroSlides } from '@/lib/content/phone-carousel';

export function HomePreview({ home }: { home: HomeContent }) {
  const slides = [
    {
      name: 'Slide kue kering',
      title: home.title,
      description: home.description,
      image: home.image
    },
    {
      name: 'Slide roti',
      title: home.breadTitle,
      description: home.breadDescription,
      image: home.breadImage
    }
  ];

  return (
    <>
      <div className="previews">
        {slides.map((slide) => (
          <article className="preview" key={slide.name}>
            <img src={slide.image} alt="" />
            <div className="preview-body">
              <p className="eyebrow">{slide.name}</p>
              <h2>{slide.title}</h2>
              <p>{slide.description}</p>
            </div>
          </article>
        ))}
      </div>
      <h3>Carousel ponsel</h3>
      <p className="preview-note">
        {home.phoneCarousel.autoplay
          ? `Otomatis setiap ${home.phoneCarousel.intervalSeconds.toLocaleString('id-ID')} detik.`
          : 'Pergantian slide manual.'}
      </p>
      <div className="previews">
        {phoneHeroSlides(home).map((slide) => (
          <article className="preview" key={slide.category}>
            <img src={slide.image} alt="" />
            <div className="preview-body">
              <p className="eyebrow">{slide.category}</p>
              <h2>{slide.title}</h2>
              {slide.caption && <p>{slide.caption}</p>}
              <p><strong>{slide.buttonLabel}</strong> → {slide.destination === 'Semua' ? 'Semua produk' : slide.destination}</p>
            </div>
          </article>
        ))}
      </div>
      <p className="preview-note">
        <Icon name="ig" />
        <span>Tombol pesan mengarah ke <strong>@{home.instagram}</strong></span>
      </p>
    </>
  );
}
