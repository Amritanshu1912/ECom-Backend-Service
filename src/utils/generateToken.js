// This file should contain a utility function to generate the JWT token.
// You can use the jsonwebtoken library for this purpose.
const logger = require("./logger.js");
const jwt = require("jsonwebtoken");
const config = require("../../config");

function generateToken(user) {
	try {
		const userId = user.user_id || user.id;
		const { role } = user;
		const payload = {
			userId,
			role,
		};

		const expiresIn = config.auth.tokenExpiration;
		const token = jwt.sign(payload, config.auth.jwtSecret, { expiresIn });

		return token;
	} catch (error) {
		logger.error("Error generating token:", error);
		throw new Error("Token generation failed");
	}
}

module.exports = generateToken;
