const VALID_CATEGORIES = ['electronics', 'clothing', 'food', 'books', 'other'];
const VALID_STATUSES = ['active', 'inactive', 'discontinued'];

function createError(message) {
  const error = new Error('Validation failed');
  error.errors = [message];
  error.statusCode = 400;
  return error;
}

function validateBody(req, res, next) {
  if (!req.body || typeof req.body !== 'object') {
    return next(createError('Request body must be a valid JSON object'));
  }
  next();
}

function checkString(value, fieldName, required = false) {
  if (value === undefined || value === null || value === '') {
    if (required) return `${fieldName} is required`;
    return null;
  }
  if (typeof value !== 'string') return `${fieldName} must be a string`;
  if (value.trim() === '') return `${fieldName} cannot be empty`;
  return null;
}

function checkNumber(value, fieldName, required = false, options = {}) {
  if (value === undefined || value === null) {
    if (required) return `${fieldName} is required`;
    return null;
  }
  if (typeof value !== 'number' || isNaN(value)) return `${fieldName} must be a number`;
  if (options.gt !== undefined && value <= options.gt) return `${fieldName} must be greater than ${options.gt}`;
  if (options.min !== undefined && value < options.min) return `${fieldName} must be at least ${options.min}`;
  if (options.custom) {
    const customError = options.custom(value);
    if (customError) return customError;
  }
  return null;
}

function checkInteger(value, fieldName, required = false, options = {}) {
  if (value === undefined || value === null) {
    if (required) return `${fieldName} is required`;
    return null;
  }
  if (!Number.isInteger(value)) return `${fieldName} must be an integer`;
  if (options.min !== undefined && value < options.min) return `${fieldName} must be at least ${options.min}`;
  return null;
}

function checkEnum(value, fieldName, enumValues, required = false) {
  if (value === undefined || value === null || value === '') {
    if (required) return `${fieldName} is required`;
    return null;
  }
  if (!enumValues.includes(value)) return `${fieldName} must be one of: ${enumValues.join(', ')}`;
  return null;
}

function checkUUID(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    return `${fieldName} is required`;
  }
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(value)) return `${fieldName} must be a valid UUID`;
  return null;
}

function validateCreate(req, res, next) {
  const errors = [];
  const body = req.body;

  const nameErr = checkString(body.name, 'name', true);
  if (nameErr) errors.push(nameErr);

  const skuErr = checkString(body.sku, 'sku', true);
  if (skuErr) errors.push(skuErr);

  const descErr = checkString(body.description, 'description');
  if (descErr) errors.push(descErr);

  const catErr = checkEnum(body.category, 'category', VALID_CATEGORIES);
  if (catErr) errors.push(catErr);

  const priceErr = checkNumber(body.price, 'price', true, {
    gt: 0,
    custom: v => !Number.isInteger(v * 100) ? 'price must have at most 2 decimal places' : null
  });
  if (priceErr) errors.push(priceErr);

  const stockErr = checkInteger(body.stock, 'stock', false, { min: 0 });
  if (stockErr) errors.push(stockErr);

  const statusErr = checkEnum(body.status, 'status', VALID_STATUSES);
  if (statusErr) errors.push(statusErr);

  if (errors.length > 0) {
    const e = new Error('Validation failed');
    e.errors = errors;
    e.statusCode = 400;
    return next(e);
  }
  next();
}

function validateUpdate(req, res, next) {
  const errors = [];

  const idErr = checkUUID(req.params.id, 'id');
  if (idErr) errors.push(idErr);

  const body = req.body;

  const nameErr = checkString(body.name, 'name');
  if (nameErr) errors.push(nameErr);

  const skuErr = checkString(body.sku, 'sku');
  if (skuErr) errors.push(skuErr);

  const descErr = checkString(body.description, 'description');
  if (descErr) errors.push(descErr);

  const catErr = checkEnum(body.category, 'category', VALID_CATEGORIES);
  if (catErr) errors.push(catErr);

  const priceErr = checkNumber(body.price, 'price', false, {
    gt: 0,
    custom: v => !Number.isInteger(v * 100) ? 'price must have at most 2 decimal places' : null
  });
  if (priceErr) errors.push(priceErr);

  const stockErr = checkInteger(body.stock, 'stock', false, { min: 0 });
  if (stockErr) errors.push(stockErr);

  const statusErr = checkEnum(body.status, 'status', VALID_STATUSES);
  if (statusErr) errors.push(statusErr);

  if (errors.length > 0) {
    const e = new Error('Validation failed');
    e.errors = errors;
    e.statusCode = 400;
    return next(e);
  }
  next();
}

function validateFilters(req, res, next) {
  const errors = [];
  const query = req.query;

  const catErr = checkEnum(query.category, 'category', VALID_CATEGORIES);
  if (catErr) errors.push(catErr);

  const statusErr = checkEnum(query.status, 'status', VALID_STATUSES);
  if (statusErr) errors.push(statusErr);

  const minPriceErr = checkNumber(query.minPrice, 'minPrice', false, { min: 0 });
  if (minPriceErr) errors.push(minPriceErr);

  const maxPriceErr = checkNumber(query.maxPrice, 'maxPrice', false, { min: 0 });
  if (maxPriceErr) errors.push(maxPriceErr);

  const inStockErr = checkEnum(query.inStock, 'inStock', ['true', 'false']);
  if (inStockErr) errors.push(inStockErr);

  const searchErr = checkString(query.search, 'search');
  if (searchErr) errors.push(searchErr);

  if (errors.length > 0) {
    const e = new Error('Validation failed');
    e.errors = errors;
    e.statusCode = 400;
    return next(e);
  }
  next();
}

export { validateCreate, validateUpdate, validateFilters };