require("dotenv").config();

const requiredEnvVars = [
	"DB_HOST",
	"DB_NAME",
	"DB_USER",
	"DB_PASSWORD",
	"JWT_SECRET",
];

const missingEnvVars = requiredEnvVars.filter(
	(key) => !process.env[key] || process.env[key].trim() === ""
);

if (missingEnvVars.length > 0) {
	throw new Error(
		`Missing required environment variables: ${missingEnvVars.join(", ")}`
	);
}

const config = {
	app: {
		port: Number(process.env.APP_PORT) || 3000,
	},
	db: {
		host: process.env.DB_HOST,
		name: process.env.DB_NAME,
		user: process.env.DB_USER,
		password: process.env.DB_PASSWORD,
	},
	auth: {
		jwtSecret: process.env.JWT_SECRET,
		tokenExpiration: process.env.TOKEN_EXPIRATION || "1h",
	},
};

module.exports = config;
