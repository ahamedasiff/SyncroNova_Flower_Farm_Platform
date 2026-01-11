import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    field: 'user_id'
  },
  subscriptionId: {
    type: DataTypes.UUID,
    field: 'subscription_id'
  },
  orderNumber: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: true,
    field: 'order_number'
  },
  status: {
    type: DataTypes.ENUM('pending', 'processing', 'ready_for_pickup', 'completed', 'cancelled'),
    defaultValue: 'pending'
  },
  orderType: {
    type: DataTypes.ENUM('retail', 'wholesale', 'subscription'),
    allowNull: false,
    field: 'order_type'
  },
  totalAmount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    field: 'total_amount'
  },
  gstAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'gst_amount'
  },
  discountAmount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    field: 'discount_amount'
  },
  stripePaymentIntentId: {
    type: DataTypes.STRING(255),
    field: 'stripe_payment_intent_id'
  },
  // Pickup details (for all order types - retail, wholesale, subscription)
  pickupLocationId: {
    type: DataTypes.UUID,
    field: 'pickup_location_id'
  },
  pickupDate: {
    type: DataTypes.DATEONLY,
    field: 'pickup_date'
  },
  pickupTime: {
    type: DataTypes.STRING(20),
    field: 'pickup_time',
    comment: 'Pickup time - retail: location hours, wholesale: from scheduled slots (e.g., "09:00-11:00")'
  },
  deliveryNotes: {
    type: DataTypes.TEXT,
    field: 'delivery_notes'
  },
  isGuestOrder: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    field: 'is_guest_order'
  },
  guestEmail: {
    type: DataTypes.STRING(255),
    field: 'guest_email'
  },
  guestName: {
    type: DataTypes.STRING(255),
    field: 'guest_name'
  },
  guestPhone: {
    type: DataTypes.STRING(50),
    field: 'guest_phone'
  },
  orderedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'ordered_at'
  },
  readyAt: {
    type: DataTypes.DATE,
    field: 'ready_at',
    comment: 'When order is ready for pickup'
  },
  completedAt: {
    type: DataTypes.DATE,
    field: 'completed_at',
    comment: 'When order was picked up'
  }
}, {
  tableName: 'orders',
  timestamps: false
});

export default Order;