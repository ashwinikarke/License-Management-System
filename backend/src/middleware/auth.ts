import { Request, Response, NextFunction } from 'express';
import jwt, { SignOptions } from 'jsonwebtoken';
import { User, Customer, SDKAuth } from '../models';
import { logger } from '../config/logger';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: number;
    email: string;
    role: 'admin' | 'customer';
    customerId?: number;
  };
}

export interface SDKRequest extends Request {
  customer?: {
    id: number;
    name: string;
    email: string;
    phone?: string;
  };
}

// JWT Authentication middleware for frontend APIs
export const authenticateJWT = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token required'
      });
      return;
    }

    const secret = process.env.JWT_SECRET || 'default-secret-key';
    const decoded = jwt.verify(token, secret) as any;
    
    // Find user in database
    const user = await User.findByPk(decoded.userId, {
      include: [{ model: Customer, as: 'customer' }]
    });

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'Invalid token - user not found'
      });
      return;
    }

    // Attach user info to request
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };

    // If customer, also attach customer ID
    if (user.role === 'customer') {
      const customer = await Customer.findOne({ where: { user_id: user.id } });
      if (customer) {
        req.user.customerId = customer.id;
      }
    }

    next();
  } catch (error) {
    logger.error('JWT authentication error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid or expired token'
    });
  }
};

// API Key Authentication middleware for SDK APIs
export const authenticateAPIKey = async (
  req: SDKRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const apiKey = req.headers['x-api-key'] as string;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        message: 'API key required'
      });
      return;
    }

    // Find SDK auth by API key
    const sdkAuth = await SDKAuth.findByApiKey(apiKey);

    if (!sdkAuth || !sdkAuth.customer) {
      res.status(401).json({
        success: false,
        message: 'Invalid API key'
      });
      return;
    }

    // Attach customer info to request
    req.customer = {
      id: sdkAuth.customer.id,
      name: sdkAuth.customer.name,
      email: sdkAuth.customer.user?.email || '',
      phone: sdkAuth.customer.phone
    };

    next();
  } catch (error) {
    logger.error('API key authentication error:', error);
    res.status(401).json({
      success: false,
      message: 'Authentication failed'
    });
  }
};

// Role-based authorization middleware
export const authorizeRole = (allowedRoles: ('admin' | 'customer')[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
      return;
    }

    next();
  };
};

// Admin only middleware
export const adminOnly = authorizeRole(['admin']);

// Customer only middleware  
export const customerOnly = authorizeRole(['customer']);

// Generate JWT token
export const generateJWT = (userId: number, email: string, role: 'admin' | 'customer'): string => {
  const secret = process.env.JWT_SECRET || 'default-secret-key';
  
  return jwt.sign(
    { userId, email, role },
    secret,
    { expiresIn: '24h' }
  );
};

// Generate API key for SDK
export const generateAPIKey = (): string => {
  const randomBytes = require('crypto').randomBytes(32);
  return `sk-sdk-${randomBytes.toString('hex')}`;
};
