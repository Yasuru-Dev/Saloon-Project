import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'HAIR PORT Premium Luxury Salon',
    short_name: 'HAIR PORT',
    description: 'Experience world-class hair cutting, styling, and premium beauty services.',
    start_url: '/',
    display: 'standalone',
    background_color: '#07090E',
    theme_color: '#07090E',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
