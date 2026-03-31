const orders = require("../models/orders.js");
const products = require("../models/products.js");
const users = require("../models/users.js");
const logger = require("../utils/logger.js");
const { sendSuccess, sendError } = require("../utils/response");

const buildOrderAmount = (price, quantity) =>
	Number((Number(price) * Number(quantity)).toFixed(2));

const canManageAllOrders = (role) => ["admin", "support"].includes(role);

const resolveCustomerIdForCreate = (req) => {
	if (req.user.role === "customer") {
		return req.user.userId;
	}

	return Number(req.body.customer_id);
};

// Get a list of all orders
const getAllOrders = async (req, res) => {
	try {
		const orderList = await orders.findAll();
		if (orderList.length === 0) {
			return sendError(res, 404, "No orders found");
		} else {
			return sendSuccess(res, 200, orderList);
		}
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, error.message);
	}
};

// Get details of a specific order
const getOrderById = async (req, res) => {
	const { id } = req.params;
	try {
		const order = await orders.findByPk(id);
		if (!order) {
			return sendError(res, 404, "Order not found");
		}

		if (
			req.user.role === "customer" &&
			Number(order.customer_id) !== Number(req.user.userId)
		) {
			return sendError(res, 403, "Forbidden: Access denied");
		}

		return sendSuccess(res, 200, order);
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, error.message);
	}
};

// Create a new order
const createOrder = async (req, res) => {
	const { product_id, quantity, order_date } = req.body;
	const customer_id = resolveCustomerIdForCreate(req);

	if (!customer_id) {
		return sendError(res, 400, "Customer ID is required");
	}

	try {
		const order = await orders.sequelize.transaction(async (transaction) => {
			const customer = await users.findByPk(customer_id, { transaction });
			if (!customer) {
				const error = new Error("Customer not found");
				error.statusCode = 404;
				throw error;
			}

			const product = await products.findByPk(product_id, {
				transaction,
				lock: transaction.LOCK.UPDATE,
			});
			if (!product) {
				const error = new Error("Product not found");
				error.statusCode = 404;
				throw error;
			}

			if (product.total_units < quantity) {
				const error = new Error("Insufficient stock for requested quantity");
				error.statusCode = 400;
				throw error;
			}

			const total_amount = buildOrderAmount(product.price, quantity);

			await product.update(
				{ total_units: product.total_units - quantity },
				{ transaction }
			);

			return orders.create(
				{
					customer_id,
					product_id,
					quantity,
					total_amount,
					order_date,
				},
				{ transaction }
			);
		});
		return sendSuccess(res, 201, order);
	} catch (error) {
		logger.error(error);
		return sendError(res, error.statusCode || 400, error.message);
	}
};

// Update order details
const updateOrder = async (req, res) => {
	const { id } = req.params;
	const { customer_id, product_id, quantity, order_date } = req.body;
	try {
		const updatedOrder = await orders.sequelize.transaction(
			async (transaction) => {
				const existingOrder = await orders.findByPk(id, {
					transaction,
					lock: transaction.LOCK.UPDATE,
				});

				if (!existingOrder) {
					const error = new Error("Order not found");
					error.statusCode = 404;
					throw error;
				}

				const resolvedCustomerId =
					customer_id === undefined
						? existingOrder.customer_id
						: Number(customer_id);
				const customer = await users.findByPk(resolvedCustomerId, {
					transaction,
				});
				if (!customer) {
					const error = new Error("Customer not found");
					error.statusCode = 404;
					throw error;
				}

				const currentProduct = await products.findByPk(
					existingOrder.product_id,
					{
						transaction,
						lock: transaction.LOCK.UPDATE,
					}
				);
				const nextProduct = await products.findByPk(product_id, {
					transaction,
					lock: transaction.LOCK.UPDATE,
				});

				if (!currentProduct || !nextProduct) {
					const error = new Error("Product not found");
					error.statusCode = 404;
					throw error;
				}

				if (existingOrder.product_id === Number(product_id)) {
					const quantityDelta = quantity - existingOrder.quantity;
					if (quantityDelta > 0 && nextProduct.total_units < quantityDelta) {
						const error = new Error(
							"Insufficient stock for requested quantity"
						);
						error.statusCode = 400;
						throw error;
					}

					await nextProduct.update(
						{ total_units: nextProduct.total_units - quantityDelta },
						{ transaction }
					);
				} else {
					await currentProduct.update(
						{
							total_units:
								currentProduct.total_units + existingOrder.quantity,
						},
						{ transaction }
					);

					if (nextProduct.total_units < quantity) {
						const error = new Error(
							"Insufficient stock for requested quantity"
						);
						error.statusCode = 400;
						throw error;
					}

					await nextProduct.update(
						{ total_units: nextProduct.total_units - quantity },
						{ transaction }
					);
				}

				const total_amount = buildOrderAmount(nextProduct.price, quantity);
				await existingOrder.update(
					{
						customer_id: resolvedCustomerId,
						product_id,
						quantity,
						total_amount,
						order_date,
					},
					{ transaction }
				);

				return existingOrder;
			}
		);

		return sendSuccess(res, 200, updatedOrder);
	} catch (error) {
		logger.error(error);
		return sendError(res, error.statusCode || 400, error.message);
	}
};

// Delete an order
const deleteOrder = async (req, res) => {
	const { id } = req.params;
	try {
		await orders.sequelize.transaction(async (transaction) => {
			const order = await orders.findByPk(id, {
				transaction,
				lock: transaction.LOCK.UPDATE,
			});
			if (!order) {
				const error = new Error("Order not found");
				error.statusCode = 404;
				throw error;
			}

			const product = await products.findByPk(order.product_id, {
				transaction,
				lock: transaction.LOCK.UPDATE,
			});
			if (product) {
				await product.update(
					{ total_units: product.total_units + order.quantity },
					{ transaction }
				);
			}

			await order.destroy({ transaction });
		});

		return sendSuccess(res, 200, null, "Order deleted successfully");
	} catch (error) {
		logger.error(error);
		return sendError(res, error.statusCode || 400, error.message);
	}
};

module.exports = {
	getAllOrders,
	getOrderById,
	createOrder,
	updateOrder,
	deleteOrder,
};
