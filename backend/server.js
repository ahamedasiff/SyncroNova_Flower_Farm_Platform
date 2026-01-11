import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import helmet from 'helmet';
import { syncDatabase } from './src/models/index.js';
import connectCloudinary from './src/config/cloudinary.js'

// Import routes
import userRouter from './src/routes/userRoute.js';
import productRouter from './src/routes/productRoute.js';
import pickupLocationRouter from './src/routes/pickupLocationRoute.js';
import cartRouter from './src/routes/cartRoute.js';
import orderRouter from './src/routes/orderRoute.js';
import subscriptionRouter from './src/routes/subscriptionRoute.js';

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(helmet());
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));

// API Routes
app.use('/api/user', userRouter);
app.use('/api/product', productRouter);
app.use('/api/pickup-location', pickupLocationRouter);
app.use('/api/cart', cartRouter);
app.use('/api/order', orderRouter);
app.use('/api/subscription', subscriptionRouter);

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Flower Farm API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// Root route
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Welcome to Flower Farm API',
    version: '1.0.0',
    endpoints: {
      users: '/api/user',
      products: '/api/product',
      pickupLocations: '/api/pickup-location',
      cart: '/api/cart',
      orders: '/api/order',
      subscriptions: '/api/subscription',
      health: '/health'
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  
  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 5MB.'
    });
  }
  
  if (err.message && err.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }

  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

//start server 
const startServer = async () => {
  try {
    // Sync Database 
    await syncDatabase();

    app.listen(PORT, () =>{
      console.log('=================================');
      console.log('🌸 Flower Farm API Server');
      console.log('=================================');
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 Health check: http://localhost:${PORT}/health`);
      console.log(`🌐 API Base URL: http://localhost:${PORT}/`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('=================================');
    })

  } catch (error) {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
  }
}


// const startServer = () => {
//   app.listen(PORT, () => {
//     console.log(`Server is running on port ${PORT}`)
//     console.log(`Health check at: http://localhost:${PORT}/health`)
//   })
// }

connectCloudinary()
startServer()


// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err);
  process.exit(1);
});