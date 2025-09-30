import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';

export interface SubscriptionPackAttributes {
  id: number;
  name: string;
  description?: string;
  sku: string;
  price: number;
  validity_months: number;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date;
}

interface SubscriptionPackCreationAttributes extends Optional<SubscriptionPackAttributes, 'id' | 'description' | 'created_at' | 'updated_at' | 'deleted_at'> {}

export class SubscriptionPack extends Model<SubscriptionPackAttributes, SubscriptionPackCreationAttributes> implements SubscriptionPackAttributes {
  public id!: number;
  public name!: string;
  public description?: string;
  public sku!: string;
  public price!: number;
  public validity_months!: number;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
  public readonly deleted_at?: Date;

  // Static methods
  public static async findBySku(sku: string): Promise<SubscriptionPack | null> {
    return this.findOne({ 
      where: { 
        sku, 
        deleted_at: null
      }
    });
  }

  public static async findAllActive(): Promise<SubscriptionPack[]> {
    return this.findAll({ 
      where: { deleted_at: null },
      order: [['created_at', 'DESC']]
    });
  }
}

SubscriptionPack.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    sku: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      validate: {
        min: 0
      }
    },
    validity_months: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 12
      }
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'SubscriptionPack',
    tableName: 'subscription_packs',
    timestamps: true,
    underscored: true,
    paranoid: false // We handle soft deletes manually
  }
);

export default SubscriptionPack;
