require("dotenv").config();
const bcrypt = require("bcrypt");
const users = require("../models/users");
const logger = require("../utils/logger");
const generateToken = require("../utils/generateToken");
const { sendSuccess, sendError } = require("../utils/response");

// registerUser: This function should handle the logic for creating a new user in your database.
const registerUser = async (req, res) => {
	const {
		username: username_,
		password,
		email: email_,
		phone_number,
		address,
	} = req.body;

	try {
		// Check if the username already exists in the database
		const existingUser = await users.findOne({
			where: { username: username_ },
		});
		if (existingUser) {
			return sendError(res, 400, "Username already taken");
		}
		const existingEmail = await users.findOne({
			where: { email: email_ },
		});
		if (existingEmail) {
			return sendError(res, 400, "Email already registered");
		}

		// Hash the password using bcrypt
		const saltRounds = 10; // or any other configurable value
		const hashedPassword = await bcrypt.hash(password, saltRounds);

		// Create a new user record in the database
		await users.create({
			username: username_,
			password: hashedPassword,
			email: email_,
			phone_number,
			address,
			role: "customer",
		});

		return sendSuccess(res, 201, null, "User registered successfully");
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Server error");
	}
};

// loginUser: This function should handle the logic for authenticating a user and generating a JWT token.
const loginUser = async (req, res) => {
	const { username, password } = req.body;

	try {
		// Find the user with the given username in the database
		const user = await users.findOne({
			where: { username },
		});
		if (user === null) {
			return sendError(res, 401, "Invalid username or password");
		}

		// Compare the provided password with the stored hashed password
		const isPasswordValid = await bcrypt.compare(password, user.password);

		if (!isPasswordValid) {
			return sendError(res, 401, "Invalid username or password");
		}

		const token = generateToken(user);
		return sendSuccess(res, 200, { token });
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, error.message);
	}
};

// logoutUser: Stateless JWT logout acknowledged by the API.
const logoutUser = async (req, res) => {
	try {
		return sendSuccess(res, 200, null, "User logged out successfully");
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to logout user");
	}
};

module.exports = {
	registerUser,
	loginUser,
	logoutUser,
};
