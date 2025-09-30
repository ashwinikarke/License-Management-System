import express from 'express';
import { User, Customer, Subscription, SubscriptionPack, SDKAuth } from '../models';
import { authenticateAPIKey, generateAPIKey, SDKRequest } from '../middleware/auth';
import { validateLogin, validateSDKSubscriptionRequest, validatePagination, validateSubscriptionQuery } from '../middleware/validation';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

const router = express.Router();

// SDK Authentication - Login to get API key
router.post('/auth/login', validateLogin, asyncHandler(async (req, res) => {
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

  // Generate API key if not exists
  let sdkAuth = await SDKAuth.findOne({
    where: { customer_id: customer.id, revoked_at: null }
  });
  
  let apiKey: string;
  if (!sdkAuth) {
    apiKey = generateAPIKey();
    await SDKAuth.createForCustomer(customer.id, apiKey);
  } else {
    apiKey = sdkAuth.api_key;
  }

  logger.info(`SDK login successful: ${email}`);

  res.json({
    success: true,
    api_key: apiKey,
    name: customer.name,
    phone: customer.phone,
    expires_in: 24 * 60 * 60 // API keys don't expire but included for consistency
  });
}));

// Get current subscription (SDK)
router.get('/v1/subscription', authenticateAPIKey, asyncHandler(async (req: SDKRequest, res) => {
  const customerId = req.customer!.id;

  const subscription = await Subscription.findActiveByCustomerId(customerId);

  if (!subscription) {
    return res.status(404).json({
      success: false,
      message: 'No active subscription found'
    });
  }

  res.json({
    success: true,
    subscription: {
      id: subscription.id,
      pack_name: subscription.pack?.name,
      pack_sku: subscription.pack?.sku,
      price: subscription.pack?.price,
      status: subscription.status,
      assigned_at: subscription.assigned_at,
      expires_at: subscription.expires_at,
      is_valid: subscription.isValid()
    }
  });
}));

// Request new subscription (SDK)
router.post('/v1/subscription', authenticateAPIKey, validateSDKSubscriptionRequest, asyncHandler(async (req: SDKRequest, res) => {
  const customerId = req.customer!.id;
  const { pack_sku } = req.body;

  // Check if customer has active subscription
  const activeSubscription = await Subscription.findActiveByCustomerId(customerId);
  if (activeSubscription) {
    throw new AppError('Customer already has an active subscription', 400);
  }

  // Find subscription pack by SKU
  const pack = await SubscriptionPack.findBySku(pack_sku);
  if (!pack || pack.deleted_at) {
    throw new AppError('Subscription pack not found', 404);
  }

  // Create subscription request
  const subscription = await Subscription.create({
    customer_id: customerId,
    pack_id: pack.id,
    status: 'requested',
    requested_at: new Date()
  });

  logger.info(`Subscription request created for customer ${customerId}, pack ${pack_sku}`);

  res.status(201).json({
    success: true,
    message: 'Subscription request submitted successfully',
    subscription: {
      id: subscription.id,
      status: subscription.status,
      requested_at: subscription.requested_at
    }
  });
}));

// Deactivate current subscription (SDK)
router.delete('/v1/subscription', authenticateAPIKey, asyncHandler(async (req: SDKRequest, res) => {
  const customerId = req.customer!.id;

  const subscription = await Subscription.findActiveByCustomerId(customerId);

  if (!subscription) {
    return res.status(404).json({
      success: false,
      message: 'No active subscription found'
    });
  }

  // Deactivate subscription
  const deactivatedAt = new Date();
  await subscription.update({
    status: 'inactive',
    deactivated_at: deactivatedAt
  });

  logger.info(`Subscription ${subscription.id} deactivated by customer ${customerId}`);

  res.json({
    success: true,
    message: 'Subscription deactivated successfully',
    deactivated_at: deactivatedAt
  });
}));

// Get subscription history (SDK)
router.get('/v1/subscription-history', 
  authenticateAPIKey,
  validatePagination,
  validateSubscriptionQuery,
  asyncHandler(async (req: SDKRequest, res) => {
    const customerId = req.customer!.id;
    
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const sort = req.query.sort as string || 'desc';
    const offset = (page - 1) * limit;

    const { rows: subscriptions, count } = await Subscription.findByCustomerId(customerId, {
      limit,
      offset,
      order: [['created_at', sort.toUpperCase() as 'ASC' | 'DESC']]
    });

    const history = subscriptions.map(sub => ({
      id: sub.id,
      pack_name: sub.pack?.name,
      status: sub.status,
      assigned_at: sub.assigned_at,
      expires_at: sub.expires_at
    }));

    res.json({
      success: true,
      history,
      pagination: {
        page,
        limit,
        total: count,
        pages: Math.ceil(count / limit)
      }
    });
  })
);

export default router;
