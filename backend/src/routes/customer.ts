import express from 'express';
import { Subscription, SubscriptionPack, Customer, User } from '../models';
import { authenticateJWT, customerOnly, AuthenticatedRequest } from '../middleware/auth';
import { 
  validateSubscriptionRequest,
  validatePagination,
  validateSubscriptionQuery
} from '../middleware/validation';
import { asyncHandler, AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

const router = express.Router();

// Apply JWT authentication and customer role to all routes
router.use(authenticateJWT);
router.use(customerOnly);

// Get customer's current subscription
router.get('/subscription', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const customerId = req.user!.customerId!;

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
      pack: {
        name: subscription.pack?.name,
        sku: subscription.pack?.sku,
        price: subscription.pack?.price,
        validity_months: subscription.pack?.validity_months
      },
      status: subscription.status,
      assigned_at: subscription.assigned_at,
      expires_at: subscription.expires_at,
      is_valid: subscription.isValid()
    }
  });
}));

// Request new subscription
router.post('/subscription', validateSubscriptionRequest, asyncHandler(async (req: AuthenticatedRequest, res) => {
  const customerId = req.user!.customerId!;
  const { sku } = req.body;

  // Check if customer has active subscription
  const activeSubscription = await Subscription.findActiveByCustomerId(customerId);
  if (activeSubscription) {
    throw new AppError('You already have an active subscription', 400);
  }

  // Check if customer has pending request
  const pendingSubscription = await Subscription.findOne({
    where: { 
      customer_id: customerId, 
      status: 'requested' 
    }
  });
  if (pendingSubscription) {
    throw new AppError('You already have a pending subscription request', 400);
  }

  // Find subscription pack by SKU
  const pack = await SubscriptionPack.findBySku(sku);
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

  logger.info(`Subscription request created for customer ${customerId}, pack ${sku}`);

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

// Deactivate current subscription
router.delete('/subscription', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const customerId = req.user!.customerId!;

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

// Get subscription history
router.get('/subscription-history', 
  validatePagination,
  validateSubscriptionQuery,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const customerId = req.user!.customerId!;
    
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

// Get customer profile
router.get('/profile', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const customerId = req.user!.customerId!;

  const customer = await Customer.findOne({
    where: { id: customerId, deleted_at: null },
    include: [{ model: User, as: 'user' }]
  });

  if (!customer) {
    throw new AppError('Customer profile not found', 404);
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

// Update customer profile
router.put('/profile', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const customerId = req.user!.customerId!;
  const { name, phone } = req.body;

  const customer = await Customer.findOne({
    where: { id: customerId, deleted_at: null }
  });

  if (!customer) {
    throw new AppError('Customer profile not found', 404);
  }

  await customer.update({
    name: name || customer.name,
    phone: phone || customer.phone
  });

  logger.info(`Customer profile updated for customer ${customerId}`);

  res.json({
    success: true,
    message: 'Profile updated successfully',
    customer: {
      id: customer.id,
      name: customer.name,
      phone: customer.phone,
      updated_at: customer.updated_at
    }
  });
}));

// Get available subscription packs (customer can view to make requests)
router.get('/available-packs', 
  validatePagination,
  asyncHandler(async (req: AuthenticatedRequest, res) => {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const offset = (page - 1) * limit;

    const { rows: packs, count } = await SubscriptionPack.findAndCountAll({
      where: { deleted_at: null },
      attributes: ['id', 'name', 'description', 'sku', 'price', 'validity_months', 'created_at'],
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
  })
);

export default router;
