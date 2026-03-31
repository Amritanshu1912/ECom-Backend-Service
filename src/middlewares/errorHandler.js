/* errorMiddleware.js
 Implement middleware functions to catch and handle errors 
 during the request-response cycle. This middleware can format 
 and respond with appropriate error messages to provide  
 meaningful feedback to clients. 
*/
const logger = require("../utils/logger.js");

const errorHandler = (err, req, res, next) => {
	if (res.headersSent) {
		return next(err);
	}

	const statusCode = err.statusCode || 500;
	const requestContext = {
		method: req.method,
		url: req.originalUrl,
		ip: req.ip,
		userId: req.user && req.user.userId ? req.user.userId : undefined,
	};

	logger.error({
		message: err.message || "Unhandled application error",
		statusCode,
		stack: err.stack,
		request: requestContext,
	});

	const errorResponse = {
		message: err.message || "Internal Server Error",
		statusCode: statusCode,
	};

	if (process.env.NODE_ENV !== "production" && err.stack) {
		errorResponse.stack = err.stack;
	}

	return res.status(statusCode).json(errorResponse);
};
module.exports = errorHandler;
