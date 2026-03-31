const swaggerJSDoc = require("swagger-jsdoc");

const options = {
	definition: {
		openapi: "3.0.3",
		info: {
			title: "E-Commerce API Documentation",
			description: "API documentation for the E-Commerce management backend.",
			version: "1.0.0",
			contact: {
				name: "E-Commerce API",
				url: "https://github.com/E-Commerce-API/E-Commerce-API",
				email: "amritanshusingh3@gmail.com",
			},
		},
		servers: [
			{
				url: "http://localhost:3000",
				description: "Local server",
			},
		],
		components: {
			securitySchemes: {
				bearerAuth: {
					type: "http",
					scheme: "bearer",
					bearerFormat: "JWT",
				},
			},
			schemas: {
				ErrorResponse: {
					type: "object",
					properties: {
						message: {
							type: "string",
							example: "Invalid username or password",
						},
						error: {
							type: "string",
							example: "Product not found",
						},
						errors: {
							type: "array",
							items: {
								type: "object",
								properties: {
									msg: { type: "string" },
									path: { type: "string" },
								},
							},
						},
					},
				},
				PublicRegisterRequest: {
					type: "object",
					required: ["username", "email", "phone_number", "password", "address"],
					properties: {
						username: { type: "string", example: "johndoe" },
						email: {
							type: "string",
							format: "email",
							example: "johndoe@example.com",
						},
						phone_number: {
							type: "string",
							example: "9876543210",
						},
						password: {
							type: "string",
							format: "password",
							example: "password123",
						},
						address: {
							type: "string",
							example: "123 Main St, City",
						},
					},
				},
				LoginRequest: {
					type: "object",
					required: ["username", "password"],
					properties: {
						username: { type: "string", example: "johndoe" },
						password: {
							type: "string",
							format: "password",
							example: "password123",
						},
					},
				},
				LoginResponse: {
					type: "object",
					properties: {
						token: {
							type: "string",
							example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
						},
					},
				},
				UserResponse: {
					type: "object",
					properties: {
						user_id: { type: "integer", example: 1 },
						username: { type: "string", example: "johndoe" },
						email: {
							type: "string",
							format: "email",
							example: "johndoe@example.com",
						},
						phone_number: {
							type: "string",
							example: "9876543210",
						},
						address: {
							type: "string",
							example: "123 Main St, City",
						},
						role: {
							type: "string",
							enum: ["admin", "support", "customer"],
							example: "customer",
						},
					},
				},
				UserListResponse: {
					type: "array",
					items: {
						$ref: "#/components/schemas/UserResponse",
					},
				},
				UserRequest: {
					type: "object",
					required: [
						"username",
						"email",
						"phone_number",
						"password",
						"address",
						"role",
					],
					properties: {
						username: { type: "string", example: "johndoe" },
						email: {
							type: "string",
							format: "email",
							example: "johndoe@example.com",
						},
						phone_number: {
							type: "string",
							example: "9876543210",
						},
						password: {
							type: "string",
							format: "password",
							example: "password123",
						},
						address: {
							type: "string",
							example: "123 Main St, City",
						},
						role: {
							type: "string",
							enum: ["admin", "support", "customer"],
							example: "customer",
						},
					},
				},
				ProductResponse: {
					type: "object",
					properties: {
						product_id: { type: "integer", example: 1 },
						name: { type: "string", example: "Product A" },
						description: {
							type: "string",
							example: "Description A",
						},
						price: {
							type: "string",
							example: "99.99",
						},
						total_units: {
							type: "integer",
							example: 50,
						},
					},
				},
				ProductListResponse: {
					type: "array",
					items: {
						$ref: "#/components/schemas/ProductResponse",
					},
				},
				ProductRequest: {
					type: "object",
					required: ["name", "description", "price", "total_units"],
					properties: {
						name: { type: "string", example: "Product A" },
						description: {
							type: "string",
							example: "Description A",
						},
						price: { type: "number", example: 99.99 },
						total_units: { type: "integer", example: 50 },
					},
				},
				OrderResponse: {
					type: "object",
					properties: {
						order_id: { type: "integer", example: 1 },
						customer_id: { type: "integer", example: 1 },
						product_id: { type: "integer", example: 1 },
						quantity: { type: "integer", example: 2 },
						total_amount: { type: "string", example: "199.98" },
						order_date: {
							type: "string",
							format: "date-time",
							example: "2023-07-08T00:00:00.000Z",
						},
					},
				},
				OrderListResponse: {
					type: "array",
					items: {
						$ref: "#/components/schemas/OrderResponse",
					},
				},
				OrderRequest: {
					type: "object",
					required: ["product_id", "quantity", "order_date"],
					properties: {
						customer_id: {
							type: "integer",
							example: 1,
							description:
								"Required for admin/support order management. Ignored for customer tokens.",
						},
						product_id: { type: "integer", example: 1 },
						quantity: { type: "integer", example: 2 },
						order_date: {
							type: "string",
							format: "date",
							example: "2023-07-08",
						},
					},
				},
			},
		},
	},
	apis: ["./src/routes/*.js"], // Update the path to include your route files
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
