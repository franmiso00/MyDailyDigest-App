export interface TopicCategory {
  id: string
  name: string
  children: {
    id: string
    name: string
  }[]
}

export const TOPICS: TopicCategory[] = [
  {
    id: 'technology',
    name: 'Tecnología',
    children: [
      { id: 'ai', name: 'Inteligencia Artificial' },
      { id: 'web-dev', name: 'Desarrollo Web' },
      { id: 'cybersecurity', name: 'Ciberseguridad' },
      { id: 'blockchain', name: 'Blockchain' },
      { id: 'mobile', name: 'Móvil' },
      { id: 'cloud', name: 'Cloud Computing' },
    ],
  },
  {
    id: 'business',
    name: 'Negocios',
    children: [
      { id: 'startups', name: 'Startups' },
      { id: 'marketing', name: 'Marketing' },
      { id: 'finance', name: 'Finanzas' },
      { id: 'entrepreneurship', name: 'Emprendimiento' },
      { id: 'innovation', name: 'Innovación' },
    ],
  },
  {
    id: 'science',
    name: 'Ciencia',
    children: [
      { id: 'space', name: 'Espacio' },
      { id: 'medicine', name: 'Medicina' },
      { id: 'environment', name: 'Medio Ambiente' },
      { id: 'physics', name: 'Física' },
    ],
  },
  {
    id: 'sports',
    name: 'Deportes',
    children: [
      { id: 'football', name: 'Fútbol' },
      { id: 'basketball', name: 'Baloncesto' },
      { id: 'tennis', name: 'Tenis' },
      { id: 'olympics', name: 'Juegos Olímpicos' },
    ],
  },
  {
    id: 'culture',
    name: 'Cultura',
    children: [
      { id: 'movies', name: 'Cine' },
      { id: 'music', name: 'Música' },
      { id: 'books', name: 'Libros' },
      { id: 'art', name: 'Arte' },
    ],
  },
]

