const users = require("../models/users");
const { Op } = require("sequelize");
const logger = require("../utils/logger");
const bcrypt = require("bcrypt");
const { sendSuccess, sendError } = require("../utils/response");

const sanitizeUser = (user) => {
	if (!user) {
		return null;
	}

	const userData =
		typeof user.toJSON === "function" ? user.toJSON() : { ...user };
	delete userData.password;
	return userData;
};

const getAllUsers = async (req, res) => {
	try {
		const users_ = await users.findAll();
		if (users_.length === 0) {
			return sendError(res, 404, "No users found");
		} else {
			return sendSuccess(res, 200, users_.map(sanitizeUser));
		}
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to fetch users");
	}
};

const getUserById = async (req, res) => {
	const userId = req.params.id;

	try {
		const user = await users.findByPk(userId);

		if (user) {
			return sendSuccess(res, 200, sanitizeUser(user));
		} else {
			return sendError(res, 404, "User not found");
		}
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to fetch user");
	}
};

const createUser = async (req, res) => {
	const { username, email, phone_number, password, address, role } = req.body;

	try {
		const existingUser = await users.findOne({
			where: {
				[Op.or]: [{ username }, { email }],
			},
		});
		if (existingUser) {
			return sendError(res, 400, "Username or email already exists");
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		const newUser = await users.create({
			username,
			email,
			phone_number,
			password: hashedPassword,
			address,
			role,
		});
		return sendSuccess(res, 201, sanitizeUser(newUser));
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to create user");
	}
};

const updateUser = async (req, res) => {
	const userId = req.params.id;
	const { username, email, phone_number, password, address, role } = req.body;

	try {
		const existingUser = await users.findOne({
			where: { [Op.or]: [{ username }, { email }] },
		});
		if (existingUser && existingUser.user_id !== Number(userId)) {
			return sendError(res, 400, "Username or email already taken");
		}

		const hashedPassword = await bcrypt.hash(password, 10);
		const updatedUser = await users.update(
			{
				username,
				email,
				phone_number,
				password: hashedPassword,
				address,
				role,
			},
			{ where: { user_id: userId }, returning: true }
		);

		if (updatedUser[0]) {
			return sendSuccess(res, 200, sanitizeUser(updatedUser[1][0]));
		} else {
			return sendError(res, 404, "User not found");
		}
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to update user");
	}
};

const deleteUser = async (req, res) => {
	const userId = req.params.id;

	try {
		const deletedUser = await users.destroy({ where: { user_id: userId } });

		if (deletedUser) {
			return sendSuccess(res, 200, null, "User deleted successfully");
		} else {
			return sendError(res, 404, "User not found");
		}
	} catch (error) {
		logger.error(error);
		return sendError(res, 500, "Failed to delete user");
	}
};

module.exports = {
	getAllUsers,
	getUserById,
	createUser,
	updateUser,
	deleteUser,
};
