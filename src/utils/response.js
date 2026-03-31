const sendSuccess = (res, statusCode, data = null, message = null) => {
	const payload = { success: true };

	if (message) {
		payload.message = message;
	}

	if (data !== null) {
		payload.data = data;
	}

	return res.status(statusCode).json(payload);
};

const sendError = (res, statusCode, message, details = null) => {
	const payload = {
		success: false,
		error: {
			message,
		},
	};

	if (details) {
		payload.error.details = details;
	}

	return res.status(statusCode).json(payload);
};

module.exports = {
	sendSuccess,
	sendError,
};
