# E-Commerce Management System

Backend API for an e-commerce management system built to showcase practical backend engineering skills with Node.js, Express, Sequelize, and PostgreSQL.

This project focuses on more than basic CRUD. It includes JWT authentication, role-based access control, request validation, transactional order handling, inventory-aware business logic, Swagger documentation, logging, and API tests.

## What This Project Demonstrates

- REST API design with Express
- relational data modeling with Sequelize and PostgreSQL
- JWT-based authentication and role-based authorization
- secure password handling with `bcrypt`
- request validation with `express-validator`
- transactional order and inventory logic
- centralized error handling and structured logging
- API documentation with Swagger/OpenAPI
- automated endpoint testing with Jest and Supertest

## What I Learned

This project helped me strengthen my understanding of how real backend systems need more than CRUD endpoints.

- designing API behavior around roles and ownership is just as important as building the endpoints themselves
- business logic often needs database transactions, especially when one action affects multiple resources like orders and inventory
- API security details matter a lot, such as preventing public role escalation and not trusting client-provided values blindly
- writing validators, centralized error handling, and consistent responses makes the API easier to debug and maintain
- Swagger and tests are valuable, but they need to stay aligned with the real implementation to be trustworthy
- seed data should reflect real application rules, not just populate tables

## Core Features

### Authentication And Authorization

- public registration for customer accounts
- login with JWT token generation
- protected routes using authentication middleware
- role-based access control for `admin`, `support`, and `customer`

### User Management

- create, read, update, and delete user records
- restricted management routes for privileged roles
- password hashing before persistence

### Product Management

- create, read, update, and delete products
- validation for IDs, pricing, and stock fields
- admin/support access for write operations

### Order Management

- create, read, update, and delete orders
- transaction-based stock updates
- customer ownership protection on order access

### Reliability And Observability

- centralized error responses
- Winston-based logging
- Swagger docs for API exploration

## Tech Stack

### Backend

- Node.js
- Express

### Database And ORM

- PostgreSQL
- Sequelize

### Security

- `bcrypt`
- `jsonwebtoken`
- `helmet`

### Validation And Documentation

- `express-validator`
- `swagger-jsdoc`
- `swagger-ui-express`

### Testing And Tooling

- Jest
- Supertest
- Winston

## Project Structure

```text
config/          database configuration
src/app.js       Express app setup
server.js        server bootstrap
src/controllers  request handlers and business logic
src/routes       API routes + Swagger annotations
src/models       Sequelize models
src/validators   request validation rules
src/middlewares  auth and error middleware
src/tests        API test suite
src/utils        logger, token, and response helpers
src/migrations   SQL seed/setup script
```

## API Access Model

- Public:
  `POST /auth/register`, `POST /auth/login`, `GET /health`, `GET /product/products`, `GET /product/products/:id`
- Customer:
  authenticated access to their own order operations
- Admin / Support:
  user management, product write operations, and broader order management

## Main API Areas

### Authentication

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`

### Users

- `GET /user/users`
- `GET /user/users/:id`
- `POST /user/users`
- `PUT /user/users/:id`
- `DELETE /user/users/:id`

### Products

- `GET /product/products`
- `GET /product/products/:id`
- `POST /product/products`
- `PUT /product/products/:id`
- `DELETE /product/products/:id`

### Orders

- `GET /order/orders`
- `GET /order/orders/:id`
- `POST /order/orders`
- `PUT /order/orders/:id`
- `DELETE /order/orders/:id`

Use Swagger as the source of truth for request and response details.

## Local Development Setup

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

Required values:

- `APP_PORT`
- `DB_HOST`
- `DB_NAME`
- `DB_USER`
- `DB_PASSWORD`
- `JWT_SECRET`

Optional values:

- `TOKEN_EXPIRATION`

The application validates required environment variables on startup and fails fast if any are missing.

4. Create the PostgreSQL database and run the seed script from src/migrations/seeder.sql.

The seed script:

- resets demo tables
- creates hashed demo users
- inserts demo products
- inserts historical orders with inventory values already adjusted for those orders

5. Start the server.

```bash
npm start
```

## Demo Accounts

All seeded demo accounts use:

- Password: `password123`

Examples:

- Admin: `admin1`
- Support: `support1`
- Customer: `user1`

## Available Scripts

- `npm start` starts the API server
- `npm test` runs the Jest test suite
- `npm run test:watch` runs tests in watch mode

## Local URLs

- API base URL: `http://localhost:3000`
- Swagger docs: `http://localhost:3000/api-docs`
- Health check: `http://localhost:3000/health`

## Testing

The project includes a Jest + Supertest suite covering authentication, users, products, and orders.

Current testing approach:

- endpoint-level request/response verification
- mocked model interactions for controller-focused API tests
- authorization and validation checks on key routes

Run tests with:

```bash
npm test
```

## License

This project is licensed under the [MIT License](LICENSE).
