const { param, body, validationResult } = require("express-validator");
const { sendError } = require("../utils/response.js");

// Validation for getOrderById endpoint
const validateOrderId = [
	param("id")
		.notEmpty()
		.isInt({ min: 1 })
		.withMessage("Order ID is required"),
];

// Validate order creation
const validateCreateOrder = [
	body("customer_id")
		.optional()
		.isInt({ min: 1 })
		.withMessage("Customer ID must be a positive integer"),
	body("product_id").notEmpty().isInt().withMessage("Product ID is required"),
	body("quantity")
		.notEmpty()
		.isInt({ min: 1 })
		.withMessage("Quantity must be a positive integer"),
	body("order_date").notEmpty().withMessage("Order date is required"),
];

// Validate order update
const validateUpdateOrder = [
	param("id")
		.notEmpty()
		.isInt({ min: 1 })
		.withMessage("Order ID is required"),
	body("customer_id")
		.optional()
		.isInt({ min: 1 })
		.withMessage("Customer ID is required"),
	body("product_id").notEmpty().isInt().withMessage("Product ID is required"),
	body("quantity")
		.notEmpty()
		.isInt({ min: 1 })
		.withMessage("Quantity must be a positive integer"),
	body("order_date").notEmpty().withMessage("Order date is required"),
];

// Validation error handler middleware
const handleValidationErrors = (req, res, next) => {
	const errors = validationResult(req);
	if (!errors.isEmpty()) {
		return sendError(res, 400, "Validation failed", errors.array());
	}
	next();
};

module.exports = {
	validateOrderId,
	validateCreateOrder,
	validateUpdateOrder,
	handleValidationErrors,
};
