require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const routes = require("./routes/index.js");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./swagger");
const errorHandler = require("./middlewares/errorHandler.js");

const app = express();

// Middleware
app.use(express.json());
app.use(helmet());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/health", (req, res) => {
	res.status(200).json({ status: "ok" });
});

// Routes
app.use("/", routes);

// Error handling middleware
app.use(errorHandler);

module.exports = app;
