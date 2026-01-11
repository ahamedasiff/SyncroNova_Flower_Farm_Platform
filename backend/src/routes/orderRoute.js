import express from 'express';
import {
  createOrder,
  getUserOrders,
  getSingleOrder,
  getAllOrders,
  updateOrderStatus,
  cancelOrder
} from '../controllers/orderController.js';
import { authenticate, optionalAuthenticate } from '../middleware/auth.js';

const orderRouter = express.Router();

// User protected routes (create allows guest orders)
orderRouter.post('/create', optionalAuthenticate, createOrder);
orderRouter.get('/user-orders', authenticate, getUserOrders);
orderRouter.get('/single/:orderId', authenticate, getSingleOrder);
orderRouter.post('/cancel', authenticate, cancelOrder);

// Admin routes (without auth for testing)
orderRouter.get('/all', getAllOrders);
orderRouter.post('/update-status', updateOrderStatus);

export default orderRouter;