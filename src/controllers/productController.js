import { productStore } from '../models/product.js';
import { catchAsync } from '../middleware/catchAsync.js';

function createResponse(success, data = null, error = null, statusCode = 200) {
  const response = { success };
  if (data !== null) response.data = data;
  if (error !== null) response.error = error;
  return { response, statusCode };
}

async function getAllProducts(req, res) {
  const filters = {
    category: req.query.category,
    status: req.query.status,
    minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
    maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
    search: req.query.search,
    inStock: req.query.inStock,
  };

  const products = productStore.findAll(filters);
  const { response, statusCode } = createResponse(true, products);
  res.status(statusCode).json(response);
}

async function getProductById(req, res) {
  const { id } = req.params;
  const product = productStore.findById(id);

  if (!product) {
    const { response, statusCode } = createResponse(false, null, { message: 'Product not found', code: 'NOT_FOUND' }, 404);
    return res.status(statusCode).json(response);
  }

  const { response, statusCode } = createResponse(true, product);
  res.status(statusCode).json(response);
}

async function createProduct(req, res) {
  const product = productStore.create(req.body);
  const { response, statusCode } = createResponse(true, product, null, 201);
  res.status(statusCode).json(response);
}

async function updateProduct(req, res) {
  const { id } = req.params;
  const product = productStore.update(id, req.body);
  const { response, statusCode } = createResponse(true, product);
  res.status(statusCode).json(response);
}

async function deleteProduct(req, res) {
  const { id } = req.params;
  productStore.delete(id);
  const { response, statusCode } = createResponse(true, { message: 'Product archived successfully' });
  res.status(statusCode).json(response);
}

async function restoreProduct(req, res) {
  const { id } = req.params;
  productStore.restore(id);
  const { response, statusCode } = createResponse(true, { message: 'Product restored successfully' });
  res.status(statusCode).json(response);
}

export const getAllProductsHandler = catchAsync(getAllProducts);
export const getProductByIdHandler = catchAsync(getProductById);
export const createProductHandler = catchAsync(createProduct);
export const updateProductHandler = catchAsync(updateProduct);
export const deleteProductHandler = catchAsync(deleteProduct);
export const restoreProductHandler = catchAsync(restoreProduct);