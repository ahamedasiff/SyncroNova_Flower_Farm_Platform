import { DataTypes } from 'sequelize';
import sequelize from '../config/database.js';

const Cart = sequelize.define('Cart', {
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
  productId: {
    type: DataTypes.UUID,
    allowNull: false,
    field: 'product_id'
  },
  quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1
  },
  selectedSize: {
    type: DataTypes.STRING(50),
    field: 'selected_size',
    comment: 'Size selected for bouquets (Small, Medium, Large). Null for stems/bunches'
  }
}, {
  tableName: 'cart_items',
  timestamps: true,
  underscored: true,
  createdAt: 'added_at',
  updatedAt: 'updated_at'
});

export default Cart;