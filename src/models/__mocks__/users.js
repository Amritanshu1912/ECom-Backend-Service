const users = {
	findAll: jest.fn(),
	findByPk: jest.fn(),
	findOne: jest.fn(),
	create: jest.fn(),
	update: jest.fn(),
	destroy: jest.fn(),
};

module.exports = users;
