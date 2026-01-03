const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/config/database');
const bcrypt = require('bcrypt');

describe('Auth Endpoints', () => {
  const testEmail = 'testauth@example.com';
  const testPassword = 'TestPass123';

  afterAll(async () => {
    // Limpiar usuario de prueba si existe
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await prisma.$disconnect();
  });

  describe('POST /api/auth/register', () => {
    it('debe registrar un nuevo usuario', async () => {
      const response = await request(app).post('/api/auth/register').send({
        email: testEmail,
        password: testPassword,
      });

      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('userId');
    });

    it('debe rechazar email duplicado', async () => {
      const response = await request(app).post('/api/auth/register').send({
        email: testEmail,
        password: testPassword,
      });

      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
    });

    it('debe validar formato de email', async () => {
      const response = await request(app).post('/api/auth/register').send({
        email: 'invalid-email',
        password: testPassword,
      });

      expect(response.status).toBe(400);
    });

    it('debe validar requisitos de contraseña', async () => {
      const response = await request(app).post('/api/auth/register').send({
        email: 'test2@example.com',
        password: 'short', // Muy corta
      });

      expect(response.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('debe rechazar login con email no verificado', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: testEmail,
        password: testPassword,
      });

      // El usuario creado no está verificado
      expect(response.status).toBe(403);
    });

    it('debe rechazar credenciales inválidas', async () => {
      const response = await request(app).post('/api/auth/login').send({
        email: testEmail,
        password: 'WrongPassword123',
      });

      expect(response.status).toBe(401);
    });
  });
});

