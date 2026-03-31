-- This script is intended to be re-runnable for local demos.
-- Seeded users all share the demo password: password123
-- Product inventory values represent remaining stock after the historical
-- orders below have already been accounted for.

DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
	user_id SERIAL PRIMARY KEY,
	username VARCHAR(50) NOT NULL UNIQUE,
	email VARCHAR(100) NOT NULL UNIQUE,
	phone_number VARCHAR(100) NOT NULL,
	password VARCHAR(255) NOT NULL,
	address VARCHAR(255) NOT NULL,
	role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'support', 'customer'))
);

CREATE TABLE products (
	product_id SERIAL PRIMARY KEY,
	name VARCHAR(100) NOT NULL,
	description VARCHAR(255) NOT NULL,
	price DECIMAL(10, 2) NOT NULL CHECK (price > 0),
	total_units INTEGER NOT NULL CHECK (total_units >= 0)
);

CREATE TABLE orders (
	order_id SERIAL PRIMARY KEY,
	customer_id INTEGER NOT NULL REFERENCES users (user_id) ON DELETE CASCADE,
	product_id INTEGER NOT NULL REFERENCES products (product_id) ON DELETE CASCADE,
	quantity INTEGER NOT NULL CHECK (quantity > 0),
	total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
	order_date DATE NOT NULL
);

INSERT INTO users (
		username,
		email,
		phone_number,
		password,
		address,
		role
	)
VALUES (
		'user1',
		'user1@example.com',
		'1234567890',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Address 1',
		'customer'
	),
	(
		'user2',
		'user2@example.com',
		'2345678901',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Address 2',
		'customer'
	),
	(
		'user3',
		'user3@example.com',
		'3456789012',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Address 3',
		'customer'
	),
	(
		'admin1',
		'admin1@example.com',
		'4567890123',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Admin Address 1',
		'admin'
	),
	(
		'admin2',
		'admin2@example.com',
		'5678901234',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Admin Address 2',
		'admin'
	),
	(
		'support1',
		'support1@example.com',
		'6789012345',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Support Address 1',
		'support'
	),
	(
		'user4',
		'user4@example.com',
		'7890123456',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Address 4',
		'customer'
	),
	(
		'user5',
		'user5@example.com',
		'8901234567',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Address 5',
		'customer'
	),
	(
		'user6',
		'user6@example.com',
		'9012345678',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Address 6',
		'customer'
	),
	(
		'support2',
		'support2@example.com',
		'0123456789',
		'$2b$10$q1Teg5Rz.0ZybsDHJPGt8.QAgGogZldRKDXmP2PuZO/N75cIOHTmW',
		'Support Address 2',
		'support'
	);

INSERT INTO products (name, description, price, total_units)
VALUES ('Product A', 'Description A', 99.99, 48),
	('Product B', 'Description B', 49.99, 74),
	('Product C', 'Description C', 24.99, 117),
	('Product D', 'Description D', 129.99, 29),
	('Product E', 'Description E', 79.99, 43),
	('Product F', 'Description F', 39.99, 89),
	('Product G', 'Description G', 19.99, 146),
	('Product H', 'Description H', 149.99, 18),
	('Product I', 'Description I', 69.99, 59),
	('Product J', 'Description J', 34.99, 107);

INSERT INTO orders (
		customer_id,
		product_id,
		quantity,
		total_amount,
		order_date
	)
VALUES (
		(
			SELECT user_id
			FROM users
			WHERE username = 'user1'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product A'
		),
		2,
		199.98,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user2'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product B'
		),
		1,
		49.99,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user3'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product C'
		),
		3,
		74.97,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user4'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product D'
		),
		1,
		129.99,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user2'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product E'
		),
		2,
		159.98,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user3'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product F'
		),
		1,
		39.99,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user4'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product G'
		),
		4,
		79.96,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user5'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product H'
		),
		2,
		299.98,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user6'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product I'
		),
		1,
		69.99,
		'2023-07-08'
	),
	(
		(
			SELECT user_id
			FROM users
			WHERE username = 'user1'
		),
		(
			SELECT product_id
			FROM products
			WHERE name = 'Product J'
		),
		3,
		104.97,
		'2023-07-08'
	);
