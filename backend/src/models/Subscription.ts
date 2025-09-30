import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Customer from './Customer';
import SubscriptionPack from './SubscriptionPack';

export type SubscriptionStatus = 'requested' | 'approved' | 'active' | 'inactive' | 'expired';

export interface SubscriptionAttributes {
  id: number;
  customer_id: number;
  pack_id: number;
  status: SubscriptionStatus;
  requested_at?: Date;
  approved_at?: Date;
  assigned_at?: Date;
  expires_at?: Date;
  deactivated_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

interface SubscriptionCreationAttributes extends Optional<SubscriptionAttributes, 'id' | 'requested_at' | 'approved_at' | 'assigned_at' | 'expires_at' | 'deactivated_at' | 'created_at' | 'updated_at'> {}

export class Subscription extends Model<SubscriptionAttributes, SubscriptionCreationAttributes> implements SubscriptionAttributes {
  public id!: number;
  public customer_id!: number;
  public pack_id!: number;
  public status!: SubscriptionStatus;
  public requested_at?: Date;
  public approved_at?: Date;
  public assigned_at?: Date;
  public expires_at?: Date;
  public deactivated_at?: Date;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;

  // Associations
  public readonly customer?: Customer;
  public readonly pack?: SubscriptionPack;

  // Instance methods
  public isValid(): boolean {
    if (this.status !== 'active') return false;
    if (!this.expires_at) return false;
    return new Date() < this.expires_at;
  }

  public calculateExpiryDate(validityMonths: number): Date {
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + validityMonths);
    return expiry;
  }

  // Static methods
  public static async findActiveByCustomerId(customerId: number): Promise<Subscription | null> {
    return this.findOne({
      where: { 
        customer_id: customerId, 
        status: 'active' 
      },
      include: [
        { model: SubscriptionPack, as: 'pack' },
        { model: Customer, as: 'customer' }
      ]
    });
  }

  public static async findByCustomerId(customerId: number, options?: { 
    status?: SubscriptionStatus;
    limit?: number;
    offset?: number;
    order?: [string, string][];
  }): Promise<{ rows: Subscription[]; count: number }> {
    const whereClause: any = { customer_id: customerId };
    if (options?.status) {
      whereClause.status = options.status;
    }

    return this.findAndCountAll({
      where: whereClause,
      include: [
        { model: SubscriptionPack, as: 'pack' },
        { model: Customer, as: 'customer' }
      ],
      limit: options?.limit,
      offset: options?.offset,
      order: options?.order || [['created_at', 'DESC']]
    });
  }

  public static async findPendingRequests(): Promise<Subscription[]> {
    return this.findAll({
      where: { status: 'requested' },
      include: [
        { model: SubscriptionPack, as: 'pack' },
        { model: Customer, as: 'customer' }
      ],
      order: [['created_at', 'ASC']]
    });
  }
}

Subscription.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    customer_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: Customer,
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    pack_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: SubscriptionPack,
        key: 'id'
      },
      onDelete: 'CASCADE'
    },
    status: {
      type: DataTypes.ENUM('requested', 'approved', 'active', 'inactive', 'expired'),
      allowNull: false,
      defaultValue: 'requested'
    },
    requested_at: {
      type: DataTypes.DATE,
      allowNull: true,
      defaultValue: DataTypes.NOW
    },
    approved_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    assigned_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    expires_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    deactivated_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Subscription',
    tableName: 'subscriptions',
    timestamps: true,
    underscored: true
  }
);

// Associations defined in models/index.ts to avoid conflicts

export default Subscription;
