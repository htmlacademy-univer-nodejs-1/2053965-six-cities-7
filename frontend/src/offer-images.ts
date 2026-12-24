const LEGACY_OFFER_IMAGES: Readonly<Record<string, string>> = {
  'preview-1.jpg': '/img/apartment-small-03.jpg',
  'preview-2.jpg': '/img/apartment-small-04.jpg',
  'preview-3.jpg': '/img/room-small.jpg',
  'preview-4.jpg': '/img/studio-01.jpg',
  'photo-1.jpg': '/img/apartment-01.jpg',
  'photo-2.jpg': '/img/apartment-02.jpg',
  'photo-3.jpg': '/img/apartment-03.jpg',
  'photo-4.jpg': '/img/studio-01.jpg',
  'photo-5.jpg': '/img/room.jpg',
  'photo-6.jpg': '/img/studio-photos.jpg',
  'https://example.com/paris-preview.jpg': '/img/apartment-small-03.jpg',
  'https://example.com/paris-1.jpg': '/img/apartment-01.jpg',
  'https://example.com/paris-2.jpg': '/img/apartment-02.jpg',
  'https://example.com/paris-3.jpg': '/img/apartment-03.jpg',
  'https://example.com/hamburg-preview.jpg': '/img/apartment-small-04.jpg',
  'https://example.com/hamburg-1.jpg': '/img/studio-01.jpg',
  'https://example.com/hamburg-2.jpg': '/img/room.jpg',
  'https://example.com/hamburg-3.jpg': '/img/studio-photos.jpg',
  'https://example.com/hamburg-4.jpg': '/img/apartment-03.jpg',
};

export const getOfferImageSource = (source: string): string =>
  Object.hasOwn(LEGACY_OFFER_IMAGES, source) ? LEGACY_OFFER_IMAGES[source] : source;
