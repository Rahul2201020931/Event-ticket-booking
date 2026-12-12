import type { Category } from '../api/types';

/**
 * Central map of user-replaceable photos and videos under `frontend/public/assets/`.
 * If a file is absent, EditorialImage / EditorialVideo renders a styled editorial fallback.
 */
export const EDITORIAL_ASSETS = {
  heroVideo: '/assets/hero-video.mp4',
  heroPoster: '/assets/hero-poster.jpg',
  processBg: '/assets/process-bg.jpg',
  reviewsVideo: '/assets/reviews-video.mp4',
  reviewsPoster: '/assets/reviews-bg.jpg',
  splitOrganizers: '/assets/split-organizers.jpg',
  splitReserve: '/assets/split-reserve.jpg',
  moods: {
    concert: '/assets/mood-concert.jpg',
    theatre: '/assets/mood-theatre.jpg',
    conference: '/assets/mood-conference.jpg',
  },
  experiences: {
    concert: { image: '/assets/exp-concert.jpg', video: '/assets/exp-concert.mp4' },
    conference: { image: '/assets/exp-conference.jpg', video: '/assets/exp-conference.mp4' },
    sports: { image: '/assets/exp-sports.jpg', video: '/assets/exp-sports.mp4' },
    theatre: { image: '/assets/exp-theatre.jpg', video: '/assets/exp-theatre.mp4' },
  },
  categories: {
    concert: '/assets/event-concert.jpg',
    conference: '/assets/event-conference.jpg',
    sports: '/assets/event-sports.jpg',
    theatre: '/assets/event-theatre.jpg',
  } satisfies Record<Category, string>,
} as const;

export const CATEGORY_FALLBACK_GRADIENTS: Record<Category, string> = {
  concert: 'from-[#4a2f1e] via-[#7c4d3a] to-[#b6a38c]',
  theatre: 'from-[#2c2c2c] via-[#54463d] to-[#9b8570]',
  conference: 'from-[#324340] via-[#5c726d] to-[#afc0bc]',
  sports: 'from-[#2e3a34] via-[#4d6258] to-[#8ea399]',
};
