import { v4 as uuidv4 } from '../utils/uuid.js';

const VALID_CATEGORIES = ['electronics', 'clothing', 'food', 'books', 'other'];
const VALID_STATUSES = ['active', 'inactive', 'discontinued'];

class ProductStore {
  constructor() {
    this.products = new Map();
  }

  validateProduct(data, isUpdate = false) {
    const errors = [];

    if (!isUpdate) {
      if (!data.name || typeof data.name !== 'string' || data.name.trim() === '') {
        errors.push('name is required and must be a non-empty string');
      }
      if (!data.sku || typeof data.sku !== 'string' || data.sku.trim() === '') {
        errors.push('sku is required and must be a non-empty string');
      }
    } else {
      if (data.name !== undefined && (typeof data.name !== 'string' || data.name.trim() === '')) {
        errors.push('name must be a non-empty string');
      }
      if (data.sku !== undefined && (typeof data.sku !== 'string' || data.sku.trim() === '')) {
        errors.push('sku must be a non-empty string');
      }
    }

    if (data.sku !== undefined) {
      const existingProduct = this.findBySku(data.sku);
      if (existingProduct && (!isUpdate || existingProduct.id !== data.id)) {
        errors.push('sku must be unique');
      }
    }

    if (data.category !== undefined && !VALID_CATEGORIES.includes(data.category)) {
      errors.push(`category must be one of: ${VALID_CATEGORIES.join(', ')}`);
    }

    if (data.price !== undefined) {
      if (typeof data.price !== 'number' || data.price <= 0) {
        errors.push('price must be a positive number');
      } else if (!Number.isInteger(data.price * 100)) {
        errors.push('price must have at most 2 decimal places');
      }
    }

    if (data.stock !== undefined) {
      if (!Number.isInteger(data.stock) || data.stock < 0) {
        errors.push('stock must be a non-negative integer');
      }
    }

    if (data.status !== undefined && !VALID_STATUSES.includes(data.status)) {
      errors.push(`status must be one of: ${VALID_STATUSES.join(', ')}`);
    }

    return errors;
  }

  findAll(filters = {}) {
    let results = Array.from(this.products.values());

    // Exclude archived products by default
    results = results.filter(p => p.archivedAt === null || p.archivedAt === undefined);

    if (filters.category) {
      results = results.filter(p => p.category === filters.category);
    }
    if (filters.status) {
      results = results.filter(p => p.status === filters.status);
    }
    if (filters.minPrice !== undefined) {
      results = results.filter(p => p.price >= filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      results = results.filter(p => p.price <= filters.maxPrice);
    }
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      results = results.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.sku.toLowerCase().includes(searchLower) ||
        (p.description && p.description.toLowerCase().includes(searchLower))
      );
    }
    if (filters.inStock === 'true') {
      results = results.filter(p => p.stock > 0);
    } else if (filters.inStock === 'false') {
      results = results.filter(p => p.stock === 0);
    }

    return results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  findById(id) {
    const product = this.products.get(id) || null;
    if (product && (product.archivedAt === null || product.archivedAt === undefined)) {
      return product;
    }
    return null;
  }

  findBySku(sku) {
    const product = Array.from(this.products.values()).find(p => p.sku === sku) || null;
    if (product && (product.archivedAt === null || product.archivedAt === undefined)) {
      return product;
    }
    return null;
  }

  create(data) {
    const errors = this.validateProduct(data);
    if (errors.length > 0) {
      const error = new Error('Validation failed');
      error.errors = errors;
      error.statusCode = 400;
      throw error;
    }

    const now = new Date();
    const product = {
      id: uuidv4(),
      name: data.name.trim(),
      sku: data.sku.trim(),
      description: data.description ? data.description.trim() : '',
      category: data.category || 'other',
      price: Number(data.price.toFixed(2)),
      stock: data.stock || 0,
      status: data.status || 'active',
      createdAt: now,
      updatedAt: now,
      archivedAt: null,
    };

    this.products.set(product.id, product);
    return product;
  }

  update(id, patch) {
    const existing = this.products.get(id);
    if (!existing || existing.archivedAt !== null && existing.archivedAt !== undefined) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }

    const updateData = { ...existing, ...patch, id };
    const errors = this.validateProduct(updateData, true);
    if (errors.length > 0) {
      const error = new Error('Validation failed');
      error.errors = errors;
      error.statusCode = 400;
      throw error;
    }

    const updated = {
      ...existing,
      name: patch.name !== undefined ? patch.name.trim() : existing.name,
      sku: patch.sku !== undefined ? patch.sku.trim() : existing.sku,
      description: patch.description !== undefined ? patch.description.trim() : existing.description,
      category: patch.category !== undefined ? patch.category : existing.category,
      price: patch.price !== undefined ? Number(patch.price.toFixed(2)) : existing.price,
      stock: patch.stock !== undefined ? patch.stock : existing.stock,
      status: patch.status !== undefined ? patch.status : existing.status,
      updatedAt: new Date(),
    };

    this.products.set(id, updated);
    return updated;
  }

  delete(id) {
    const existing = this.products.get(id);
    if (!existing || existing.archivedAt !== null && existing.archivedAt !== undefined) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }
    existing.archivedAt = new Date();
    existing.updatedAt = new Date();
    this.products.set(id, existing);
    return true;
  }

  restore(id) {
    const existing = this.products.get(id);
    if (!existing) {
      const error = new Error('Product not found');
      error.statusCode = 404;
      throw error;
    }
    if (existing.archivedAt === null || existing.archivedAt === undefined) {
      const error = new Error('Product is not archived');
      error.statusCode = 400;
      throw error;
    }
    existing.archivedAt = null;
    existing.updatedAt = new Date();
    this.products.set(id, existing);
    return true;
  }
}

export const productStore = new ProductStore();
export { VALID_CATEGORIES, VALID_STATUSES };