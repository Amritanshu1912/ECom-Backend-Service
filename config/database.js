const { Sequelize } = require("sequelize");
const logger = require("../src/utils/logger");
const config = require("./index");

// Create a Sequelize instance and connect to the database
const sequelize = new Sequelize(
	config.db.name,
	config.db.user,
	config.db.password,
	{
		host: config.db.host,
		dialect: "postgres",
	}
);

// Test the database connection
sequelize
	.authenticate()
	.then(() => {
		console.log("Database connection has been established successfully.");
	})
	.catch((error) => {
		logger.error("Unable to connect to the database:", error);
	});

module.exports = sequelize;
