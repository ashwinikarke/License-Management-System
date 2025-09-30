import User from './User';
import Customer from './Customer';
import SubscriptionPack from './SubscriptionPack';
import Subscription from './Subscription';
import SDKAuth from './SDKAuth';

// Export all models
export {
  User,
  Customer,
  SubscriptionPack,
  Subscription,
  SDKAuth
};

// Initialize all associations
export const initializeAssociations = () => {
  // Only define associations once here, remove from individual model files
  
  // User-Customer relationship
  User.hasOne(Customer, { foreignKey: 'user_id', as: 'customer' });
  Customer.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

  // Customer-Subscription relationship
  Customer.hasMany(Subscription, { foreignKey: 'customer_id', as: 'subscriptions' });
  Subscription.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });

  // SubscriptionPack-Subscription relationship
  SubscriptionPack.hasMany(Subscription, { foreignKey: 'pack_id', as: 'subscriptions' });
  Subscription.belongsTo(SubscriptionPack, { foreignKey: 'pack_id', as: 'pack' });

  // Customer-SDKAuth relationship
  Customer.hasMany(SDKAuth, { foreignKey: 'customer_id', as: 'sdk_auths' });
  SDKAuth.belongsTo(Customer, { foreignKey: 'customer_id', as: 'customer' });
};

export default {
  User,
  Customer,
  SubscriptionPack,
  Subscription,
  initializeAssociations
};
