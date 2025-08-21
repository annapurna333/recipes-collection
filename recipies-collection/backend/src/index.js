const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
dotenv.config();

const { pool } = require('./db');
const recipesRouter = require('./routes/recipes');

const app = express();
app.use(express.json());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*'}));

app.get('/health', async (_req, res) => {
	try {
		await pool.query('SELECT 1');
		res.json({ status: 'ok' });
	} catch (e) {
		res.status(500).json({ status: 'error', error: e.message });
	}
});

app.use('/api', recipesRouter);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
	console.log(`API listening on http://localhost:${port}`);
}); 