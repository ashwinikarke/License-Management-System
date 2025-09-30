import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import User from './User';

export interface CustomerAttributes {
  id: number;
  user_id: number;
  name: string;
  phone?: string;
  created_at?: Date;
  updated_at?: Date;
  deleted_at?: Date;
}

interface CustomerCreationAttributes extends Optional<CustomerAttributes, 'id' | 'phone' | 'created_at' | 'updated_at' | 'deleted_at'> {}

export class Customer extends Model<CustomerAttributes, CustomerCreationAttributes> implements CustomerAttributes {
  public id!: number;
  public user_id!: number;
  public name!: string;
  public phone?: string;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
  public readonly deleted_at?: Date;

  // Associations
  public readonly user?: User;

  // Static methods

  public static async findByUserId(userId: number): Promise<Customer | null> {
    return this.findOne({ 
      where: { 
        user_id: userId, 
        deleted_at: null
      },
      include: [{ model: User, as: 'user' }]
    });
  }
}

Customer.init(
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id'
      },
      onDelete: 'CASCADE',
      unique: true
    },
    name: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    deleted_at: {
      type: DataTypes.DATE,
      allowNull: true
    }
  },
  {
    sequelize,
    modelName: 'Customer',
    tableName: 'customers',
    timestamps: true,
    underscored: true,
    paranoid: false // We handle soft deletes manually
  }
);

// Associations defined in models/index.ts to avoid conflicts

export default Customer;
