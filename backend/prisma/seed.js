const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting seed...');

  // Limpiar datos existentes (opcional, comentar en producción)
  // await prisma.userTopic.deleteMany();
  // await prisma.userSource.deleteMany();
  // await prisma.deliveryLog.deleteMany();
  // await prisma.preferences.deleteMany();
  // await prisma.user.deleteMany();
  // await prisma.topic.deleteMany();
  // await prisma.source.deleteMany();

  // Crear fuentes predefinidas
  console.log('📰 Creating predefined sources...');
  const sources = [
    {
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/',
      category: 'technology',
      logo: 'https://techcrunch.com/wp-content/uploads/2015/02/cropped-cropped-favicon-32x32.png',
      isPredefined: true,
    },
    {
      name: 'El País',
      url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada',
      category: 'news',
      logo: 'https://elpais.com/favicon.ico',
      isPredefined: true,
    },
    {
      name: 'BBC News',
      url: 'http://feeds.bbci.co.uk/news/rss.xml',
      category: 'news',
      logo: 'https://www.bbc.com/favicon.ico',
      isPredefined: true,
    },
    {
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml',
      category: 'technology',
      logo: 'https://www.theverge.com/favicon.ico',
      isPredefined: true,
    },
    {
      name: 'Wired',
      url: 'https://www.wired.com/feed/rss',
      category: 'technology',
      logo: 'https://www.wired.com/favicon.ico',
      isPredefined: true,
    },
    {
      name: 'Hacker News',
      url: 'https://hnrss.org/frontpage',
      category: 'technology',
      logo: 'https://news.ycombinator.com/favicon.ico',
      isPredefined: true,
    },
  ];

  for (const source of sources) {
    await prisma.source.upsert({
      where: { url: source.url },
      update: source,
      create: source,
    });
  }

  console.log(`✅ Created ${sources.length} sources`);

  // Crear tópicos jerárquicos
  console.log('🏷️  Creating topics...');
  
  const topics = [
    // Tecnología - Categorías principales
    { name: 'Inteligencia Artificial', slug: 'ai', category: 'technology', parent: null },
    { name: 'Desarrollo Web', slug: 'web-dev', category: 'technology', parent: null },
    { name: 'Ciberseguridad', slug: 'cybersecurity', category: 'technology', parent: null },
    { name: 'Blockchain', slug: 'blockchain', category: 'technology', parent: null },
    { name: 'Cloud Computing', slug: 'cloud', category: 'technology', parent: null },
    
    // Subcategorías de IA
    { name: 'Machine Learning', slug: 'machine-learning', category: 'technology', parent: 'ai' },
    { name: 'Deep Learning', slug: 'deep-learning', category: 'technology', parent: 'ai' },
    { name: 'NLP', slug: 'nlp', category: 'technology', parent: 'ai' },
    
    // Subcategorías de Desarrollo Web
    { name: 'React', slug: 'react', category: 'technology', parent: 'web-dev' },
    { name: 'Node.js', slug: 'nodejs', category: 'technology', parent: 'web-dev' },
    { name: 'TypeScript', slug: 'typescript', category: 'technology', parent: 'web-dev' },
    
    // Negocios
    { name: 'Startups', slug: 'startups', category: 'business', parent: null },
    { name: 'Marketing', slug: 'marketing', category: 'business', parent: null },
    { name: 'Finanzas', slug: 'finance', category: 'business', parent: null },
    { name: 'Emprendimiento', slug: 'entrepreneurship', category: 'business', parent: null },
    
    // Noticias
    { name: 'Política', slug: 'politics', category: 'news', parent: null },
    { name: 'Internacional', slug: 'international', category: 'news', parent: null },
    { name: 'Economía', slug: 'economy', category: 'news', parent: null },
    
    // Deportes
    { name: 'Fútbol', slug: 'football', category: 'sports', parent: null },
    { name: 'Basketball', slug: 'basketball', category: 'sports', parent: null },
    { name: 'Tenis', slug: 'tennis', category: 'sports', parent: null },
  ];

  for (const topic of topics) {
    await prisma.topic.upsert({
      where: { slug: topic.slug },
      update: topic,
      create: topic,
    });
  }

  console.log(`✅ Created ${topics.length} topics`);

  console.log('✨ Seed completed!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

