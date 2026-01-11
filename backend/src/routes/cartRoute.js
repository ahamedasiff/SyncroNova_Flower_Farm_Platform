import express from 'express';
import {
  addToCart,
  getCart,
  updateCartItem,
  removeCartItem,
  clearCart
} from '../controllers/cartController.js';
import { authenticate } from '../middleware/auth.js';

const cartRouter = express.Router();

// All cart routes require authentication
cartRouter.post('/add', authenticate, addToCart);
cartRouter.get('/get', authenticate, getCart);
cartRouter.put('/update', authenticate, updateCartItem);
cartRouter.post('/remove', authenticate, removeCartItem);
cartRouter.post('/clear', authenticate, clearCart);

export default cartRouter;