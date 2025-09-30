import express from 'express';
import { Op } from 'sequelize';
import { User, Customer, SubscriptionPack, Subscription } from '../models';
import { authenticateJWT, adminOnly, AuthenticatedRequest } from '../middleware/auth';
import { 
  validateCustomerCreate, 
  validateCustomerUpdate,
  validateSubscriptionPackCreate,
  validateSubscriptionPackUpdate,
  validateAssignSubscription,
  validateCustomerId,
  validatePackId,
  validateSubscriptionId,
  validatePagination,
  validateSubscriptionQuery
} from '../middleware/validation';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

const router = express.Router();

// Apply JWT authentication and admin role to all routes
router.use(authenticateJWT);
router.use(adminOnly);

/**
 * @swagger
 * /api/v1/admin/dashboard:
 *   get:
 *     summary: Get admin dashboard data
 *     description: Retrieve dashboard statistics and recent activities
 *     tags:
 *       - Dashboard
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   $ref: '#/components/schemas/DashboardData'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Dashboard data
router.get('/dashboard', asyncHandler(async (req, res) => {
  // Get dashboard statistics
  const [
    totalCustomers,
    activeSubscriptions,
    pendingRequests,
    allSubscriptions
  ] = await Promise.all([
    Customer.count({ where: { deleted_at: null } }),
    Subscription.count({ where: { status: 'active' } }),
    Subscription.count({ where: { status: 'requested' } }),
    Subscription.findAll({
      include: [
        { model: Customer, as: 'customer' },
        { model: SubscriptionPack, as: 'pack' }
      ],
      order: [['created_at', 'DESC']],
      limit: 10
    })
  ]);

  // Calculate total revenue (active subscriptions only)
  const activeSubscriptionsWithPacks = await Subscription.findAll({
    include: [{ model: SubscriptionPack, as: 'pack' }],
    where: { status: 'active' }
  });
  
  const totalRevenue = activeSubscriptionsWithPacks.reduce((sum, subscription) => {
    const price = parseFloat(subscription.pack?.price?.toString() || '0');
    return sum + price;
  }, 0);

  // Recent activities
  const recentActivities = allSubscriptions.map(sub => ({
    type: `subscription_${sub.status}`,
    customer: sub.customer?.name,
    pack: sub.pack?.name,
    timestamp: sub.updated_at
  }));

  res.json({
    success: true,
    data: {
      total_customers: totalCustomers,
      active_subscriptions: activeSubscriptions,
      pending_requests: pendingRequests,
      total_revenue: totalRevenue,
      recent_activities: recentActivities
    }
  });
}));

/**
 * @swagger
 * /api/v1/admin/customers:
 *   get:
 *     summary: List customers
 *     description: Get paginated list of customers with optional search
 *     tags:
 *       - Customer Management
 *       - Admin
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - name: page
 *         in: query
 *         schema:
 *           type: integer
 *           default: 1
 *       - name: limit
 *         in: query
 *         schema:
 *           type: integer
 *           default: 10
 *       - name: search
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Customers retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 customers:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Customer'
 *                 pagination:
 *                   $ref: '#/components/schemas/PaginationInfo'
 *       401:
 *         description: Unauthorized
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
// Customer Management
router.get('/customers', validatePagination, asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const search = req.query.search as string;
  const offset = (page - 1) * limit;

  let whereClause: any = { deleted_at: null };
  
  if (search) {
    whereClause = {
      ...whereClause,
      [Op.or]: [
        { name: { [Op.iLike]: `%${search}%` } },
        { '$user.email$': { [Op.iLike]: `%${search}%` } }
      ]
    };
  }

  const { rows: customers, count } = await Customer.findAndCountAll({
    where: whereClause,
    include: [{ model: User, as: 'user' }],
    limit,
    offset,
    order: [['created_at', 'DESC']]
  });

  const formattedCustomers = customers.map(customer => ({
    id: customer.id,
    name: customer.name,
    email: customer.user?.email,
    phone: customer.phone,
    created_at: customer.created_at,
    updated_at: customer.updated_at
  }));

  res.json({
    success: true,
    customers: formattedCustomers,
    pagination: {
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit)
    }
  });
}));

router.post('/customers', validateCustomerCreate, asyncHandler(async (req, res) => {
  const { name, email, phone } = req.body;

  // Check if user already exists
  const existingUser = await User.findByEmail(email);
  if (existingUser) {
    throw new AppError('Email already registered', 409);
  }

  // Generate temporary password (in real app, should send email for password setup)
  const tempPassword = Math.random().toString(36).slice(-8);
  const passwordHash = await User.hashPassword(tempPassword);

  // Create user and customer in transaction
  const result = await User.sequelize!.transaction(async (t) => {
    const user = await User.create({
      email,
      password_hash: passwordHash,
      role: 'customer'
    }, { transaction: t });

    const customer = await Customer.create({
      user_id: user.id,
      name,
      phone
    }, { transaction: t });

    return { user, customer };
  });

  logger.info(`Customer created by admin: ${email}`);

  res.status(201).json({
    success: true,
    customer: {
      id: result.customer.id,
      name: result.customer.name,
      email: result.user.email,
      phone: result.customer.phone,
      created_at: result.customer.created_at,
      updated_at: result.customer.updated_at
    }
  });
}));

router.get('/customers/:customer_id', validateCustomerId, asyncHandler(async (req, res) => {
  const customerId = parseInt(req.params.customer_id);

  const customer = await Customer.findOne({
    where: { id: customerId, deleted_at: null },
    include: [{ model: User, as: 'user' }]
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  res.json({
    success: true,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.user?.email,
      phone: customer.phone,
      created_at: customer.created_at,
      updated_at: customer.updated_at
    }
  });
}));

router.put('/customers/:customer_id', validateCustomerId, validateCustomerUpdate, asyncHandler(async (req, res) => {
  const customerId = parseInt(req.params.customer_id);
  const { name, phone } = req.body;

  const customer = await Customer.findOne({
    where: { id: customerId, deleted_at: null },
    include: [{ model: User, as: 'user' }]
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  await customer.update({ name, phone });

  res.json({
    success: true,
    customer: {
      id: customer.id,
      name: customer.name,
      email: customer.user?.email,
      phone: customer.phone,
      created_at: customer.created_at,
      updated_at: customer.updated_at
    }
  });
}));

router.delete('/customers/:customer_id', validateCustomerId, asyncHandler(async (req, res) => {
  const customerId = parseInt(req.params.customer_id);

  const customer = await Customer.findOne({
    where: { id: customerId, deleted_at: null }
  });

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  await customer.update({ deleted_at: new Date() });

  logger.info(`Customer ${customerId} soft deleted by admin`);

  res.json({
    success: true,
    message: 'Customer deleted successfully'
  });
}));

// Subscription Pack Management
router.get('/subscription-packs', validatePagination, asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const offset = (page - 1) * limit;

  const { rows: packs, count } = await SubscriptionPack.findAndCountAll({
    where: { deleted_at: null },
    limit,
    offset,
    order: [['created_at', 'DESC']]
  });

  res.json({
    success: true,
    packs,
    pagination: {
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit)
    }
  });
}));

router.post('/subscription-packs', validateSubscriptionPackCreate, asyncHandler(async (req, res) => {
  const { name, description, sku, price, validity_months } = req.body;

  // Check if SKU already exists
  const existingPack = await SubscriptionPack.findBySku(sku);
  if (existingPack && !existingPack.deleted_at) {
    throw new AppError('SKU already exists', 409);
  }

  const pack = await SubscriptionPack.create({
    name,
    description,
    sku,
    price,
    validity_months
  });

  logger.info(`Subscription pack created: ${sku}`);

  res.status(201).json({
    success: true,
    pack
  });
}));

router.put('/subscription-packs/:pack_id', validatePackId, validateSubscriptionPackUpdate, asyncHandler(async (req, res) => {
  const packId = parseInt(req.params.pack_id);
  const updates = req.body;

  const pack = await SubscriptionPack.findOne({
    where: { id: packId, deleted_at: null }
  });

  if (!pack) {
    throw new AppError('Subscription pack not found', 404);
  }

  // Check SKU uniqueness if updating
  if (updates.sku && updates.sku !== pack.sku) {
    const existingPack = await SubscriptionPack.findBySku(updates.sku);
    if (existingPack && !existingPack.deleted_at) {
      throw new AppError('SKU already exists', 409);
    }
  }

  await pack.update(updates);

  res.json({
    success: true,
    pack
  });
}));

router.delete('/subscription-packs/:pack_id', validatePackId, asyncHandler(async (req, res) => {
  const packId = parseInt(req.params.pack_id);

  const pack = await SubscriptionPack.findOne({
    where: { id: packId, deleted_at: null }
  });

  if (!pack) {
    throw new AppError('Subscription pack not found', 404);
  }

  await pack.update({ deleted_at: new Date() });

  logger.info(`Subscription pack ${packId} soft deleted by admin`);

  res.json({
    success: true,
    message: 'Subscription pack deleted successfully'
  });
}));

// Subscription Management
router.get('/subscriptions', validatePagination, validateSubscriptionQuery, asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const status = req.query.status as string;
  const offset = (page - 1) * limit;

  let whereClause: any = {};
  if (status) {
    whereClause.status = status;
  }

  const { rows: subscriptions, count } = await Subscription.findAndCountAll({
    where: whereClause,
    include: [
      { model: Customer, as: 'customer', include: [{ model: User, as: 'user' }] },
      { model: SubscriptionPack, as: 'pack' }
    ],
    limit,
    offset,
    order: [['created_at', 'DESC']]
  });

  const formattedSubscriptions = subscriptions.map(sub => ({
    id: sub.id,
    customer_id: sub.customer_id,
    customer_name: sub.customer?.name,
    customer_email: sub.customer?.user?.email,
    pack_id: sub.pack_id,
    pack_name: sub.pack?.name,
    pack_sku: sub.pack?.sku,
    price: sub.pack?.price,
    validity_months: sub.pack?.validity_months,
    status: sub.status,
    requested_at: sub.requested_at,
    approved_at: sub.approved_at,
    assigned_at: sub.assigned_at,
    expires_at: sub.expires_at,
    deactivated_at: sub.deactivated_at,
    created_at: sub.created_at,
    updated_at: sub.updated_at
  }));

  res.json({
    success: true,
    subscriptions: formattedSubscriptions,
    pagination: {
      page,
      limit,
      total: count,
      pages: Math.ceil(count / limit)
    }
  });
}));

router.post('/subscriptions/:subscription_id/approve', validateSubscriptionId, asyncHandler(async (req, res) => {
  const subscriptionId = parseInt(req.params.subscription_id);

  const subscription = await Subscription.findOne({
    where: { id: subscriptionId, status: 'requested' },
    include: [{ model: SubscriptionPack, as: 'pack' }]
  });

  if (!subscription) {
    throw new AppError('Subscription request not found', 404);
  }

  // Update subscription to approved (not active yet)
  const now = new Date();

  await subscription.update({
    status: 'approved',
    approved_at: now
  });

  logger.info(`Subscription ${subscriptionId} approved by admin`);

  res.json({
    success: true,
    message: 'Subscription approved successfully'
  });
}));

// New route: Activate approved subscription
router.post('/subscriptions/:subscription_id/activate', validateSubscriptionId, asyncHandler(async (req, res) => {
  const subscriptionId = parseInt(req.params.subscription_id);

  const subscription = await Subscription.findOne({
    where: { id: subscriptionId, status: 'approved' },
    include: [{ model: SubscriptionPack, as: 'pack' }]
  });

  if (!subscription) {
    throw new AppError('Approved subscription not found', 404);
  }

  // Update subscription to active
  const now = new Date();
  const expiryDate = subscription.calculateExpiryDate(subscription.pack!.validity_months);

  await subscription.update({
    status: 'active',
    assigned_at: now,
    expires_at: expiryDate
  });

  logger.info(`Subscription ${subscriptionId} activated by admin`);

  res.json({
    success: true,
    message: 'Subscription activated successfully'
  });
}));

router.post('/customers/:customer_id/assign-subscription', validateCustomerId, validateAssignSubscription, asyncHandler(async (req, res) => {
  const customerId = parseInt(req.params.customer_id);
  const { pack_id } = req.body;

  // Check if customer exists
  const customer = await Customer.findOne({
    where: { id: customerId, deleted_at: null }
  });
  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  // Check if pack exists
  const pack = await SubscriptionPack.findOne({
    where: { id: pack_id, deleted_at: null }
  });
  if (!pack) {
    throw new AppError('Subscription pack not found', 404);
  }

  // Check if customer has active subscription
  const activeSubscription = await Subscription.findActiveByCustomerId(customerId);
  if (activeSubscription) {
    throw new AppError('Customer already has an active subscription', 400);
  }

  // Create and activate subscription
  const now = new Date();
  const expiryDate = new Date();
  expiryDate.setMonth(expiryDate.getMonth() + pack.validity_months);

  const subscription = await Subscription.create({
    customer_id: customerId,
    pack_id: pack_id,
    status: 'active',
    requested_at: now,
    approved_at: now,
    assigned_at: now,
    expires_at: expiryDate
  });

  logger.info(`Subscription assigned to customer ${customerId} by admin`);

  res.json({
    success: true,
    message: 'Subscription assigned successfully'
  });
}));

router.delete('/customers/:customer_id/subscription/:subscription_id', validateCustomerId, validateSubscriptionId, asyncHandler(async (req, res) => {
  const customerId = parseInt(req.params.customer_id);
  const subscriptionId = parseInt(req.params.subscription_id);

  const subscription = await Subscription.findOne({
    where: { 
      id: subscriptionId, 
      customer_id: customerId,
      status: { [Op.in]: ['active', 'approved'] }
    }
  });

  if (!subscription) {
    throw new AppError('Active subscription not found', 404);
  }

  await subscription.update({
    status: 'inactive',
    deactivated_at: new Date()
  });

  logger.info(`Subscription ${subscriptionId} unassigned by admin`);

  res.json({
    success: true,
    message: 'Subscription unassigned successfully'
  });
}));

// Reactivate inactive subscription (following state diagram)
router.post('/subscriptions/:subscription_id/reactivate', validateSubscriptionId, asyncHandler(async (req, res) => {
  const subscriptionId = parseInt(req.params.subscription_id);

  const subscription = await Subscription.findOne({
    where: { id: subscriptionId, status: 'inactive' },
    include: [{ model: SubscriptionPack, as: 'pack' }]
  });

  if (!subscription) {
    throw new AppError('Inactive subscription not found', 404);
  }

  // Check if still within validity period
  if (subscription.expires_at && new Date() > subscription.expires_at) {
    throw new AppError('Cannot reactivate expired subscription', 400);
  }

  await subscription.update({
    status: 'active',
    deactivated_at: null
  });

  logger.info(`Subscription ${subscriptionId} reactivated by admin`);

  res.json({
    success: true,
    message: 'Subscription reactivated successfully'
  });
}));

export default router;
