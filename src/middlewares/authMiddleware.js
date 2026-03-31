/* eslint-disable indent */
const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");
const { sendError } = require("../utils/response");
const config = require("../../config");

/**
 * Middleware to authenticate users based on JWT tokens.
 * @param {Object} req - Express request object.
 * @param {Object} res - Express response object.
 * @param {function} next - Express next middleware function.
 * @returns {Promise<void>} - Resolves if authentication is successful, otherwise sends a 401 Unauthorized response.
 */
const authenticate = async (req, res, next) => {
	try {
		// Extract JWT token from the Authorization header
		const authHeader = req.headers.authorization;
		const token = authHeader && authHeader.split(" ")[1];

		// If no token is provided, send a 401 Unauthorized response
		if (!token) {
			return sendError(res, 401, "Unauthorized: No token provided");
		}

		const decoded = await new Promise((resolve, reject) => {
			jwt.verify(token, config.auth.jwtSecret, (error, payload) => {
				if (error) {
					logger.error(error);

					if (error instanceof jwt.TokenExpiredError) {
						reject("Token expired");
					} else if (error instanceof jwt.JsonWebTokenError) {
						reject("Invalid token");
					} else {
						reject("Token error");
					}
				} else {
					resolve(payload);
				}
			});
		});

		req.user = {
			userId: decoded.userId,
			role: decoded.role,
		};

		return next();
	} catch (error) {
		// Send a 401 Unauthorized response with an error message
		return sendError(res, 401, `Unauthorized: ${error.message || error}`);
	}
};

/**
 * Middleware to authorize users based on their roles.
 * @param {string[]} roles - An array of roles that are allowed to access the route.
 * @returns {function} - Express middleware function.
 */
const authorize = (roles) => {
	return (req, res, next) => {
		try {
			if (!req.user || !req.user.role) {
				return sendError(res, 401, "Unauthorized: User context missing");
			}

			// Check if the user has the necessary role to access the route
			if (!roles.includes(req.user.role)) {
				return sendError(res, 403, "Forbidden: Access denied");
			}

			// If authorized, proceed to the next middleware or route handler
			return next();
		} catch (error) {
			// Send a 500 Internal Server Error response in case of an unexpected error
			return sendError(res, 500, "Internal Server Error");
		}
	};
};

module.exports = { authenticate, authorize };
