import { Router } from 'express';
import {
  getAllProductsHandler,
  getProductByIdHandler,
  createProductHandler,
  updateProductHandler,
  deleteProductHandler,
  restoreProductHandler,
} from '../controllers/productController.js';
import { validateCreate, validateUpdate, validateFilters } from '../validators/productValidator.js';

const router = Router();

router.get('/', validateFilters, getAllProductsHandler);
router.get('/:id', getProductByIdHandler);
router.post('/', validateCreate, createProductHandler);
router.patch('/:id', validateUpdate, updateProductHandler);
router.delete('/:id', deleteProductHandler);
router.delete('/:id/restore', restoreProductHandler);

export default router;