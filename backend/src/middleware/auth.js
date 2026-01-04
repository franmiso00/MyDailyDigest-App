const { ClerkExpressWithAuth } = require('@clerk/clerk-sdk-node');
const fetch = require('node-fetch');
const config = require('../config/env');
const logger = require('../utils/logger');
const prisma = require('../config/database');

const clerkAuth = ClerkExpressWithAuth({
  secretKey: config.clerkSecretKey,
});

// Función helper para obtener información del usuario desde Clerk
// Usa la API de Clerk directamente con fetch
const getClerkUserInfo = async (clerkId) => {
  try {
    const response = await fetch(`https://api.clerk.com/v1/users/${clerkId}`, {
      headers: {
        Authorization: `Bearer ${config.clerkSecretKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Clerk API error: ${response.status}`);
    }

    const userData = await response.json();
    return userData;
  } catch (error) {
    logger.error('Error fetching user from Clerk API', { error: error.message, clerkId });
    throw error;
  }
};

// Middleware adicional para obtener el usuario de la BD usando clerkId
// Si el usuario no existe, lo crea automáticamente (fallback si el webhook falló)
const getUserFromDb = async (req, res, next) => {
  try {
    if (!req.auth || !req.auth.userId) {
      return res.status(401).json({ error: 'No autenticado' });
    }

    const clerkId = req.auth.userId;

    // Buscar usuario en la BD por clerkId
    let user = await prisma.user.findUnique({
      where: { clerkId },
    });

    // Si el usuario no existe, crearlo automáticamente (fallback)
    if (!user) {
      logger.warn('User not found in database, creating automatically', { clerkId, path: req.path });
      
      try {
        // Obtener información del usuario desde Clerk
        const clerkUser = await getClerkUserInfo(clerkId);
        const email = clerkUser.email_addresses?.[0]?.email_address;

        if (!email) {
          logger.error('Cannot create user: no email in Clerk user', { clerkId });
          return res.status(400).json({ error: 'Usuario de Clerk no tiene email válido' });
        }

        // Crear usuario en la BD
        user = await prisma.user.create({
          data: {
            clerkId,
            email,
            language: 'es', // Default
          },
        });

        logger.info('User created automatically in database', { userId: user.id, clerkId, email });
      } catch (createError) {
        logger.error('Error creating user automatically', { 
          error: createError.message, 
          clerkId,
          path: req.path 
        });
        return res.status(500).json({ error: 'Error al crear usuario en la base de datos' });
      }
    }

    // Agregar información del usuario a req.user
    req.user = {
      id: user.id,
      clerkId: user.clerkId,
      email: user.email,
    };

    next();
  } catch (error) {
    logger.error('Error getting user from database', { error: error.message, path: req.path });
    res.status(500).json({ error: 'Error al obtener usuario' });
  }
};

// Middleware combinado que primero valida con Clerk y luego obtiene el usuario de la BD
const auth = (req, res, next) => {
  clerkAuth(req, res, (err) => {
    if (err) {
      return next(err);
    }
    getUserFromDb(req, res, next);
  });
};

module.exports = auth;

