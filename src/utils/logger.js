const fs = require("fs");
const path = require("path");
const winston = require("winston");

const logDir = path.join(process.cwd(), "logs");
if (!fs.existsSync(logDir)) {
	fs.mkdirSync(logDir, { recursive: true });
}

// Define and configure the logger
const logger = winston.createLogger({
	level: "info",
	format: winston.format.combine(
		winston.format.timestamp(),
		winston.format.errors({ stack: true }),
		winston.format.json()
	),
	transports: [
		new winston.transports.Console({
			format: winston.format.combine(
				winston.format.colorize(),
				winston.format.simple()
			),
		}),
		new winston.transports.File({
			filename: path.join(logDir, "error.log"),
			level: "error",
		}),
		new winston.transports.File({
			filename: path.join(logDir, "combined.log"),
		}),
	],
});

module.exports = logger;
