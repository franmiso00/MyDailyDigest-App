const { Webhook } = require('svix');
const prisma = require('../config/database');
const config = require('../config/env');
const logger = require('../utils/logger');

// Inicializar webhook de Clerk usando svix
// IMPORTANTE: Necesitas configurar CLERK_WEBHOOK_SECRET en tu .env
// Este es diferente del CLERK_SECRET_KEY
// Lo obtienes desde Clerk Dashboard > Webhooks > [Tu webhook] > Signing Secret
// Si no está configurado, usamos el secret key como fallback (no recomendado para producción)
const webhookSecret = config.clerkWebhookSecret || config.clerkSecretKey || '';

/**
 * Handler para webhooks de Clerk
 * Maneja eventos: user.created, user.updated, user.deleted
 */
exports.handleWebhook = async (req, res) => {
  try {
    // Obtener los headers de Svix
    const svixId = req.headers['svix-id'];
    const svixTimestamp = req.headers['svix-timestamp'];
    const svixSignature = req.headers['svix-signature'];

    if (!svixId || !svixTimestamp || !svixSignature) {
      logger.warn('Missing Svix headers in webhook request');
      return res.status(400).json({ error: 'Missing required headers' });
    }

    // Crear instancia de Webhook con el secret
    const wh = new Webhook(webhookSecret);

    // Verificar la firma del webhook
    // req.body ya viene como Buffer gracias a express.raw() en app.js
    const payload = wh.verify(req.body, {
      'svix-id': svixId,
      'svix-timestamp': svixTimestamp,
      'svix-signature': svixSignature,
    });

    const event = payload;

    logger.info('Clerk webhook received', { type: event.type, userId: event.data?.id });

    switch (event.type) {
      case 'user.created':
        await handleUserCreated(event.data);
        break;

      case 'user.updated':
        await handleUserUpdated(event.data);
        break;

      case 'user.deleted':
        await handleUserDeleted(event.data);
        break;

      default:
        logger.warn('Unhandled webhook event type', { type: event.type });
    }

    res.status(200).json({ received: true });
  } catch (error) {
    logger.error('Error processing Clerk webhook', { error: error.message });
    res.status(400).json({ error: 'Invalid webhook signature' });
  }
};

/**
 * Maneja el evento user.created
 * Crea un nuevo usuario en la base de datos
 */
async function handleUserCreated(data) {
  try {
    const clerkId = data.id;
    const email = data.email_addresses?.[0]?.email_address;

    if (!email) {
      logger.warn('User created without email', { clerkId });
      return;
    }

    // Verificar si el usuario ya existe (por si acaso)
    const existingUser = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (existingUser) {
      logger.info('User already exists in database', { clerkId, email });
      return;
    }

    // Crear nuevo usuario
    const user = await prisma.user.create({
      data: {
        clerkId,
        email,
        language: 'es', // Default
      },
    });

    logger.info('User created in database', { userId: user.id, clerkId, email });
  } catch (error) {
    logger.error('Error creating user from webhook', { error: error.message, clerkId: data.id });
    throw error;
  }
}

/**
 * Maneja el evento user.updated
 * Actualiza el email del usuario si cambió
 */
async function handleUserUpdated(data) {
  try {
    const clerkId = data.id;
    const email = data.email_addresses?.[0]?.email_address;

    if (!email) {
      logger.warn('User updated without email', { clerkId });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      logger.warn('User not found for update', { clerkId });
      // Si no existe, crearlo (por si se perdió el evento de creación)
      await handleUserCreated(data);
      return;
    }

    // Actualizar email si cambió
    if (user.email !== email) {
      await prisma.user.update({
        where: { clerkId },
        data: { email },
      });
      logger.info('User email updated', { userId: user.id, clerkId, oldEmail: user.email, newEmail: email });
    }
  } catch (error) {
    logger.error('Error updating user from webhook', { error: error.message, clerkId: data.id });
    throw error;
  }
}

/**
 * Maneja el evento user.deleted
 * Elimina el usuario de la base de datos (cascade eliminará relaciones)
 */
async function handleUserDeleted(data) {
  try {
    const clerkId = data.id;

    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      logger.warn('User not found for deletion', { clerkId });
      return;
    }

    // Eliminar usuario (las relaciones se eliminarán por cascade)
    await prisma.user.delete({
      where: { clerkId },
    });

    logger.info('User deleted from database', { userId: user.id, clerkId });
  } catch (error) {
    logger.error('Error deleting user from webhook', { error: error.message, clerkId: data.id });
    throw error;
  }
}

