import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const SubscriptionPlan = sequelize.define('SubscriptionPlan', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  frequency: {
    type: DataTypes.ENUM('weekly', 'biweekly', 'monthly', 'quarterly'),
    allowNull: false
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  discountPercentage: {
    type: DataTypes.DECIMAL(5, 2),
    defaultValue: 0,
    field: 'discount_percentage'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  availablePickupLocations: {
    type: DataTypes.JSONB,
    defaultValue: [],
    field: 'available_pickup_locations',
    comment: 'Array of pickup location IDs available for this subscription plan',
    get() {
      const rawValue = this.getDataValue('availablePickupLocations');
      return rawValue || [];
    }
  },
  features: {
    type: DataTypes.JSONB,
    defaultValue: [],
    field: 'features',
    comment: 'Array of feature strings to display on the subscription page',
    get() {
      const rawValue = this.getDataValue('features');
      return rawValue || [];
    }
  },
  isPopular: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_popular',
    comment: 'Mark plan as "Most Popular" for highlighting on subscription page'
  }
}, {
  tableName: 'subscription_plans',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default SubscriptionPlan;
