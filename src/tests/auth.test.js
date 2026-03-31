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

describe("Auth APIs", () => {
	beforeEach(() => {
		jest.clearAllMocks();
	});

	describe("POST /auth/register", () => {
		it("should create a new user", async () => {
			users.findOne.mockResolvedValueOnce(null).mockResolvedValueOnce(null);
			users.create.mockResolvedValue({ user_id: 10, username: "newuser" });

			const response = await request(app).post("/auth/register").send({
				username: "newuser",
				email: "newuser@example.com",
				phone_number: "1234567890",
				password: "password",
				address: "123 Street, City",
			});

			expect(response.status).toBe(201);
			expect(response.body.success).toBe(true);
			expect(response.body.message).toBe("User registered successfully");
			expect(users.create).toHaveBeenCalledWith(
				expect.objectContaining({ role: "customer" })
			);
		});

		it("should return 400 if username already taken", async () => {
			users.findOne.mockResolvedValueOnce({ user_id: 1, username: "existinguser" });

			const response = await request(app).post("/auth/register").send({
				username: "existinguser",
				email: "newuser@example.com",
				phone_number: "1234567890",
				password: "password",
				address: "123 Street, City",
			});

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Username already taken");
		});

		it("should return 400 if email already registered", async () => {
			users.findOne
				.mockResolvedValueOnce(null)
				.mockResolvedValueOnce({ user_id: 1, email: "existinguser@example.com" });

			const response = await request(app).post("/auth/register").send({
				username: "newuser",
				email: "existinguser@example.com",
				phone_number: "1234567890",
				password: "password",
				address: "123 Street, City",
			});

			expect(response.status).toBe(400);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Email already registered");
		});

		it("should reject role selection during public registration", async () => {
			const response = await request(app).post("/auth/register").send({
				username: "newuser",
				email: "newuser@example.com",
				phone_number: "1234567890",
				password: "password",
				address: "123 Street, City",
				role: "admin",
			});

			expect(response.status).toBe(422);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Validation failed");
			expect(response.body.error.details).toEqual(
				expect.arrayContaining([
					expect.objectContaining({
						msg: "Role cannot be set during public registration",
					}),
				])
			);
		});
	});

	describe("POST /auth/login", () => {
		it("should authenticate a user and generate a JWT token", async () => {
			users.findOne.mockResolvedValue({
				user_id: 1,
				username: "existinguser",
				password: "hashed-password",
				role: "admin",
			});

			const response = await request(app).post("/auth/login").send({
				username: "existinguser",
				password: "password",
			});

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.data.token).toBeDefined();
		});

		it("should return 422 if required login fields are missing", async () => {
			const response = await request(app)
				.post("/auth/login")
				.send({ username: "existinguser" });

			expect(response.status).toBe(422);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Validation failed");
			expect(response.body.error.details).toBeDefined();
		});

		it("should return 401 if invalid username or password", async () => {
			users.findOne.mockResolvedValue(null);

			const response = await request(app).post("/auth/login").send({
				username: "nonexistentuser",
				password: "invalidpassword",
			});

			expect(response.status).toBe(401);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Invalid username or password");
		});
	});

	describe("POST /auth/logout", () => {
		it("should log out the current user", async () => {
			const response = await request(app)
				.post("/auth/logout")
				.set("Authorization", `Bearer ${createToken()}`);

			expect(response.status).toBe(200);
			expect(response.body.success).toBe(true);
			expect(response.body.message).toBe("User logged out successfully");
		});

		it("should return 401 if no token provided", async () => {
			const response = await request(app).post("/auth/logout");

			expect(response.status).toBe(401);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe(
				"Unauthorized: No token provided"
			);
		});

		it("should return 401 if token is invalid", async () => {
			const response = await request(app)
				.post("/auth/logout")
				.set("Authorization", "Bearer invalid-token");

			expect(response.status).toBe(401);
			expect(response.body.success).toBe(false);
			expect(response.body.error.message).toBe("Unauthorized: Invalid token");
		});
	});
});
