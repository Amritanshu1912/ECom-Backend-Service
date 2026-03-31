const products = require("../models/products");
const logger = require("../utils/logger");
const { sendSuccess, sendError } = require("../utils/response");

// Get all products
const getAllProducts = async (req, res) => {
	try {
		const productList = await products.findAll();
		return sendSuccess(res, 200, productList);
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to fetch products");
	}
};

// Get product by ID
const getProductById = async (req, res) => {
	const { id } = req.params;
	try {
		const product = await products.findByPk(id);
		if (product) {
			return sendSuccess(res, 200, product);
		} else {
			return sendError(res, 404, "Product not found");
		}
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to fetch product");
	}
};

// Create a new product
const createProduct = async (req, res) => {
	const { name, description, price, total_units } = req.body;
	if (
		!name ||
		!description ||
		price === undefined ||
		total_units === undefined
	) {
		return sendError(res, 400, "Missing required fields");
	}
	try {
		const newProduct = await products.create({
			name,
			description,
			price,
			total_units,
		});
		return sendSuccess(res, 201, newProduct);
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to create product");
	}
};

// Update product details
const updateProduct = async (req, res) => {
	const { id } = req.params;
	const { name, description, price, total_units } = req.body;
	try {
		const [numAffectedRows] = await products.update(
			{ name, description, price, total_units },
			{ where: { product_id: id } }
		);

		if (numAffectedRows === 0) {
			return sendError(res, 404, "Product not found");
		}

		const updatedProduct = await products.findByPk(id);
		return sendSuccess(res, 200, updatedProduct);
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to update product");
	}
};

// Delete a product
const deleteProduct = async (req, res) => {
	const { id } = req.params;
	try {
		const numAffectedRows = await products.destroy({
			where: { product_id: id },
		});

		if (numAffectedRows === 0) {
			return sendError(res, 404, "Product not found");
		}

		return sendSuccess(res, 200, null, "Product deleted successfully");
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to delete product");
	}
};

module.exports = {
	getAllProducts,
	getProductById,
	createProduct,
	updateProduct,
	deleteProduct,
};
