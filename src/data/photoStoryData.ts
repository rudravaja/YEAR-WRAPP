export interface GalleryPhoto {
  id: string;
  src: string;
  title: string;
  category: string;
  caption: string;
  dateLabel: string;
}

export interface PhotoStoryMeta {
  chapter: string;
  title: string;
  subtitle: string;
  description: string;
  quote: string;
  featuredPhotoId: string;
  featuredCoverSrc?: string;
  featuredCoverTitle?: string;
  photos: GalleryPhoto[];
}

export const PHOTO_STORY_DATA: PhotoStoryMeta = {
  chapter: 'MARVEL UNIVERSE',
  title: 'CHRONICLES OF EARTH-616 & BEYOND',
  subtitle: 'EXPLORE MARVEL ARCHIVE',
  description:
    'From Stark Tower and Queens to Wakanda and Asgard — step inside the multiverse of Earth’s Mightiest Heroes.',
  quote: 'Heroes are not born from perfection — they rise when the universe calls.',
  featuredPhotoId: 'frame-01',
  featuredCoverSrc: '/gallery/marvel-featured.jpg',
  featuredCoverTitle: 'Marvel Multiverse Edition',
  photos: [
    {
      id: 'frame-01',
      src: '/gallery/custom-spiderman.jpg',
      title: 'Spider-Man (Peter Parker)',
      category: 'QUEENS · AVENGER',
      caption: 'Web-swinging above sunlit Manhattan skyscrapers in classic red-and-blue suit.',
      dateLabel: 'EARTH-616',
    },
    {
      id: 'frame-02',
      src: '/gallery/marvel/photo-1635863138275-d9b33299680b.avif',
      title: 'Iron Man (Tony Stark)',
      category: 'STARK TECH',
      caption: 'Genius inventor in crimson-gold nanotech armor powered by the Arc Reactor.',
      dateLabel: 'MALIBU',
    },
    {
      id: 'frame-03',
      src: '/gallery/marvel/photo-1636572481914-a07d36917486.avif',
      title: 'Baby Groot',
      category: 'GUARDIANS',
      caption: 'Flora colossus sprout with regenerative powers — "I am Groot!"',
      dateLabel: 'PLANET X',
    },
    {
      id: 'frame-04',
      src: '/gallery/marvel/photo-1596727147705-61a532a659bd.avif',
      title: 'Guardians of the Galaxy',
      category: 'COSMIC TEAM',
      caption: 'Outlaws turned protectors defending the galaxy across Knowhere & Xandar.',
      dateLabel: 'ANDROMEDA',
    },
    {
      id: 'frame-05',
      src: '/gallery/marvel/photo-1601645191163-3fc0d5d64e35.avif',
      title: 'Marvel Comics Origins',
      category: 'CLASSIC ISSUE',
      caption: 'Vintage ink, bold halftone panels & timeless superhero storytelling.',
      dateLabel: '1963–2026',
    },
    {
      id: 'frame-06',
      src: '/gallery/custom-doom.jpg',
      title: 'Doctor Doom (Victor Von Doom)',
      category: 'LATVERIA · MARVEL',
      caption: 'Armored sorcerer wielding emerald arcane energy in the storm.',
      dateLabel: 'DOOMSDAY',
    },
    {
      id: 'frame-07',
      src: '/gallery/custom-thor.jpg',
      title: 'Thor: Stormbreaker',
      category: 'ASGARD · MARVEL',
      caption: 'God of Thunder channeling lightning through Stormbreaker under a shattered moon.',
      dateLabel: 'NEW ASGARD',
    },
    {
      id: 'frame-08',
      src: '/gallery/custom-thor2.jpg',
      title: 'Thor: Bifrost Horizon',
      category: 'ASGARD · MARVEL',
      caption: 'Golden cosmic energy & lightning streaking across the Odinson.',
      dateLabel: 'VALHALLA',
    },
    {
      id: 'frame-09',
      src: '/gallery/custom-loki.jpg',
      title: 'Loki & Mystique',
      category: 'MULTIVERSE · MARVEL',
      caption: 'God of Mischief & shape-shifting mutant standing in the multiverse storm.',
      dateLabel: 'TVA',
    },
    {
      id: 'frame-10',
      src: '/gallery/custom-blackclover.jpg',
      title: 'Black Clover: Asta',
      category: 'ANIME · EDITION',
      caption: 'Devil Union anti-magic swordsman wreathed in crimson-black aura.',
      dateLabel: 'CLOVER',
    },
  ],
};
