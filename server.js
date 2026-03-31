const config = require("./config");
const app = require("./src/app");

const port = config.app.port;

app.listen(port, () => {
	console.log(`Server is running on port ${port}`);
});
