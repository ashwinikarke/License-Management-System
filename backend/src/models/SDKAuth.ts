import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import Customer from './Customer';

export interface SDKAuthAttributes {
  id: number;
  customer_id: number;
  api_key: string;
  created_at?: Date;
  updated_at?: Date;
  revoked_at?: Date;
}

interface SDKAuthCreationAttributes extends Optional<SDKAuthAttributes, 'id' | 'created_at' | 'updated_at' | 'revoked_at'> {}

export class SDKAuth extends Model<SDKAuthAttributes, SDKAuthCreationAttributes> implements SDKAuthAttributes {
  public id!: number;
  public customer_id!: number;
  public api_key!: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
  public readonly revoked_at?: Date;

  // Associations
  public readonly customer?: Customer;

  // Static methods
  public static async findByApiKey(apiKey: string): Promise<SDKAuth | null> {
    return this.findOne({ 
      where: { 
        api_key: apiKey,
        revoked_at: null
      },
      include: [{ 
        model: Customer, 
        as: 'customer',
        where: { deleted_at: null },
        include: [{ model: require('./User').default, as: 'user' }]
      }]
    });
  }

  public static async createForCustomer(customerId: number, apiKey: string): Promise<SDKAuth> {
    return this.create({
      customer_id: customerId,
      api_key: apiKey
    });
  }

  public static async revokeByCustomerId(customerId: number): Promise<void> {
    await this.update(
      { revoked_at: new Date() },
      { where: { customer_id: customerId, revoked_at: null } }
    );
  }
}

SDKAuth.init(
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
    api_key: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true
    },
    revoked_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'SDKAuth',
    tableName: 'sdk_auth',
    timestamps: true,
    underscored: true
  }
);

export default SDKAuth;



