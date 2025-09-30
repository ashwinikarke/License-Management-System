import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import path from 'path';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'License Management System API',
      version: '1.0.0',
      description: `
        Comprehensive API for managing licenses, subscriptions, and customers.
        Supports both web frontend and mobile SDK integrations.
      `,
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:8080',
        description: 'Development server',
      },
      {
        url: 'https://api.example.com',
        description: 'Production server',
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'JWT Bearer token for frontend API authentication',
        },
        SDKApiKey: {
          type: 'apiKey',
          in: 'header',
          name: 'X-API-Key',
          description: 'API key obtained from /sdk/auth/login for SDK authentication',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Error description',
            },
          },
        },
        ApiResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Operation completed successfully',
            },
          },
        },
        PaginationInfo: {
          type: 'object',
          properties: {
            page: {
              type: 'integer',
              example: 1,
            },
            limit: {
              type: 'integer',
              example: 10,
            },
            total: {
              type: 'integer',
              example: 100,
            },
            pages: {
              type: 'integer',
              example: 10,
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'user@example.com',
            },
            role: {
              type: 'string',
              enum: ['admin', 'customer'],
              example: 'customer',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Customer: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'John Doe',
            },
            email: {
              type: 'string',
              format: 'email',
              example: 'john@example.com',
            },
            phone: {
              type: 'string',
              example: '+1234567890',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        SubscriptionPack: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            name: {
              type: 'string',
              example: 'Premium Plan',
            },
            description: {
              type: 'string',
              example: 'Full access to all features',
            },
            sku: {
              type: 'string',
              example: 'premium-plan',
            },
            price: {
              type: 'number',
              format: 'float',
              example: 29.99,
            },
            validity_months: {
              type: 'integer',
              example: 12,
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        Subscription: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            customer_id: {
              type: 'integer',
              example: 1,
            },
            pack_id: {
              type: 'integer',
              example: 1,
            },
            status: {
              type: 'string',
              enum: ['requested', 'approved', 'active', 'inactive', 'expired'],
              example: 'active',
            },
            customer_name: {
              type: 'string',
              example: 'John Doe',
            },
            customer_email: {
              type: 'string',
              example: 'john@example.com',
            },
            pack_name: {
              type: 'string',
              example: 'Premium Plan',
            },
            pack_sku: {
              type: 'string',
              example: 'premium-plan',
            },
            price: {
              type: 'number',
              format: 'float',
              example: 29.99,
            },
            validity_months: {
              type: 'integer',
              example: 12,
            },
            requested_at: {
              type: 'string',
              format: 'date-time',
            },
            approved_at: {
              type: 'string',
              format: 'date-time',
            },
            assigned_at: {
              type: 'string',
              format: 'date-time',
            },
            expires_at: {
              type: 'string',
              format: 'date-time',
            },
            deactivated_at: {
              type: 'string',
              format: 'date-time',
            },
            created_at: {
              type: 'string',
              format: 'date-time',
            },
            updated_at: {
              type: 'string',
              format: 'date-time',
            },
          },
        },
        DashboardData: {
          type: 'object',
          properties: {
            total_customers: {
              type: 'integer',
              example: 150,
            },
            active_subscriptions: {
              type: 'integer',
              example: 89,
            },
            pending_requests: {
              type: 'integer',
              example: 12,
            },
            total_revenue: {
              type: 'number',
              format: 'float',
              example: 45000.00,
            },
            recent_activities: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  type: {
                    type: 'string',
                    example: 'subscription_approved',
                  },
                  customer: {
                    type: 'string',
                    example: 'John Doe',
                  },
                  pack: {
                    type: 'string',
                    example: 'Premium Plan',
                  },
                  timestamp: {
                    type: 'string',
                    format: 'date-time',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, '../routes/*.ts'),
    path.join(__dirname, '../routes/*.js'),
  ],
};

export const swaggerSpec = swaggerJSDoc(options);

export const swaggerUiOptions = {
  explorer: true,
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: 'none',
    filter: true,
    showExtensions: true,
    showCommonExtensions: true,
  },
};

export { swaggerUi };



