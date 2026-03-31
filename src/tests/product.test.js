/* eslint-disable no-undef */
jest.mock("../models/users");
jest.mock("../models/products");
jest.mock("../models/orders");
jest.mock("../utils/logger");

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const products = require("../models/products");

const createToken = (role = "admin", userId = 1) =>
	jwt.sign({ userId, role }, process.env.JWT_SECRET);

describe("Product APIs", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe("GET /product/products", () => {
		it("should return all products", async () => {
			products.findAll.mockResolvedValue([
				{ product_id: 1, name: "Product A", total_units: 20 },
			]);

			const response = await request(app).get("/product/products");

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(Array.isArray(response.body.data)).toBe(true);
		});
	});

	describe("GET /product/products/:id", () => {
		it("should return a specific product", async () => {
			products.findByPk.mockResolvedValue({
				product_id: 1,
				name: "Product A",
				total_units: 20,
			});

			const response = await request(app).get("/product/products/1");

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.product_id).toBe(1);
		});

		it("should return 404 if product not found", async () => {
			products.findByPk.mockResolvedValue(null);

			const response = await request(app).get("/product/products/999");

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Product not found");
		});
	});

	describe("POST /product/products", () => {
		it("should create a new product", async () => {
			products.create.mockResolvedValue({
				product_id: 2,
				name: "New Product",
				total_units: 25,
			});

			const response = await request(app)
				.post("/product/products")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					name: "New Product",
					description: "This is a new product",
					price: 9.99,
					total_units: 25,
				});

			expect(response.status).toBe(201);
			expect(response.body.success).toBe(true);
			expect(response.body.data.name).toBe("New Product");
		});

		it("should return 403 for a customer token", async () => {
			const response = await request(app)
				.post("/product/products")
				.set("Authorization", `Bearer ${createToken("customer")}`)
				.send({
					name: "New Product",
					description: "This is a new product",
					price: 9.99,
					total_units: 25,
				});

			expect(response.status).toBe(403);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Forbidden: Access denied");
		});

		it("should return 400 if validation fails", async () => {
			const response = await request(app)
				.post("/product/products")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({ name: "New Product" });

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Validation failed");
		});
	});

	describe("PUT /product/products/:id", () => {
		it("should update a product", async () => {
			products.update.mockResolvedValue([1]);
			products.findByPk.mockResolvedValue({
				product_id: 1,
				name: "Updated Product",
				total_units: 40,
			});

			const response = await request(app)
				.put("/product/products/1")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					name: "Updated Product",
					description: "This product has been updated",
					price: 19.99,
					total_units: 40,
				});

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.name).toBe("Updated Product");
		});

		it("should return 404 if product not found", async () => {
			products.update.mockResolvedValue([0]);

			const response = await request(app)
				.put("/product/products/999")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					name: "Updated Product",
					description: "This product has been updated",
					price: 19.99,
					total_units: 40,
				});

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Product not found");
		});
	});

	describe("DELETE /product/products/:id", () => {
		it("should delete a product", async () => {
			products.destroy.mockResolvedValue(1);

			const response = await request(app)
				.delete("/product/products/1")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.message).toBe("Product deleted successfully");
		});

		it("should return 404 if product not found", async () => {
			products.destroy.mockResolvedValue(0);

			const response = await request(app)
				.delete("/product/products/999")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Product not found");
		});
	});
});
