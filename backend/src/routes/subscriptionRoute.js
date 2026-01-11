import express from 'express';
import {
  addSubscriptionPlan,
  listSubscriptionPlans,
  listAllSubscriptionPlans,
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  subscribe,
  getUserSubscriptions,
  updateSubscription,
  pauseSubscription,
  resumeSubscription,
  cancelSubscription,
  getAllSubscriptions
} from '../controllers/subscriptionController.js';
import { authenticate } from '../middleware/auth.js';

const subscriptionRouter = express.Router();

// Public routes
subscriptionRouter.get('/plans', listSubscriptionPlans);

// User protected routes
subscriptionRouter.post('/subscribe', authenticate, subscribe);
subscriptionRouter.get('/user-subscriptions', authenticate, getUserSubscriptions);
subscriptionRouter.put('/update', authenticate, updateSubscription);
subscriptionRouter.post('/pause', authenticate, pauseSubscription);
subscriptionRouter.post('/resume', authenticate, resumeSubscription);
subscriptionRouter.post('/cancel', authenticate, cancelSubscription);

// Admin routes (without auth for testing)
subscriptionRouter.post('/plan/add', addSubscriptionPlan);
subscriptionRouter.get('/plan/list-all', listAllSubscriptionPlans);
subscriptionRouter.put('/plan/update', updateSubscriptionPlan);
subscriptionRouter.delete('/plan/delete/:id', deleteSubscriptionPlan);
subscriptionRouter.get('/all', getAllSubscriptions);

export default subscriptionRouter;
