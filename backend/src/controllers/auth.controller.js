const bcrypt = require('bcrypt');
const prisma = require('../config/database');
const emailService = require('../services/email.service');
const tokenService = require('../services/token.service');
const logger = require('../utils/logger');

/**
 * Registro de usuario
 */
exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Verificar si el usuario ya existe
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'El email ya está registrado' });
    }

    // Hash de la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear token de verificación
    const verificationToken = tokenService.generateVerificationTokenForEmail();

    // Crear usuario
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        emailVerified: false,
        verificationToken,
      },
    });

    // Enviar email de verificación
    try {
      await emailService.sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      logger.error('Error sending verification email', { error: emailError.message, userId: user.id });
      // No fallar el registro si el email falla
    }

    logger.info('User registered', { userId: user.id, email });

    res.status(201).json({
      message: 'Usuario creado. Verifica tu email.',
      userId: user.id,
    });
  } catch (error) {
    logger.error('Error en registro', { error: error.message });
    res.status(500).json({ error: 'Error al crear usuario' });
  }
};

/**
 * Verificación de email
 */
exports.verify = async (req, res) => {
  try {
    const { token } = req.body;

    if (!token) {
      return res.status(400).json({ error: 'Token de verificación requerido' });
    }

    // Buscar usuario con el token
    const user = await prisma.user.findFirst({
      where: {
        verificationToken: token,
        emailVerified: false,
      },
    });

    if (!user) {
      return res.status(400).json({ error: 'Token de verificación inválido o ya utilizado' });
    }

    // Marcar email como verificado
    await prisma.user.update({
      where: { id: user.id },
      data: {
        emailVerified: true,
        verificationToken: null,
      },
    });

    logger.info('Email verified', { userId: user.id });

    res.json({
      message: 'Email verificado correctamente',
    });
  } catch (error) {
    logger.error('Error en verificación', { error: error.message });
    res.status(500).json({ error: 'Error al verificar email' });
  }
};

/**
 * Login de usuario
 */
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // Verificar que el email esté verificado
    if (!user.emailVerified) {
      return res.status(403).json({ error: 'Email no verificado' });
    }

    // Generar JWT
    const token = tokenService.generateAuthToken(user.id);

    logger.info('User logged in', { userId: user.id });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
      },
    });
  } catch (error) {
    logger.error('Error en login', { error: error.message });
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
};

