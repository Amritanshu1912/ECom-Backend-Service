# E-Commerce Management System

Backend API for an e-commerce management system built with Node.js, Express, Sequelize, and PostgreSQL.

## Highlights

- JWT-based authentication and role-based authorization
- CRUD APIs for users, products, and orders
- request validation with `express-validator`
- Swagger/OpenAPI documentation
- Winston-based logging and centralized error handling
- Jest + Supertest test suite
- inventory-aware order flow with server-side order total calculation

## Tech Stack

- Node.js
- Express
- PostgreSQL
- Sequelize
- bcrypt
- jsonwebtoken
- Swagger (`swagger-jsdoc`, `swagger-ui-express`)
- Winston
- Jest
- Supertest

## Project Structure

```text
config/          database configuration
src/app.js       Express app setup
server.js        server bootstrap
src/controllers  request handlers
src/routes       API routes + Swagger annotations
src/models       Sequelize models
src/validators   request validation
src/middlewares  auth and error middleware
src/tests        API tests
src/utils        logger, token, and response helpers
src/migrations   SQL seed/setup script
```

## Setup

1. Clone the repository.

```bash
git clone https://github.com/Amritanshu1912/E-Commerce-Management.git
cd E-Commerce-Management
```

2. Install dependencies.

```bash
npm install
```

3. Configure environment variables in `.env`.

Expected values:

- `APP_PORT`
- `DB_HOST`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`
- optional: `TOKEN_EXPIRATION`

The app now validates the required database and auth environment variables on startup and fails fast if any are missing.

4. Create the PostgreSQL database and seed it using `src/migrations/seeder.sql`.

The seed script resets the demo tables, creates hashed demo users, and uses
`password123` for the seeded accounts.

5. Start the server.

```bash
npm start
```

## Available Scripts

- `npm start` starts the API server
- `npm test` runs the Jest test suite
- `npm run test:watch` runs tests in watch mode

## Local URLs

- API base URL: `http://localhost:3000`
- Swagger docs: `http://localhost:3000/api-docs`
- Health check: `http://localhost:3000/health`

## Main API Areas

Authentication:

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`

Public registration creates `customer` accounts only.

Users:

- `GET /user/users`
- `GET /user/users/:id`
- `POST /user/users`
- `PUT /user/users/:id`
- `DELETE /user/users/:id`

Products:

- `GET /product/products`
- `GET /product/products/:id`
- `POST /product/products`
- `PUT /product/products/:id`
- `DELETE /product/products/:id`

Orders:

- `GET /order/orders`
- `GET /order/orders/:id`
- `POST /order/orders`
- `PUT /order/orders/:id`
- `DELETE /order/orders/:id`

Use the Swagger docs as the source of truth for request and response formats.

## Notes

- Product creation and updates require `total_units`.
- Order totals are calculated server-side from product price and quantity.
- Order create/update/delete now adjust product inventory.
- Some follow-up improvements are tracked in `PROJECT_REVIEW.md`.

## License

This project is licensed under the [MIT License](LICENSE).
