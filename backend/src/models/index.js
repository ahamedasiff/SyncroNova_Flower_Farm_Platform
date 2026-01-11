import sequelize from "../config/database.js";
import Admin from "./admin.js";
import PickupLocation from "./pickupLocation.js";
import User from "./user.js";
import Product from "./product.js";
import Order from "./order.js";
import OrderItem from "./orderItem.js";
import Cart from "./cart.js";
import SubscriptionPlan from './subscriptionPlan.js';
import UserSubscription from './userSubscription.js';
import PaymentHistory from './paymentHistory.js';

// Define Associations (Relationships between tables)

// User - Cart (One to Many)
User.hasMany(Cart, { foreignKey: 'userId', as: 'cartItems' });
Cart.belongsTo(User, { foreignKey: 'userId' });

// Product - Cart (One to Many)
Product.hasMany(Cart, { foreignKey: 'productId', as: 'cartItems' });
Cart.belongsTo(Product, { foreignKey: 'productId' });

// User - Order (One to Many)
User.hasMany(Order, { foreignKey: 'userId', as: 'orders' });
Order.belongsTo(User, { foreignKey: 'userId' });

// Order - OrderItem (One to Many)
Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

// Product - OrderItem (One to Many)
Product.hasMany(OrderItem, { foreignKey: 'productId', as: 'orderItems' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

// PickupLocation - Order (One to Many)
PickupLocation.hasMany(Order, { foreignKey: 'pickupLocationId', as: 'orders' });
Order.belongsTo(PickupLocation, { foreignKey: 'pickupLocationId', as: 'pickupLocation' });

// User - UserSubscription (One to Many)
User.hasMany(UserSubscription, { foreignKey: 'userId', as: 'subscriptions' });
UserSubscription.belongsTo(User, { foreignKey: 'userId' });

// SubscriptionPlan - UserSubscription (One to Many)
SubscriptionPlan.hasMany(UserSubscription, { foreignKey: 'planId', as: 'userSubscriptions' });
UserSubscription.belongsTo(SubscriptionPlan, { foreignKey: 'planId', as: 'plan' });

// PickupLocation - UserSubscription (One to Many)
PickupLocation.hasMany(UserSubscription, { foreignKey: 'pickupLocationId', as: 'subscriptions' });
UserSubscription.belongsTo(PickupLocation, { foreignKey: 'pickupLocationId', as: 'pickupLocation' });

// UserSubscription - Order (One to Many)
UserSubscription.hasMany(Order, { foreignKey: 'subscriptionId', as: 'orders' });
Order.belongsTo(UserSubscription, { foreignKey: 'subscriptionId', as: 'subscription' });

// Order - PaymentHistory (One to Many)
Order.hasMany(PaymentHistory, { foreignKey: 'orderId', as: 'payments' });
PaymentHistory.belongsTo(Order, { foreignKey: 'orderId' });

// UserSubscription - PaymentHistory (One to Many)
UserSubscription.hasMany(PaymentHistory, { foreignKey: 'subscriptionId', as: 'payments' });
PaymentHistory.belongsTo(UserSubscription, { foreignKey: 'subscriptionId' });

// Synchronize all defined models with the database (Create tables if they do not exist)

const syncDatabase = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log("All models were synchronized successfully in the database.");
    } catch (error) {
        console.error("Error synchronizing models with the database:", error);
    }
}

export {
    sequelize,
    User,
    Product,
    Admin,
    PickupLocation,
    Cart,
    Order,
    OrderItem,
    SubscriptionPlan,
    UserSubscription,
    PaymentHistory,
    syncDatabase
}

export default {
  sequelize,
  Admin,
  User,
  Product,
  PickupLocation,
  Cart,
  Order,
  OrderItem,
  SubscriptionPlan,
  UserSubscription,
  PaymentHistory,
  syncDatabase
};
