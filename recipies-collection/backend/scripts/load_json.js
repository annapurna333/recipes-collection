const fs = require('fs');
const path = require('path');
const JSON5 = require('json5');
const { pool } = require('../src/db');

function toIntOrNull(v) {
	if (v === null || v === undefined) return null;
	const n = Number(v);
	return Number.isFinite(n) ? Math.trunc(n) : null;
}
function toFloatOrNull(v) {
	if (v === null || v === undefined) return null;
	const n = Number(v);
	return Number.isFinite(n) ? n : null;
}
function toStrOrNull(v) {
	return typeof v === 'string' ? v : null;
}

function iterRecords(data) {
	if (Array.isArray(data)) return data.filter((x) => x && typeof x === 'object');
	if (data && typeof data === 'object') return Object.values(data).filter((x) => x && typeof x === 'object');
	throw new Error('Unsupported JSON top-level structure');
}

async function main() {
	const input = process.argv[2] || path.join(process.cwd(), 'docs', 'US_recipes.json');
	const raw = fs.readFileSync(input, 'utf-8');
	const json = JSON5.parse(raw);
	const rows = [];
	for (const rec of iterRecords(json)) {
		const nutrients = typeof rec.nutrients === 'object' && rec.nutrients !== null ? rec.nutrients : null;
		rows.push({
			title: toStrOrNull(rec.title) || '',
			cuisine: toStrOrNull(rec.cuisine),
			rating: toFloatOrNull(rec.rating),
			prep_time: toIntOrNull(rec.prep_time),
			cook_time: toIntOrNull(rec.cook_time),
			total_time: toIntOrNull(rec.total_time),
			description: toStrOrNull(rec.description),
			nutrients: nutrients,
			serves: toStrOrNull(rec.serves),
		});
	}

	const client = await pool.connect();
	try {
		await client.query('BEGIN');
		const text = `INSERT INTO recipes
			(cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves)
			VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`;
		for (const r of rows) {
			await client.query(text, [
				r.cuisine,
				r.title,
				r.rating,
				r.prep_time,
				r.cook_time,
				r.total_time,
				r.description,
				r.nutrients,
				r.serves,
			]);
		}
		await client.query('COMMIT');
		console.log(`Inserted ${rows.length} rows from ${input}`);
	} catch (e) {
		await client.query('ROLLBACK');
		throw e;
	} finally {
		client.release();
	}
}

main().catch((e) => {
	console.error(e);
	process.exit(1);
}); 