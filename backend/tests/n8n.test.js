const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/database');
const config = require('../src/config/env');

describe('n8n Endpoints', () => {
  let testUser;
  let testPreferences;

  beforeAll(async () => {
    // Crear usuario de prueba
    // Nota: Usamos Clerk para autenticación, así que no necesitamos password ni emailVerified
    testUser = await prisma.user.create({
      data: {
        clerkId: 'test_clerk_id_' + Date.now(), // ID único para pruebas
        email: 'test@example.com',
        language: 'es',
      },
    });

    testPreferences = await prisma.preferences.create({
      data: {
        userId: testUser.id,
        frequency: 'daily',
        deliveryHour: 8,
        deliveryDays: [1, 3],
        maxNews: 10,
        template: 'minimalista',
      },
    });
  });

  afterAll(async () => {
    // Limpiar datos de prueba
    await prisma.deliveryLog.deleteMany({ where: { userId: testUser.id } });
    await prisma.preferences.delete({ where: { id: testPreferences.id } });
    await prisma.user.delete({ where: { id: testUser.id } });
    await prisma.$disconnect();
  });

  describe('GET /api/n8n/users-due', () => {
    it('debe requerir autenticación API Key', async () => {
      const response = await request(app).get('/api/n8n/users-due');
      expect(response.status).toBe(403);
    });

    it('debe retornar usuarios en formato correcto para n8n', async () => {
      const currentHour = new Date().getUTCHours();
      
      // Actualizar preferencias para que coincida con hora actual
      await prisma.preferences.update({
        where: { id: testPreferences.id },
        data: { deliveryHour: currentHour },
      });

      const response = await request(app)
        .get(`/api/n8n/users-due?hour=${currentHour}`)
        .set('Authorization', `Bearer ${config.n8nApiKey}`);

      expect(response.status).toBe(200);
      expect(Array.isArray(response.body)).toBe(true);
      
      if (response.body.length > 0) {
        const user = response.body[0];
        // Verificar formato esperado por n8n
        expect(user).toHaveProperty('userId');
        expect(user).toHaveProperty('email');
        expect(user).toHaveProperty('frequency');
        expect(user).toHaveProperty('delivery_hour'); // snake_case, no camelCase
        expect(user).toHaveProperty('max_news'); // snake_case
        expect(user).toHaveProperty('template');
        expect(user).toHaveProperty('topics');
        expect(user).toHaveProperty('sources');
        expect(Array.isArray(user.topics)).toBe(true);
        expect(Array.isArray(user.sources)).toBe(true);
      }
    });
  });

  describe('GET /api/n8n/users/:userId/sources', () => {
    it('debe requerir autenticación API Key', async () => {
      const response = await request(app).get(`/api/n8n/users/${testUser.id}/sources`);
      expect(response.status).toBe(403);
    });

    it('debe retornar fuentes del usuario', async () => {
      const response = await request(app)
        .get(`/api/n8n/users/${testUser.id}/sources`)
        .set('Authorization', `Bearer ${config.n8nApiKey}`);

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('sources');
      expect(Array.isArray(response.body.sources)).toBe(true);
    });
  });

  describe('POST /api/n8n/log-delivery', () => {
    it('debe requerir autenticación API Key', async () => {
      const response = await request(app).post('/api/n8n/log-delivery');
      expect(response.status).toBe(403);
    });

    it('debe registrar entrega exitosa', async () => {
      const response = await request(app)
        .post('/api/n8n/log-delivery')
        .set('Authorization', `Bearer ${config.n8nApiKey}`)
        .send({
          userId: testUser.id,
          status: 'success',
          itemsCount: 5,
        });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message', 'Delivery registrado');
    });

    it('debe validar campos requeridos', async () => {
      const response = await request(app)
        .post('/api/n8n/log-delivery')
        .set('Authorization', `Bearer ${config.n8nApiKey}`)
        .send({
          userId: testUser.id,
          // Falta status y itemsCount
        });

      expect(response.status).toBe(400);
    });
  });
});

