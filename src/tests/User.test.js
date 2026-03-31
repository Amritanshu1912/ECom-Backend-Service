/* eslint-disable no-undef */
jest.mock("../models/users");
jest.mock("../models/products");
jest.mock("../models/orders");
jest.mock("../utils/logger");
jest.mock("bcrypt", () => ({
	hash: jest.fn(async (value) => `hashed-${value}`),
	compare: jest.fn(async (value, hashedValue) => hashedValue === `hashed-${value}`),
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const app = require("../app");
const users = require("../models/users");

const createToken = (role = "admin", userId = 1) =>
	jwt.sign({ userId, role }, process.env.JWT_SECRET);

describe("User APIs", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe("GET /user/users", () => {
		it("should return all users", async () => {
			users.findAll.mockResolvedValue([
				{
					user_id: 1,
					username: "admin1",
					password: "hashed-secret",
					toJSON() {
						return { ...this };
					},
				},
			]);

			const response = await request(app)
				.get("/user/users")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(Array.isArray(response.body.data)).toBe(true);
			expect(response.body.data[0].password).toBeUndefined();
		});

		it("should return 403 for a customer token", async () => {
			const response = await request(app)
				.get("/user/users")
				.set("Authorization", `Bearer ${createToken("customer")}`);

			expect(response.status).toBe(403);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Forbidden: Access denied");
		});
	});

	describe("GET /user/users/:id", () => {
		it("should return a specific user", async () => {
			users.findByPk.mockResolvedValue({
				user_id: 1,
				username: "admin1",
				password: "hashed-secret",
				toJSON() {
					return { ...this };
				},
			});

			const response = await request(app)
				.get("/user/users/1")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.user_id).toBe(1);
			expect(response.body.data.password).toBeUndefined();
		});

		it("should return 404 if user not found", async () => {
			users.findByPk.mockResolvedValue(null);

			const response = await request(app)
				.get("/user/users/999")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("User not found");
		});
	});

	describe("POST /user/users", () => {
		it("should create a new user", async () => {
			users.findOne.mockResolvedValue(null);
			users.create.mockResolvedValue({
				user_id: 2,
				username: "newuser",
				email: "newuser@example.com",
				password: "hashed-password",
				toJSON() {
					return { ...this };
				},
			});

			const response = await request(app)
				.post("/user/users")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					username: "newuser",
					email: "newuser@example.com",
					phone_number: "1234567890",
					password: "password",
					address: "123 Street, City",
					role: "customer",
				});

			expect(response.status).toBe(201);
			expect(response.body.success).toBe(true);
			expect(response.body.data.username).toBe("newuser");
			expect(response.body.data.password).toBeUndefined();
		});

		it("should return 400 if validation fails", async () => {
			const response = await request(app)
				.post("/user/users")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					username: "newuser",
					email: "newuser@example.com",
				});

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Validation failed");
		});
	});

	describe("PUT /user/users/:id", () => {
		it("should update a user", async () => {
			users.findOne.mockResolvedValue({ user_id: 1 });
			users.update.mockResolvedValue([
				1,
				[
					{
						user_id: 1,
						username: "updateduser",
						password: "hashed-newpassword",
						toJSON() {
							return { ...this };
						},
					},
				],
			]);

			const response = await request(app)
				.put("/user/users/1")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					username: "updateduser",
					email: "updateduser@example.com",
					phone_number: "9876543210",
					password: "newpassword",
					address: "456 Street, City",
					role: "admin",
				});

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.username).toBe("updateduser");
			expect(response.body.data.password).toBeUndefined();
		});

		it("should return 404 if user not found", async () => {
			users.findOne.mockResolvedValue(null);
			users.update.mockResolvedValue([0, []]);

			const response = await request(app)
				.put("/user/users/999")
				.set("Authorization", `Bearer ${createToken("admin")}`)
				.send({
					username: "updateduser",
					email: "updateduser@example.com",
					phone_number: "9876543210",
					password: "newpassword",
					address: "456 Street, City",
					role: "admin",
				});

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("User not found");
		});
	});

	describe("DELETE /user/users/:id", () => {
		it("should delete a user", async () => {
			users.destroy.mockResolvedValue(1);

			const response = await request(app)
				.delete("/user/users/1")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.message).toBe("User deleted successfully");
		});

		it("should return 404 if user not found", async () => {
			users.destroy.mockResolvedValue(0);

			const response = await request(app)
				.delete("/user/users/999")
				.set("Authorization", `Bearer ${createToken("admin")}`);

			expect(response.status).toBe(404);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("User not found");
		});
	});
});
