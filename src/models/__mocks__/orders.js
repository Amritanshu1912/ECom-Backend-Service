const orders = {
	findAll: jest.fn(),
	findByPk: jest.fn(),
	findOne: jest.fn(),
	create: jest.fn(),
	update: jest.fn(),
	destroy: jest.fn(),
	sequelize: {
		transaction: jest.fn(async (callback) =>
			callback({
				LOCK: {
					UPDATE: "UPDATE",
				},
			})
		),
	},
};

module.exports = orders;
