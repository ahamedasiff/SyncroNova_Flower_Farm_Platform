import express from 'express';
import {
  addPickupLocation,
  listPickupLocations,
  listAllPickupLocations,
  singlePickupLocation,
  updatePickupLocation,
  removePickupLocation
} from '../controllers/pickupLocationController.js';

const pickupLocationRouter = express.Router();

// Public routes
pickupLocationRouter.get('/list', listPickupLocations);
pickupLocationRouter.get('/single/:id', singlePickupLocation); 

// Admin routes (without auth for testing)
pickupLocationRouter.post('/add', addPickupLocation);
pickupLocationRouter.post('/update/:id', updatePickupLocation); //test
pickupLocationRouter.post('/remove/:id', removePickupLocation); // test
pickupLocationRouter.get('/list-all', listAllPickupLocations); //test

export default pickupLocationRouter;