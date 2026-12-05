import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'LouiMoves',
    short_name: 'LouiMoves',
    description: 'Je trainingslogboek voor de sportschool',
    start_url: '/',
    display: 'standalone',
    background_color: '#0F1318',
    theme_color: '#0F1318',
    lang: 'nl',
    icons: [
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
  }
}
