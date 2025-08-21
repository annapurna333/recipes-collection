const { pool } = require('../src/db');

async function main() {
	const sql = `
	CREATE TABLE IF NOT EXISTS recipes (
		id SERIAL PRIMARY KEY,
		cuisine VARCHAR(255),
		title VARCHAR(255) NOT NULL,
		rating FLOAT,
		prep_time INTEGER,
		cook_time INTEGER,
		total_time INTEGER,
		description TEXT,
		nutrients JSONB,
		serves VARCHAR(255)
	);
	`;
	await pool.query(sql);
	console.log('Created table recipes');
	await pool.end();
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
}); 