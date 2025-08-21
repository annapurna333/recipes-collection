import React, { useEffect, useMemo, useState } from 'react'
import axios from 'axios'

function StarRating({ value }) {
	const full = Math.round(Number(value) || 0)
	return (
		<div className="text-yellow-500">
			{'★★★★★☆☆☆☆☆'.slice(5 - Math.min(full, 5), 10 - Math.min(full, 5))}
		</div>
	)
}

function NutrientsTable({ nutrients }) {
	if (!nutrients) return null
	const keys = [
		'calories',
		'carbohydrateContent',
		'cholesterolContent',
		'fiberContent',
		'proteinContent',
		'saturatedFatContent',
		'sodiumContent',
		'sugarContent',
		'fatContent',
	]
	return (
		<table className="w-full text-sm">
			<tbody>
				{keys.map((k) => (
					<tr key={k}>
						<td className="py-1 pr-3 font-medium capitalize">{k.replace(/Content$/, '')}</td>
						<td className="py-1 text-gray-700">{nutrients[k] ?? '-'}</td>
					</tr>
				))}
			</tbody>
		</table>
	)
}

export default function App() {
	const [recipes, setRecipes] = useState([])
	const [page, setPage] = useState(1)
	const [limit, setLimit] = useState(15)
	const [total, setTotal] = useState(0)
	const [loading, setLoading] = useState(false)
	const [selected, setSelected] = useState(null)

	const [title, setTitle] = useState('')
	const [cuisine, setCuisine] = useState('')
	const [ratingExpr, setRatingExpr] = useState('')
	const [caloriesExpr, setCaloriesExpr] = useState('')
	const [totalTimeExpr, setTotalTimeExpr] = useState('')

	useEffect(() => {
		setLoading(true)
		axios
			.get(`/api/recipes`, { params: { page, limit } })
			.then((res) => {
				setRecipes(res.data.data)
				setTotal(res.data.total)
			})
			.finally(() => setLoading(false))
	}, [page, limit])

	const pages = useMemo(() => Math.max(1, Math.ceil(total / limit)), [total, limit])

	function search() {
		const params = {}
		if (title) params.title = title
		if (cuisine) params.cuisine = cuisine
		if (ratingExpr) params.rating = ratingExpr.trim()
		if (caloriesExpr) params.calories = caloriesExpr.trim()
		if (totalTimeExpr) params.total_time = totalTimeExpr.trim()
		setLoading(true)
		axios
			.get(`/api/recipes/search`, { params })
			.then((res) => {
				setRecipes(res.data.data)
				setTotal(res.data.data.length)
				setPage(1)
			})
			.finally(() => setLoading(false))
	}

	return (
		<div className="max-w-6xl mx-auto p-4">
			<h1 className="text-2xl font-bold mb-4">Recipes</h1>

			<div className="grid grid-cols-1 md:grid-cols-6 gap-2 mb-4">
				<input className="border p-2" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
				<input className="border p-2" placeholder="Cuisine" value={cuisine} onChange={(e) => setCuisine(e.target.value)} />
				<input className="border p-2" placeholder="Rating (e.g., >=4.5)" value={ratingExpr} onChange={(e) => setRatingExpr(e.target.value)} />
				<input className="border p-2" placeholder="Calories (e.g., <=400)" value={caloriesExpr} onChange={(e) => setCaloriesExpr(e.target.value)} />
				<input className="border p-2" placeholder="Total Time (e.g., <=60)" value={totalTimeExpr} onChange={(e) => setTotalTimeExpr(e.target.value)} />
				<button className="bg-blue-600 text-white px-4 py-2" onClick={search}>Search</button>
			</div>

			<div className="flex items-center justify-between mb-2">
				<div className="text-sm text-gray-600">Total: {total}</div>
				<div className="flex items-center gap-2">
					<label className="text-sm">Per page</label>
					<select className="border p-1" value={limit} onChange={(e) => setLimit(Number(e.target.value))}>
						<option value={10}>10</option>
						<option value={20}>20</option>
						<option value={30}>30</option>
						<option value={50}>50</option>
					</select>
					<div className="flex gap-2">
						<button className="border px-2 py-1" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))}>Prev</button>
						<span className="text-sm pt-2">{page}/{pages}</span>
						<button className="border px-2 py-1" disabled={page >= pages} onClick={() => setPage((p) => Math.min(pages, p + 1))}>Next</button>
					</div>
				</div>
			</div>

			<div className="overflow-x-auto bg-white shadow">
				<table className="min-w-full">
					<thead className="bg-gray-100">
						<tr>
							<th className="text-left p-2">Title</th>
							<th className="text-left p-2">Cuisine</th>
							<th className="text-left p-2">Rating</th>
							<th className="text-left p-2">Total Time</th>
							<th className="text-left p-2">Serves</th>
						</tr>
					</thead>
					<tbody>
						{!loading && recipes.length === 0 && (
							<tr><td className="p-4 text-center text-gray-500" colSpan="5">No results found</td></tr>
						)}
						{loading && (
							<tr><td className="p-4 text-center text-gray-500" colSpan="5">Loading...</td></tr>
						)}
						{recipes.map((r) => (
							<tr key={r.id} className="border-t hover:bg-blue-50 cursor-pointer" onClick={() => setSelected(r)}>
								<td className="p-2 max-w-xs truncate" title={r.title}>{r.title}</td>
								<td className="p-2">{r.cuisine || '-'}</td>
								<td className="p-2"><StarRating value={r.rating} /></td>
								<td className="p-2">{r.total_time ?? '-'}</td>
								<td className="p-2">{r.serves || '-'}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{selected && (
				<div className="fixed inset-0 bg-black/30 flex" onClick={() => setSelected(null)}>
					<div className="ml-auto h-full w-full max-w-md bg-white p-4 overflow-y-auto" onClick={(e) => e.stopPropagation()}>
						<div className="flex items-center justify-between mb-2">
							<h2 className="text-xl font-semibold">{selected.title} <span className="text-gray-500">({selected.cuisine || '-'})</span></h2>
							<button className="text-gray-600" onClick={() => setSelected(null)}>✕</button>
						</div>
						<div className="space-y-2">
							<div><span className="font-medium">Description:</span> <span className="text-gray-700">{selected.description || '-'}</span></div>
							<div>
								<div className="font-medium">Total Time: {selected.total_time ?? '-'}</div>
								<details className="mt-1">
									<summary className="cursor-pointer text-sm text-gray-600">Show prep & cook time</summary>
									<div className="text-sm text-gray-700">Prep Time: {selected.prep_time ?? '-'}</div>
									<div className="text-sm text-gray-700">Cook Time: {selected.cook_time ?? '-'}</div>
								</details>
							</div>
							<div className="mt-2">
								<div className="font-medium mb-1">Nutrients</div>
								<NutrientsTable nutrients={selected.nutrients} />
							</div>
						</div>
					</div>
				</div>
			)}
		</div>
	)
} 