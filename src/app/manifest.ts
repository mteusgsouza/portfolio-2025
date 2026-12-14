import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mateus Souza - Portfolio',
    short_name: 'Mateus Souza',
    description: 'Senior web developer: React, Next.js, TypeScript and AI.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1c1c22',
    theme_color: '#1c1c22',
    icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
  }
}
