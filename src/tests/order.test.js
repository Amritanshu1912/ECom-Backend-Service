/* eslint-disable no-undef */
jest.mock("../models/users");
jest.mock("../models/products");
jest.mock("../models/orders");
jest.mock("../utils/logger");

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const users = require("../models/users");
const products = require("../models/products");
const orders = require("../models/orders");

const createToken = (role = "admin", userId = 1) =>
	jwt.sign({ userId, role }, process.env.JWT_SECRET);

describe("Order APIs", () => {
	beforeEach(() => {
		jest.clearAllMocks();
		orders.sequelize.transaction.mockImplementation(async (callback) =>
			callback({
				LOCK: {
					UPDATE: "UPDATE",
				},
			})
		);
	});

	describe("GET /order/orders", () => {
		it("should return all orders", async () => {
			orders.findAll.mockResolvedValue([{ order_id: 1, quantity: 2 }]);

			const response = await request(app)
				.get("/order/orders")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(Array.isArray(response.body.data)).toBe(true);
		});
	});

	describe("GET /order/orders/:id", () => {
		it("should return a specific order for admin", async () => {
			orders.findByPk.mockResolvedValue({
				order_id: 1,
				customer_id: 2,
				quantity: 2,
			});

			const response = await request(app)
				.get("/order/orders/1")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.order_id).toBe(1);
		});

		it("should allow a customer to view their own order", async () => {
			orders.findByPk.mockResolvedValue({
				order_id: 1,
				customer_id: 7,
				quantity: 2,
			});

			const response = await request(app)
				.get("/order/orders/1")
				.set("Authorization", `Bearer ${createToken("customer", 7)}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
		});

		it("should return 403 when a customer reads another customer's order", async () => {
			orders.findByPk.mockResolvedValue({
				order_id: 1,
				customer_id: 9,
				quantity: 2,
			});

			const response = await request(app)
				.get("/order/orders/1")
				.set("Authorization", `Bearer ${createToken("customer", 7)}`);

			expect(response.status).toBe(403);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Forbidden: Access denied");
		});

		it("should return 401 if no token is provided", async () => {
			const response = await request(app).get("/order/orders/1");

			expect(response.status).toBe(401);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe(
				"Unauthorized: No token provided"
			);
		});

		it("should return 404 if order not found", async () => {
			orders.findByPk.mockResolvedValue(null);

			const response = await request(app)
				.get("/order/orders/999")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Order not found");
		});
	});

	describe("POST /order/orders", () => {
		it("should create a new order for a customer using the token user id", async () => {
			users.findByPk.mockResolvedValue({ user_id: 1 });
			const product = {
				product_id: 1,
				price: 10,
				total_units: 50,
				update: jest.fn(async (values) => Object.assign(product, values)),
			};
			products.findByPk.mockResolvedValue(product);
			orders.create.mockResolvedValue({
				order_id: 1,
				customer_id: 1,
				product_id: 1,
				quantity: 10,
				total_amount: 100,
				order_date: "2022-01-01",
			});

			const response = await request(app)
				.post("/order/orders")
				.set("Authorization", `Bearer ${createToken("customer", 1)}`)
				.send({
					customer_id: 999,
					product_id: 1,
					quantity: 10,
					order_date: "2022-01-01",
				});

			expect(response.status).toBe(201);
			expect(response.body.success).toBe(true);
			expect(response.body.data.customer_id).toBe(1);
			expect(response.body.data.total_amount).toBe(100);
		});

		it("should allow admin to create an order for another customer", async () => {
			users.findByPk.mockResolvedValue({ user_id: 22 });
			const product = {
				product_id: 1,
				price: 10,
				total_units: 50,
				update: jest.fn(async (values) => Object.assign(product, values)),
			};
			products.findByPk.mockResolvedValue(product);
			orders.create.mockResolvedValue({
				order_id: 2,
				customer_id: 22,
				product_id: 1,
				quantity: 2,
				total_amount: 20,
				order_date: "2022-01-02",
			});

			const response = await request(app)
				.post("/order/orders")
				.set("Authorization", `Bearer ${createToken("admin", 1)}`)
				.send({
					customer_id: 22,
					product_id: 1,
					quantity: 2,
					order_date: "2022-01-02",
				});

			expect(response.status).toBe(201);
			expect(response.body.success).toBe(true);
			expect(response.body.data.customer_id).toBe(22);
		});

		it("should return 400 when admin omits customer_id", async () => {
			const response = await request(app)
				.post("/order/orders")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					product_id: 1,
					quantity: 2,
					order_date: "2022-01-02",
				});

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Customer ID is required");
		});

		it("should return 401 if unauthenticated", async () => {
			const response = await request(app).post("/order/orders").send({
				product_id: 1,
				quantity: 2,
				order_date: "2022-01-02",
			});

			expect(response.status).toBe(401);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe(
				"Unauthorized: No token provided"
			);
		});

		it("should return 400 if validation fails", async () => {
			const response = await request(app)
				.post("/order/orders")
				.set("Authorization", `Bearer ${createToken("customer", 1)}`)
				.send({
					product_id: 1,
				});

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Validation failed");
		});
	});

	describe("PUT /order/orders/:id", () => {
		it("should update an order for admin", async () => {
			const existingOrder = {
				order_id: 1,
				customer_id: 1,
				product_id: 1,
				quantity: 2,
				update: jest.fn(async (values) => Object.assign(existingOrder, values)),
			};
			orders.findByPk.mockResolvedValue(existingOrder);
			users.findByPk.mockResolvedValue({ user_id: 1 });
			const product = {
				product_id: 1,
				price: 10,
				total_units: 50,
				update: jest.fn(async (values) => Object.assign(product, values)),
			};
			products.findByPk.mockResolvedValue(product);

			const response = await request(app)
				.put("/order/orders/1")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					customer_id: 1,
					product_id: 1,
					quantity: 5,
					order_date: "2022-02-01",
				});

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.quantity).toBe(5);
			expect(response.body.data.total_amount).toBe(50);
		});

		it("should return 403 for a customer token", async () => {
			const response = await request(app)
				.put("/order/orders/1")
				.set("Authorization", `Bearer ${createToken("customer", 1)}`)
				.send({
					customer_id: 1,
					product_id: 1,
					quantity: 5,
					order_date: "2022-02-01",
				});

			expect(response.status).toBe(403);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Forbidden: Access denied");
		});

		it("should return 404 if order not found", async () => {
			orders.findByPk.mockResolvedValue(null);

			const response = await request(app)
				.put("/order/orders/999")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					customer_id: 1,
					product_id: 1,
					quantity: 5,
					order_date: "2022-02-01",
				});

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Order not found");
		});

		it("should return 401 if unauthenticated", async () => {
			const response = await request(app).put("/order/orders/1").send({
				customer_id: 1,
				product_id: 1,
				quantity: 5,
				order_date: "2022-02-01",
			});

			expect(response.status).toBe(401);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe(
				"Unauthorized: No token provided"
			);
		});
	});

	describe("DELETE /order/orders/:id", () => {
		it("should delete an order", async () => {
			const existingOrder = {
				order_id: 1,
				product_id: 1,
				quantity: 2,
				destroy: jest.fn(async () => true),
			};
			orders.findByPk.mockResolvedValue(existingOrder);
			const product = {
				product_id: 1,
				total_units: 10,
				update: jest.fn(async (values) => Object.assign(product, values)),
			};
			products.findByPk.mockResolvedValue(product);

			const response = await request(app)
				.delete("/order/orders/1")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.message).toBe("Order deleted successfully");
		});

		it("should return 404 if order not found", async () => {
			orders.findByPk.mockResolvedValue(null);

			const response = await request(app)
				.delete("/order/orders/999")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Order not found");
		});
	});
});
