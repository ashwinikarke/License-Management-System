import { Subscription } from '../models';
import { logger } from '../config/logger';

export class SubscriptionService {
  
  /**
   * Check and expire active subscriptions that have passed their expiry date
   * Should be run periodically (e.g., daily cron job)
   */
  public static async expireSubscriptions(): Promise<void> {
    try {
      const now = new Date();
      
      // Find all active subscriptions that have expired
      const expiredSubscriptions = await Subscription.findAll({
        where: {
          status: 'active',
          expires_at: {
            [require('sequelize').Op.lt]: now
          }
        }
      });

      if (expiredSubscriptions.length === 0) {
        logger.info('No subscriptions to expire');
        return;
      }

      // Update all expired subscriptions
      const updatedCount = await Subscription.update(
        { status: 'expired' },
        {
          where: {
            status: 'active',
            expires_at: {
              [require('sequelize').Op.lt]: now
            }
          }
        }
      );

      logger.info(`Expired ${updatedCount[0]} subscriptions`);
      
      // Log each expired subscription
      for (const subscription of expiredSubscriptions) {
        logger.info(`Subscription ${subscription.id} for customer ${subscription.customer_id} expired`);
      }
      
    } catch (error) {
      logger.error('Error expiring subscriptions:', error);
      throw error;
    }
  }

  /**
   * Get subscription statistics for dashboard
   */
  public static async getSubscriptionStats(): Promise<{
    total: number;
    active: number;
    expired: number;
    pending: number;
    inactive: number;
  }> {
    const [total, active, expired, pending, inactive] = await Promise.all([
      Subscription.count(),
      Subscription.count({ where: { status: 'active' } }),
      Subscription.count({ where: { status: 'expired' } }),
      Subscription.count({ where: { status: 'requested' } }),
      Subscription.count({ where: { status: 'inactive' } })
    ]);

    return { total, active, expired, pending, inactive };
  }

  /**
   * Start periodic subscription expiry check
   * Run every hour to check for expired subscriptions
   */
  public static startExpiryChecker(): void {
    const HOUR_IN_MS = 60 * 60 * 1000;
    
    // Run immediately on startup
    this.expireSubscriptions().catch(error => {
      logger.error('Initial subscription expiry check failed:', error);
    });

    // Then run every hour
    setInterval(() => {
      this.expireSubscriptions().catch(error => {
        logger.error('Periodic subscription expiry check failed:', error);
      });
    }, HOUR_IN_MS);

    logger.info('Subscription expiry checker started (runs every hour)');
  }
}



