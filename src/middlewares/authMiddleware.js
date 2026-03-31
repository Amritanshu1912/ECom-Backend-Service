/* eslint-disable indent */
require("dotenv").config();
const jwt = require("jsonwebtoken");
const logger = require("../utils/logger");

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
			return res
				.status(401)
				.json({ message: "Unauthorized: No token provided" });
		}

		const decoded = await new Promise((resolve, reject) => {
			jwt.verify(token, process.env.JWT_SECRET, (error, payload) => {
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
		return res
			.status(401)
			.json({ message: `Unauthorized: ${error.message || error}` });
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
				return res
					.status(401)
					.json({ message: "Unauthorized: User context missing" });
			}

			// Check if the user has the necessary role to access the route
			if (!roles.includes(req.user.role)) {
				return res
					.status(403)
					.json({ message: "Forbidden: Access denied" });
			}

			// If authorized, proceed to the next middleware or route handler
			return next();
		} catch (error) {
			// Send a 500 Internal Server Error response in case of an unexpected error
			return res.status(500).json({ message: "Internal Server Error" });
		}
	};
};

module.exports = { authenticate, authorize };
