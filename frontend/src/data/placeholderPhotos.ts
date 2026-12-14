// Fotos do casal. Novas em /public/fotos/ (1200px, sem EXIF/GPS).

export interface PhotoPlaceholder {
  src: string
  alt: string
  caption?: string
}

export const heroMosaic: PhotoPlaceholder[] = [
  { src: '/fotos/nos11.jpg', alt: 'Nós no mirante, de dia' },
  { src: '/fotos/nos9.jpg', alt: 'Selfie nossa' },
  { src: '/fotos/nos7.jpg', alt: 'Nós no mirante, à noite' },
  { src: '/fotos/nos6.jpg', alt: 'Abraço no espelho' },
  { src: '/fotos/nos1.jpg', alt: 'Sorrisos' },
  { src: '/fotos/nos4.jpg', alt: 'Nós no espelho' },
  { src: '/fotos/nos8.jpg', alt: 'Nós no espelho do banheiro' },
  { src: '/fotos/nos10.jpg', alt: 'Selfie de noite' },
  { src: '/fotos/nos3.jpg', alt: 'Nós na porta' },
]

export const galleryScattered: PhotoPlaceholder[] = [
  { src: '/fotos/nos11.jpg', alt: 'Nós 1', caption: 'fim de tarde' },
  { src: '/fotos/nos1.jpg', alt: 'Nós 2', caption: 'sorriso' },
  { src: '/fotos/nos6.jpg', alt: 'Nós 3', caption: 'abraço' },
  { src: '/fotos/nos7.jpg', alt: 'Nós 4', caption: 'à noite' },
  { src: '/fotos/nos12.jpg', alt: 'Nós 5', caption: 'em casa' },
  { src: '/fotos/nos2.jpg', alt: 'Nós 6', caption: 'de pertinho' },
  { src: '/fotos/nos4.jpg', alt: 'Nós 7', caption: 'nosso' },
  { src: '/fotos/nos9.jpg', alt: 'Nós 8', caption: 'sempre' },
  { src: '/fotos/nos8.jpg', alt: 'Nós 9', caption: 'no espelho' },
  { src: '/fotos/nos10.jpg', alt: 'Nós 10', caption: 'a dois' },
  { src: '/fotos/nos5.jpg', alt: 'Nós 11', caption: 'juntos' },
  { src: '/fotos/nos3.jpg', alt: 'Nós 12', caption: 'tudo' },
  { src: '/img10.jpg', alt: 'Nós 13', caption: 'maio' },
  { src: '/img2.jpg', alt: 'Nós 14' },
  { src: '/img4.jpg', alt: 'Nós 15' },
  { src: '/img6.jpg', alt: 'Nós 16' },
]

export const featurePreviewPhotos: Record<string, string> = {
  cartas:       '/fotos/nos9.jpg',
  album:        '/fotos/nos11.jpg',
  roles:        '/fotos/nos7.jpg',
  filmes:       '/fotos/nos12.jpg',
  desejos:      '/fotos/nos6.jpg',
  metas:        '/fotos/nos4.jpg',
}

// Início do namoro (usado no contador do onboarding e no painel)
export const COMECO = new Date('2025-11-07T00:00:00')
export const diasJuntos = () => Math.floor((Date.now() - COMECO.getTime()) / 86_400_000)
