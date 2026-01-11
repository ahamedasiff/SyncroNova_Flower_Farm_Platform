import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const PaymentHistory = sequelize.define('PaymentHistory', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  orderId: {
    type: DataTypes.UUID,
    field: 'order_id'
  },
  subscriptionId: {
    type: DataTypes.UUID,
    field: 'subscription_id'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false
  },
  currency: {
    type: DataTypes.STRING(3),
    defaultValue: 'AUD'
  },
  stripePaymentId: {
    type: DataTypes.STRING(255),
    field: 'stripe_payment_id'
  },
  paymentStatus: {
    type: DataTypes.STRING(50),
    field: 'payment_status'
  },
  paymentMethod: {
    type: DataTypes.STRING(50),
    field: 'payment_method'
  }
}, {
  tableName: 'payment_history',
  timestamps: true,
  underscored: true,
  createdAt: 'created_at',
  updatedAt: false
});

export default PaymentHistory;