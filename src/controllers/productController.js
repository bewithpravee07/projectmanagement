import { productStore } from '../models/product.js';

function createResponse(success, data = null, error = null, statusCode = 200) {
  const response = { success };
  if (data !== null) response.data = data;
  if (error !== null) response.error = error;
  return { response, statusCode };
}

export async function getAllProducts(req, res, next) {
  try {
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
  } catch (err) {
    next(err);
  }
}

export async function getProductById(req, res, next) {
  try {
    const { id } = req.params;
    const product = productStore.findById(id);

    if (!product) {
      const { response, statusCode } = createResponse(false, null, { message: 'Product not found', code: 'NOT_FOUND' }, 404);
      return res.status(statusCode).json(response);
    }

    const { response, statusCode } = createResponse(true, product);
    res.status(statusCode).json(response);
  } catch (err) {
    next(err);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = productStore.create(req.body);
    const { response, statusCode } = createResponse(true, product, null, 201);
    res.status(statusCode).json(response);
  } catch (err) {
    next(err);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const product = productStore.update(id, req.body);
    const { response, statusCode } = createResponse(true, product);
    res.status(statusCode).json(response);
  } catch (err) {
    next(err);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;
    productStore.delete(id);
    const { response, statusCode } = createResponse(true, { message: 'Product deleted successfully' });
    res.status(statusCode).json(response);
  } catch (err) {
    next(err);
  }
}