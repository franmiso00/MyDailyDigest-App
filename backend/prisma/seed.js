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

  // Crear fuentes predefinidas (32 fuentes validadas)
  console.log('📰 Creating predefined sources...');
  const sources = [
    // Tecnología (8 fuentes)
    {
      name: 'Xataka',
      url: 'https://feeds.weblogssl.com/xataka2',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'Genbeta',
      url: 'https://feeds.weblogssl.com/genbeta',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'El Confidencial - Teknautas',
      url: 'https://rss.elconfidencial.com/tecnologia/',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'La Vanguardia - Tecnología',
      url: 'https://lavanguardia.com/rss/tecnologia.xml',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'TechCrunch',
      url: 'https://techcrunch.com/feed/',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'Wired',
      url: 'https://www.wired.com/feed/rss',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'Ars Technica',
      url: 'https://feeds.arstechnica.com/arstechnica/index',
      category: 'technology',
      isPredefined: true,
    },
    {
      name: 'The Verge',
      url: 'https://www.theverge.com/rss/index.xml',
      category: 'technology',
      isPredefined: true,
    },
    // Negocios y Economía (5 fuentes)
    {
      name: 'Expansión',
      url: 'https://e00-expansion.uecdn.es/rss/portada.xml',
      category: 'business',
      isPredefined: true,
    },
    {
      name: 'El Confidencial - Mercados',
      url: 'https://rss.elconfidencial.com/mercados/',
      category: 'business',
      isPredefined: true,
    },
    {
      name: 'El País - Economía',
      url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/economia',
      category: 'business',
      isPredefined: true,
    },
    {
      name: 'Financial Times',
      url: 'https://www.ft.com/rss/home',
      category: 'business',
      isPredefined: true,
    },
    {
      name: 'The Economist',
      url: 'https://www.economist.com/feeds/print-sections/77/business.xml',
      category: 'business',
      isPredefined: true,
    },
    // Noticias y Política (8 fuentes)
    {
      name: 'El País',
      url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/portada',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'El Confidencial - España',
      url: 'https://rss.elconfidencial.com/espana/',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'La Vanguardia',
      url: 'https://lavanguardia.com/rss/home.xml',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'El Periódico',
      url: 'https://www.elperiodico.com/es/rss/rss_portada.xml',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'BBC News',
      url: 'https://feeds.bbci.co.uk/news/rss.xml',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'The Guardian',
      url: 'https://www.theguardian.com/world/rss',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'NPR',
      url: 'https://feeds.npr.org/1001/rss.xml',
      category: 'news',
      isPredefined: true,
    },
    {
      name: 'New York Times',
      url: 'https://rss.nytimes.com/services/xml/rss/nyt/HomePage.xml',
      category: 'news',
      isPredefined: true,
    },
    // Deportes (4 fuentes)
    {
      name: 'Marca',
      url: 'https://e00-marca.uecdn.es/rss/portada.xml',
      category: 'sports',
      isPredefined: true,
    },
    {
      name: 'AS',
      url: 'https://feeds.as.com/mrss-s/pages/as/site/as.com/portada',
      category: 'sports',
      isPredefined: true,
    },
    {
      name: 'ESPN',
      url: 'https://www.espn.com/espn/rss/news',
      category: 'sports',
      isPredefined: true,
    },
    {
      name: 'BBC Sport',
      url: 'https://feeds.bbci.co.uk/sport/rss.xml',
      category: 'sports',
      isPredefined: true,
    },
    // Ciencia y Salud (5 fuentes)
    {
      name: 'La Vanguardia - Ciencia',
      url: 'https://lavanguardia.com/rss/ciencia.xml',
      category: 'science',
      isPredefined: true,
    },
    {
      name: 'Agencia EFE',
      url: 'https://www.efe.com/efe/espana/1/rss',
      category: 'science',
      isPredefined: true,
    },
    {
      name: 'Nature',
      url: 'https://www.nature.com/nature.rss',
      category: 'science',
      isPredefined: true,
    },
    {
      name: 'Scientific American',
      url: 'http://rss.sciam.com/ScientificAmerican-Global',
      category: 'science',
      isPredefined: true,
    },
    {
      name: 'MIT Technology Review',
      url: 'https://www.technologyreview.com/feed',
      category: 'science',
      isPredefined: true,
    },
    // Cultura y Entretenimiento (2 fuentes)
    {
      name: 'El País - Cultura',
      url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/cultura',
      category: 'culture',
      isPredefined: true,
    },
    {
      name: 'elDiario.es',
      url: 'https://www.eldiario.es/rss/',
      category: 'culture',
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

  // Crear tópicos jerárquicos (3 niveles según taxonomía validada)
  console.log('🏷️  Creating topics...');
  
  const topics = [
    // ========== TECNOLOGÍA / Technology ==========
    // Nivel 1: Sub-verticales
    { name: 'Software y Productos Digitales', slug: 'software-digital', category: 'technology', parent: null },
    { name: 'Inteligencia Artificial', slug: 'ai', category: 'technology', parent: null },
    { name: 'Hardware y Dispositivos', slug: 'hardware', category: 'technology', parent: null },
    { name: 'Internet y Tendencias Digitales', slug: 'internet-digital', category: 'technology', parent: null },
    
    // Nivel 2: Software y Productos Digitales
    { name: 'Aplicaciones Móviles', slug: 'apps-moviles', category: 'technology', parent: 'software-digital' },
    { name: 'Sistemas Operativos', slug: 'sistemas-operativos', category: 'technology', parent: 'software-digital' },
    { name: 'Herramientas de Productividad', slug: 'productividad', category: 'technology', parent: 'software-digital' },
    
    // Nivel 2: Inteligencia Artificial
    { name: 'IA Generativa', slug: 'ia-generativa', category: 'technology', parent: 'ai' },
    { name: 'Machine Learning', slug: 'machine-learning', category: 'technology', parent: 'ai' },
    { name: 'Aplicaciones de IA', slug: 'aplicaciones-ia', category: 'technology', parent: 'ai' },
    
    // Nivel 2: Hardware y Dispositivos
    { name: 'Smartphones y Tablets', slug: 'smartphones-tablets', category: 'technology', parent: 'hardware' },
    { name: 'Ordenadores y Portátiles', slug: 'ordenadores', category: 'technology', parent: 'hardware' },
    { name: 'Wearables e IoT', slug: 'wearables-iot', category: 'technology', parent: 'hardware' },
    
    // Nivel 2: Internet y Tendencias Digitales
    { name: 'Redes Sociales', slug: 'redes-sociales', category: 'technology', parent: 'internet-digital' },
    { name: 'Ciberseguridad', slug: 'ciberseguridad', category: 'technology', parent: 'internet-digital' },
    { name: 'Startups e Innovación', slug: 'startups-innovacion', category: 'technology', parent: 'internet-digital' },
    
    // ========== NEGOCIOS Y ECONOMÍA / Business & Economy ==========
    // Nivel 1: Sub-verticales
    { name: 'Mercados y Finanzas', slug: 'mercados-finanzas', category: 'business', parent: null },
    { name: 'Empresas e Industrias', slug: 'empresas-industrias', category: 'business', parent: null },
    { name: 'Economía y Política Económica', slug: 'economia-politica', category: 'business', parent: null },
    { name: 'Emprendimiento', slug: 'emprendimiento', category: 'business', parent: null },
    
    // Nivel 2: Mercados y Finanzas
    { name: 'Bolsa y Mercados', slug: 'bolsa-mercados', category: 'business', parent: 'mercados-finanzas' },
    { name: 'Criptomonedas', slug: 'criptomonedas', category: 'business', parent: 'mercados-finanzas' },
    { name: 'Finanzas Personales', slug: 'finanzas-personales', category: 'business', parent: 'mercados-finanzas' },
    
    // Nivel 2: Empresas e Industrias
    { name: 'Noticias Corporativas', slug: 'noticias-corporativas', category: 'business', parent: 'empresas-industrias' },
    { name: 'Fusiones y Adquisiciones', slug: 'fusiones-adquisiciones', category: 'business', parent: 'empresas-industrias' },
    { name: 'Retail y Consumo', slug: 'retail-consumo', category: 'business', parent: 'empresas-industrias' },
    
    // Nivel 2: Economía y Política Económica
    { name: 'Macroeconomía', slug: 'macroeconomia', category: 'business', parent: 'economia-politica' },
    { name: 'Empleo y Mercado Laboral', slug: 'empleo-laboral', category: 'business', parent: 'economia-politica' },
    { name: 'Comercio y Economía Global', slug: 'comercio-global', category: 'business', parent: 'economia-politica' },
    
    // Nivel 2: Emprendimiento
    { name: 'Startups', slug: 'startups', category: 'business', parent: 'emprendimiento' },
    { name: 'Pequeñas Empresas', slug: 'pequenas-empresas', category: 'business', parent: 'emprendimiento' },
    { name: 'Liderazgo y Gestión', slug: 'liderazgo-gestion', category: 'business', parent: 'emprendimiento' },
    
    // ========== POLÍTICA Y ACTUALIDAD / Politics & Current Affairs ==========
    // Nivel 1: Sub-verticales
    { name: 'Política Nacional', slug: 'politica-nacional', category: 'politics', parent: null },
    { name: 'Relaciones Internacionales', slug: 'relaciones-internacionales', category: 'politics', parent: null },
    { name: 'Sociedad y Justicia', slug: 'sociedad-justicia', category: 'politics', parent: null },
    { name: 'Regional/Local', slug: 'regional-local', category: 'politics', parent: null },
    
    // Nivel 2: Política Nacional
    { name: 'Gobierno y Políticas Públicas', slug: 'gobierno-politicas', category: 'politics', parent: 'politica-nacional' },
    { name: 'Elecciones y Campañas', slug: 'elecciones-campanas', category: 'politics', parent: 'politica-nacional' },
    { name: 'Legislación', slug: 'legislacion', category: 'politics', parent: 'politica-nacional' },
    
    // Nivel 2: Relaciones Internacionales
    { name: 'Diplomacia', slug: 'diplomacia', category: 'politics', parent: 'relaciones-internacionales' },
    { name: 'Conflictos y Seguridad', slug: 'conflictos-seguridad', category: 'politics', parent: 'relaciones-internacionales' },
    { name: 'Gobernanza Global', slug: 'gobernanza-global', category: 'politics', parent: 'relaciones-internacionales' },
    
    // Nivel 2: Sociedad y Justicia
    { name: 'Legal y Tribunales', slug: 'legal-tribunales', category: 'politics', parent: 'sociedad-justicia' },
    { name: 'Derechos Humanos', slug: 'derechos-humanos', category: 'politics', parent: 'sociedad-justicia' },
    { name: 'Temas Sociales', slug: 'temas-sociales', category: 'politics', parent: 'sociedad-justicia' },
    
    // Nivel 2: Regional/Local
    { name: 'Gobierno Local', slug: 'gobierno-local', category: 'politics', parent: 'regional-local' },
    { name: 'Asuntos Comunitarios', slug: 'asuntos-comunitarios', category: 'politics', parent: 'regional-local' },
    { name: 'Desarrollo Regional', slug: 'desarrollo-regional', category: 'politics', parent: 'regional-local' },
    
    // ========== CIENCIA Y SALUD / Science & Health ==========
    // Nivel 1: Sub-verticales
    { name: 'Salud y Medicina', slug: 'salud-medicina', category: 'science', parent: null },
    { name: 'Medio Ambiente y Clima', slug: 'medio-ambiente-clima', category: 'science', parent: null },
    { name: 'Espacio y Física', slug: 'espacio-fisica', category: 'science', parent: null },
    { name: 'Ciencias de la Vida', slug: 'ciencias-vida', category: 'science', parent: null },
    
    // Nivel 2: Salud y Medicina
    { name: 'Investigación Médica', slug: 'investigacion-medica', category: 'science', parent: 'salud-medicina' },
    { name: 'Salud Pública', slug: 'salud-publica', category: 'science', parent: 'salud-medicina' },
    { name: 'Salud Mental y Bienestar', slug: 'salud-mental', category: 'science', parent: 'salud-medicina' },
    
    // Nivel 2: Medio Ambiente y Clima
    { name: 'Cambio Climático', slug: 'cambio-climatico', category: 'science', parent: 'medio-ambiente-clima' },
    { name: 'Conservación', slug: 'conservacion', category: 'science', parent: 'medio-ambiente-clima' },
    { name: 'Sostenibilidad', slug: 'sostenibilidad', category: 'science', parent: 'medio-ambiente-clima' },
    
    // Nivel 2: Espacio y Física
    { name: 'Exploración Espacial', slug: 'exploracion-espacial', category: 'science', parent: 'espacio-fisica' },
    { name: 'Astronomía', slug: 'astronomia', category: 'science', parent: 'espacio-fisica' },
    { name: 'Investigación en Física', slug: 'investigacion-fisica', category: 'science', parent: 'espacio-fisica' },
    
    // Nivel 2: Ciencias de la Vida
    { name: 'Biología y Genética', slug: 'biologia-genetica', category: 'science', parent: 'ciencias-vida' },
    { name: 'Naturaleza y Vida Salvaje', slug: 'naturaleza-vida-salvaje', category: 'science', parent: 'ciencias-vida' },
    { name: 'Arqueología y Paleontología', slug: 'arqueologia-paleontologia', category: 'science', parent: 'ciencias-vida' },
    
    // ========== DEPORTES / Sports ==========
    // Nivel 1: Sub-verticales
    { name: 'Fútbol', slug: 'futbol', category: 'sports', parent: null },
    { name: 'Deportes Americanos', slug: 'deportes-americanos', category: 'sports', parent: null },
    { name: 'Deportes Individuales', slug: 'deportes-individuales', category: 'sports', parent: null },
    { name: 'Otros Deportes y Eventos', slug: 'otros-deportes', category: 'sports', parent: null },
    
    // Nivel 2: Fútbol
    { name: 'Ligas y Competiciones', slug: 'ligas-competiciones', category: 'sports', parent: 'futbol' },
    { name: 'Selecciones Nacionales', slug: 'selecciones-nacionales', category: 'sports', parent: 'futbol' },
    { name: 'Fichajes y Noticias', slug: 'fichajes-noticias', category: 'sports', parent: 'futbol' },
    
    // Nivel 2: Deportes Americanos
    { name: 'NFL (Fútbol Americano)', slug: 'nfl', category: 'sports', parent: 'deportes-americanos' },
    { name: 'NBA (Baloncesto)', slug: 'nba', category: 'sports', parent: 'deportes-americanos' },
    { name: 'MLB (Béisbol)', slug: 'mlb', category: 'sports', parent: 'deportes-americanos' },
    
    // Nivel 2: Deportes Individuales
    { name: 'Tenis', slug: 'tenis', category: 'sports', parent: 'deportes-individuales' },
    { name: 'Golf', slug: 'golf', category: 'sports', parent: 'deportes-individuales' },
    { name: 'Deportes de Combate (Boxeo/MMA)', slug: 'deportes-combate', category: 'sports', parent: 'deportes-individuales' },
    
    // Nivel 2: Otros Deportes y Eventos
    { name: 'Olimpiadas y Campeonatos', slug: 'olimpiadas-campeonatos', category: 'sports', parent: 'otros-deportes' },
    { name: 'Motor', slug: 'motor', category: 'sports', parent: 'otros-deportes' },
    { name: 'Deportes Extremos y Aventura', slug: 'deportes-extremos', category: 'sports', parent: 'otros-deportes' },
    
    // ========== CULTURA Y ENTRETENIMIENTO / Culture & Entertainment ==========
    // Nivel 1: Sub-verticales
    { name: 'Cine y Televisión', slug: 'cine-television', category: 'culture', parent: null },
    { name: 'Música', slug: 'musica', category: 'culture', parent: null },
    { name: 'Artes y Literatura', slug: 'artes-literatura', category: 'culture', parent: null },
    { name: 'Gaming y Cultura Digital', slug: 'gaming-cultura-digital', category: 'culture', parent: null },
    
    // Nivel 2: Cine y Televisión
    { name: 'Películas', slug: 'peliculas', category: 'culture', parent: 'cine-television' },
    { name: 'Series y Streaming', slug: 'series-streaming', category: 'culture', parent: 'cine-television' },
    { name: 'Celebridades', slug: 'celebridades', category: 'culture', parent: 'cine-television' },
    
    // Nivel 2: Música
    { name: 'Novedades y Críticas', slug: 'novedades-criticas', category: 'culture', parent: 'musica' },
    { name: 'Artistas y Bandas', slug: 'artistas-bandas', category: 'culture', parent: 'musica' },
    { name: 'Conciertos y Festivales', slug: 'conciertos-festivales', category: 'culture', parent: 'musica' },
    
    // Nivel 2: Artes y Literatura
    { name: 'Artes Visuales', slug: 'artes-visuales', category: 'culture', parent: 'artes-literatura' },
    { name: 'Libros y Publicaciones', slug: 'libros-publicaciones', category: 'culture', parent: 'artes-literatura' },
    { name: 'Teatro y Espectáculos', slug: 'teatro-espectaculos', category: 'culture', parent: 'artes-literatura' },
    
    // Nivel 2: Gaming y Cultura Digital
    { name: 'Videojuegos', slug: 'videojuegos', category: 'culture', parent: 'gaming-cultura-digital' },
    { name: 'Esports', slug: 'esports', category: 'culture', parent: 'gaming-cultura-digital' },
    { name: 'Cultura de Internet', slug: 'cultura-internet', category: 'culture', parent: 'gaming-cultura-digital' },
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

