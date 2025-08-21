const express = require('express');
const router = express.Router();
const { pool } = require('../db');

function parseIntOr(value, fallback) {
	const n = parseInt(value, 10);
	return Number.isFinite(n) ? n : fallback;
}

function parseComparison(expr) {
	if (!expr || typeof expr !== 'string') return null;
	let op = '=';
	let rest = expr.trim();
	for (const cand of ['>=', '<=', '>', '<', '=']) {
		if (rest.startsWith(cand)) {
			op = cand;
			rest = rest.slice(cand.length);
			break;
		}
	}
	const num = Number(rest);
	if (!Number.isFinite(num)) return null;
	return { op, num };
}

router.get('/recipes', async (req, res) => {
	try {
		const page = parseIntOr(req.query.page, 1);
		const limit = Math.min(parseIntOr(req.query.limit, 10), 100);
		const offset = (page - 1) * limit;

		const { rows: countRows } = await pool.query('SELECT COUNT(*)::int AS total FROM recipes');
		const total = countRows[0].total;

		const { rows } = await pool.query(
			`SELECT id, cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves
			 FROM recipes
			 ORDER BY rating DESC NULLS LAST
			 OFFSET $1 LIMIT $2`,
			[offset, limit]
		);
		res.json({ page, limit, total, data: rows });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Internal Server Error' });
	}
});

router.get('/recipes/search', async (req, res) => {
	try {
		const { title, cuisine, calories, total_time, rating } = req.query;
		const where = [];
		const params = [];

		if (title) {
			params.push(`%${title}%`);
			where.push(`title ILIKE $${params.length}`);
		}
		if (cuisine) {
			params.push(cuisine);
			where.push(`cuisine = $${params.length}`);
		}

		if (calories) {
			const c = parseComparison(calories);
			if (c) {
				params.push(c.num);
				where.push(`(nutrients->>'calories')::text ~ '^[0-9]+' AND CAST(regexp_replace(nutrients->>'calories', '[^0-9]', '', 'g') AS int) ${c.op} $${params.length}`);
			}
		}
		if (total_time) {
			const t = parseComparison(total_time);
			if (t) {
				params.push(t.num);
				where.push(`total_time ${t.op} $${params.length}`);
			}
		}
		if (rating) {
			const r = parseComparison(rating);
			if (r) {
				params.push(r.num);
				where.push(`rating ${r.op} $${params.length}`);
			}
		}

		const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
		const { rows } = await pool.query(
			`SELECT id, cuisine, title, rating, prep_time, cook_time, total_time, description, nutrients, serves
			 FROM recipes
			 ${whereSql}
			 ORDER BY rating DESC NULLS LAST`,
			params
		);
		res.json({ data: rows });
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: 'Internal Server Error' });
	}
});

module.exports = router; 