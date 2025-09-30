import express from 'express';
import { User, Customer } from '../models';
import { generateJWT, generateAPIKey } from '../middleware/auth';
import { validateLogin, validateSignup } from '../middleware/validation';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

const router = express.Router();

/**
 * @swagger
 * /api/admin/login:
 *   post:
 *     summary: Admin login
 *     description: Authenticate admin user and return JWT token
 *     tags:
 *       - Authentication
 *       - Admin
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: admin@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: admin123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 email:
 *                   type: string
 *                   example: admin@example.com
 *                 expires_in:
 *                   type: integer
 *                   example: 86400
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Admin login
router.post('/admin/login', validateLogin, asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find admin user
  const user = await User.findOne({ 
    where: { email, role: 'admin' }
  });

  if (!user || !(await user.validatePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  // Generate JWT token
  const token = generateJWT(user.id, user.email, user.role);
  const expiresIn = 24 * 60 * 60; // 24 hours in seconds

  logger.info(`Admin login successful: ${email}`);

  res.json({
    success: true,
    token,
    email: user.email,
    expires_in: expiresIn
  });
}));

/**
 * @swagger
 * /api/customer/login:
 *   post:
 *     summary: Customer login
 *     description: Authenticate customer user and return JWT token
 *     tags:
 *       - Authentication
 *       - Customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: customer123
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 name:
 *                   type: string
 *                   example: John Doe
 *                 phone:
 *                   type: string
 *                   example: +1234567890
 *                 expires_in:
 *                   type: integer
 *                   example: 86400
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Customer login
router.post('/customer/login', validateLogin, asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find customer user
  const user = await User.findOne({ 
    where: { email, role: 'customer' }
  });

  if (!user || !(await user.validatePassword(password))) {
    throw new AppError('Invalid email or password', 401);
  }

  // Find customer details
  const customer = await Customer.findOne({
    where: { user_id: user.id, deleted_at: null }
  });

  if (!customer) {
    throw new AppError('Customer profile not found', 404);
  }

  // Generate JWT token
  const token = generateJWT(user.id, user.email, user.role);
  const expiresIn = 24 * 60 * 60; // 24 hours in seconds

  logger.info(`Customer login successful: ${email}`);

  res.json({
    success: true,
    token,
    name: customer.name,
    phone: customer.phone,
    expires_in: expiresIn
  });
}));

/**
 * @swagger
 * /api/customer/signup:
 *   post:
 *     summary: Customer signup
 *     description: Register new customer account and return JWT token
 *     tags:
 *       - Authentication
 *       - Customer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 format: email
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 format: password
 *                 example: customer123
 *               phone:
 *                 type: string
 *                 example: +1234567890
 *     responses:
 *       201:
 *         description: Account created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Account created successfully
 *                 token:
 *                   type: string
 *                   example: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                 name:
 *                   type: string
 *                   example: John Doe
 *                 phone:
 *                   type: string
 *                   example: +1234567890
 *                 expires_in:
 *                   type: integer
 *                   example: 86400
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Customer signup
router.post('/customer/signup', validateSignup, asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  // Hash password
  const passwordHash = await User.hashPassword(password);

  // Create user and customer in transaction
  const result = await User.sequelize!.transaction(async (t) => {
    // Create user
    const user = await User.create({
      email,
      password_hash: passwordHash,
      role: 'customer'
    }, { transaction: t });

    // Create customer profile
    const customer = await Customer.create({
      user_id: user.id,
      name,
      phone
    }, { transaction: t });

    return { user, customer };
  });

  // Generate JWT token
  const token = generateJWT(result.user.id, result.user.email, result.user.role);
  const expiresIn = 24 * 60 * 60; // 24 hours in seconds

  logger.info(`Customer signup successful: ${email}`);

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    token,
    name: result.customer.name,
    phone: result.customer.phone,
    expires_in: expiresIn
  });
}));

export default router;
