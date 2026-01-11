import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const UserSubscription = sequelize.define('UserSubscription', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'user_id'
  },
  planId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'plan_id'
  },
  status: {
    type: DataTypes.ENUM('active', 'paused', 'cancelled', 'expired'),
    defaultValue: 'active'
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    field: 'start_date'
  },
  nextDeliveryDate: {
    type: DataTypes.DATEONLY,
    field: 'next_delivery_date'
  },
  endDate: {
    type: DataTypes.DATEONLY,
    field: 'end_date'
  },
  stripeSubscriptionId: {
    type: DataTypes.STRING(255),
    field: 'stripe_subscription_id'
  },
  pickupLocationId: {
    type: DataTypes.UUID,
    field: 'pickup_location_id',
    comment: 'Selected pickup location for subscription deliveries'
  }
}, {
  tableName: 'user_subscriptions',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

export default UserSubscription;
