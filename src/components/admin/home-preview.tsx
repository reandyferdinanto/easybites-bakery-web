import { Icon } from '@/components/ui/icon';
import type { HomeContent } from '@/lib/content/types';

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
      <p className="preview-note">
        <Icon name="ig" />
        Tombol pesan mengarah ke <strong>@{home.instagram}</strong>
      </p>
    </>
  );
}
