import express from 'express'
import {
  register,
  login,
  getProfile,
  updateProfile
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const userRouter = express.Router()

//Public Routes
userRouter.post('/register', register)
userRouter.post('/login', login)

// Protected routes
userRouter.get('/profile', authenticate, getProfile);
userRouter.put('/profile', authenticate, updateProfile);

export default userRouter;