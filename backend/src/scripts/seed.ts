import dotenv from 'dotenv';
import { connectDatabase, syncDatabase } from '../config/database';
import { User, Customer, SubscriptionPack } from '../models';
import { logger } from '../config/logger';

dotenv.config();

const seedData = async () => {
  try {
    // Connect and sync database
    await connectDatabase();
    await syncDatabase(true); // Force recreate tables

    logger.info('Starting database seeding...');

    // Create admin user
    const adminPasswordHash = await User.hashPassword('admin123');
    const adminUser = await User.create({
      email: 'admin@example.com',
      password_hash: adminPasswordHash,
      role: 'admin'
    });

    logger.info('Admin user created: admin@example.com / admin123');

    // Create sample customers
    const customers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'customer123',
        phone: '+1234567890'
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'customer123',
        phone: '+1987654321'
      },
      {
        name: 'Bob Johnson',
        email: 'bob@example.com',
        password: 'customer123',
        phone: '+1122334455'
      }
    ];

    for (const customerData of customers) {
      const passwordHash = await User.hashPassword(customerData.password);
      
      const user = await User.create({
        email: customerData.email,
        password_hash: passwordHash,
        role: 'customer'
      });

      await Customer.create({
        user_id: user.id,
        name: customerData.name,
        phone: customerData.phone
      });

      logger.info(`Customer created: ${customerData.email} / ${customerData.password}`);
    }

    // Create sample subscription packs
    const subscriptionPacks = [
      {
        name: 'Basic Plan',
        description: 'Basic features for personal use',
        sku: 'basic-plan',
        price: 9.99,
        validity_months: 1
      },
      {
        name: 'Standard Plan',
        description: 'Standard features for small teams',
        sku: 'standard-plan',
        price: 19.99,
        validity_months: 3
      },
      {
        name: 'Premium Plan',
        description: 'Premium features for large teams',
        sku: 'premium-plan',
        price: 29.99,
        validity_months: 6
      },
      {
        name: 'Enterprise Plan',
        description: 'Enterprise features with priority support',
        sku: 'enterprise-plan',
        price: 99.99,
        validity_months: 12
      }
    ];

    for (const packData of subscriptionPacks) {
      await SubscriptionPack.create(packData);
      logger.info(`Subscription pack created: ${packData.name} (${packData.sku})`);
    }

    logger.info('Database seeding completed successfully!');
    logger.info('\n=== Login Credentials ===');
    logger.info('Admin: admin@example.com / admin123');
    logger.info('Customer 1: john@example.com / customer123');
    logger.info('Customer 2: jane@example.com / customer123');
    logger.info('Customer 3: bob@example.com / customer123');

    process.exit(0);
  } catch (error) {
    logger.error('Database seeding failed:', error);
    process.exit(1);
  }
};

// Run seeding if this file is executed directly
if (require.main === module) {
  seedData();
}

export default seedData;
