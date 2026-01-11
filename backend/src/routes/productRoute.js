import express from 'express';
import {
  addProduct,
  listProducts,
  listAllProducts,
  singleProduct,
  updateProduct,
  removeProduct,
  getExpiredProducts,
  updateStock
} from '../controllers/productController.js';
import upload from '../middleware/multer.js';

const productRouter = express.Router();

// Public routes
productRouter.get('/list', listProducts);
productRouter.get('/single/:productId', singleProduct);

//Admin Route
productRouter.post(
    '/add',
    upload.fields([
        {name: 'image1', maxCount : 1},
        {name: 'image2', maxCount : 1},
        {name: 'image3', maxCount : 1},
        {name: 'image4', maxCount : 1}
    ]),
    addProduct
)

productRouter.put(
    '/update/:id',
    upload.fields([
        {name: 'image1', maxCount : 1},
        {name: 'image2', maxCount : 1},
        {name: 'image3', maxCount : 1},
        {name: 'image4', maxCount : 1}
    ]),
    updateProduct
)

productRouter.post('/remove/:id', removeProduct);
productRouter.get('/list-all', listAllProducts);
productRouter.get('/expired', getExpiredProducts);
productRouter.post('/update-stock/:id', updateStock);

export default productRouter;