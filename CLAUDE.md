# Product Management API - CLAUDE.md

This file provides guidance to Claude Code when working with this project.

## Project Overview

Product Management REST API built with Express.js, Node.js, and ES Modules.

- **Entry Point**: `src/index.js` (listens on port 3000)
- **App Factory**: `src/app.js` (exports Express app without listen)
- **Port**: Default 3000, configurable via `PORT` env var

## Architecture

```
src/
├── index.js                 # Server entry point
├── app.js                   # Express app factory
├── models/
│   └── product.js           # In-memory store with CRUD + validation
├── controllers/
│   └── productController.js # Request handlers (wrapped with catchAsync)
├── routes/
│   └── products.js          # REST routes
├── middleware/
│   ├── errorHandler.js      # Global error handler
│   └── catchAsync.js        # Async error wrapper
├── validators/
│   └── productValidator.js  # Custom validators (no external deps)
└── utils/
    └── uuid.js              # UUID v4 generator (Node 12 compatible)
```

## Product Schema

| Field | Type | Constraints |
|-------|------|-------------|
| id | string | UUID v4 (auto-generated) |
| name | string | required |
| sku | string | required, unique |
| description | string | optional |
| category | string | enum: electronics, clothing, food, books, other |
| price | number | positive, max 2 decimal places |
| stock | integer | non-negative |
| status | string | enum: active, inactive, discontinued (default: active) |
| createdAt | Date | auto-set on create |
| updatedAt | Date | auto-updated |
| archivedAt | Date | null by default, set on soft-delete |

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | /products | List products (with filters) |
| GET | /products/:id | Get single product |
| POST | /products | Create product |
| PATCH | /products/:id | Update product |
| DELETE | /products/:id | Soft-delete (archive) product |
| DELETE | /products/:id/restore | Restore archived product |

## Query Filters (GET /products)

- `category` - electronics|clothing|food|books|other
- `status` - active|inactive|discontinued
- `minPrice` - number
- `maxPrice` - number
- `inStock` - true|false
- `search` - case-insensitive partial match on name/description

## Response Envelope

All responses use `{ success, data, error }` format:

```json
// Success
{ "success": true, "data": [...] }

// Error
{ "success": false, "error": { "message": "...", "code": "...", "details": [...] } }
```

## Development

```bash
npm start      # Start server on port 3000
npm run dev    # Start with file watching (Node 18+)
```

## Testing

No test suite configured yet. Manual testing via:

```bash
PORT=3010 node src/index.js
```

## Key Patterns

- **ES Modules**: `"type": "module"` in package.json
- **Async handlers**: Wrapped with `catchAsync` middleware
- **Validation**: Custom validators in `src/validators/`
- **Error handling**: Centralized in `src/middleware/errorHandler.js`
- **In-memory store**: `ProductStore` class with Map-based storage
- **Soft-delete**: Archive/restore instead of permanent deletion

## Node.js Version

Developed with Node.js 12.22.9 (uses custom UUID generator for compatibility).


# Product Management API — Claude Instructions

## Project overview
REST API for an internal product catalogue. Built with Express.js, Node.js v20,
and ES Modules (import/export). In-memory storage only — no database.

## Build and run commands
- Install:  npm install
- Start:    npm start          (port 3000)
- Test:     npm test
- Coverage: npm run test:coverage
- Lint:     npx @redocly/cli lint docs/openapi.yaml

## Folder structure
src/
  index.js          Express entry point (listen only)
  app.js            Express factory (exported, no listen)
  models/           In-memory data store
  controllers/      Request handlers
  routes/           Express routers
  middleware/       catchAsync, errorHandler
  validators/       express-validator chains
docs/
  openapi.yaml      OpenAPI 3.1 spec
tests/
  *.test.js         node:test + supertest

## Response envelope — never deviate from this shape
Success:  { success: true,  data: <payload> }
Error:    { success: false, error: <message> }

## Product schema fields
id, name, sku, description, category, price, stock, status, createdAt, archivedAt
- category enum: electronics | clothing | food | books | other
- status enum:   active | inactive | discontinued
- archivedAt: null means not archived (soft-delete pattern)

## Coding conventions
- ES Modules only: use import/export, never require()
- Async handlers wrapped with catchAsync (src/middleware/catchAsync.js)
- Validators live in src/validators/ — never inline in routes
- HTTP status codes: 200 OK, 201 Created, 204 No Content,
  400 Bad Request, 404 Not Found, 409 Conflict, 422 Unprocessable Entity
- Use uuid v4 for all generated IDs

## Git conventions
- Branch names:   feature/<desc> or fix/<desc>
- Commit prefix:  feat: | fix: | test: | docs: | refactor: | chore:
- Merge strategy: --no-ff to preserve branch history
- Never push directly to main

## Testing conventions
- Framework: node:test + node:assert/strict (Node.js v20 built-in)
- HTTP tests: supertest against src/app.js (not src/index.js)
- Reset store with productModel.clearAll() in beforeEach
- Coverage target: > 85% for files in src/

## Additional instructions
@docs/openapi.yaml   (OpenAPI spec — use as reference for endpoint shapes)