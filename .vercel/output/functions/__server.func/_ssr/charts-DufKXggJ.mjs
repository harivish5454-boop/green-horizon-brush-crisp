import { o as __toESM } from "../_runtime.mjs";
import { Q as require_react, T as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as compactInr } from "./engine-B8Gqu1lL.mjs";
import { a as CartesianGrid, c as Cell, d as Legend, i as XAxis, l as ResponsiveContainer, n as BarChart, o as Bar, r as YAxis, s as Pie, t as PieChart, u as Tooltip } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/charts-DufKXggJ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var NAVY = "#0c2340";
var TEAL = "#0f6e6b";
var WARN = "#9a6700";
var BAD = "#b42318";
var GOOD = "#1f7a4d";
var MUTED = "#8b97a6";
var INK = "#122033";
function useMounted() {
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setReady(true), []);
	return ready;
}
function Frame({ children, height = 256 }) {
	if (!useMounted()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full rounded-lg bg-chip",
		style: { height }
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "w-full",
		style: { height },
		children
	});
}
function tip(value) {
	const n = typeof value === "number" ? value : Number(value);
	return Number.isFinite(n) ? compactInr(n) : String(value ?? "");
}
function ExpiryChart({ data, onPick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
		width: "100%",
		height: "100%",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
			data,
			margin: {
				top: 8,
				right: 8,
				left: 0,
				bottom: 0
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
					stroke: "#e1e6ec",
					vertical: false
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
					dataKey: "label",
					tick: {
						fill: MUTED,
						fontSize: 11
					},
					interval: 0,
					angle: -35,
					height: 56,
					textAnchor: "end"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
					tick: {
						fill: MUTED,
						fontSize: 11
					},
					tickFormatter: (v) => compactInr(Number(v)),
					width: 72
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
					formatter: tip,
					labelStyle: { color: INK }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "amount",
					name: "Expiring amount",
					fill: NAVY,
					radius: [
						4,
						4,
						0,
						0
					],
					cursor: "pointer",
					onClick: (row) => onPick(String(row.key ?? ""))
				})
			]
		})
	}) });
}
function BankChart({ data, exposureName = "Issued exposure" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
		width: "100%",
		height: "100%",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
			data,
			layout: "vertical",
			margin: {
				top: 8,
				right: 8,
				left: 8,
				bottom: 0
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
					stroke: "#e1e6ec",
					horizontal: false
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
					type: "number",
					tick: {
						fill: MUTED,
						fontSize: 11
					},
					tickFormatter: (v) => compactInr(Number(v))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
					type: "category",
					dataKey: "name",
					width: 48,
					tick: {
						fill: INK,
						fontSize: 12
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { formatter: tip }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "exposure",
					name: exposureName,
					fill: TEAL,
					radius: [
						0,
						4,
						4,
						0
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "available",
					name: "Available limit",
					radius: [
						0,
						4,
						4,
						0
					],
					children: data.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: row.critical ? BAD : row.warn ? WARN : NAVY }, row.name))
				})
			]
		})
	}) });
}
function Donut({ data }) {
	const colors = [
		NAVY,
		TEAL,
		"#3d6d8c",
		WARN,
		GOOD,
		"#6b5b4b",
		MUTED
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
		width: "100%",
		height: "100%",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(PieChart, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pie, {
				data,
				dataKey: "value",
				nameKey: "name",
				innerRadius: 52,
				outerRadius: 80,
				paddingAngle: 2,
				children: data.map((row, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cell, { fill: colors[i % colors.length] }, row.name))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { formatter: tip }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {})
		] })
	}) });
}
function CompareChart({ data }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
		width: "100%",
		height: "100%",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
			data,
			margin: {
				top: 8,
				right: 8,
				left: 0,
				bottom: 0
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
					stroke: "#e1e6ec",
					vertical: false
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
					dataKey: "name",
					tick: {
						fill: MUTED,
						fontSize: 11
					}
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
					tick: {
						fill: MUTED,
						fontSize: 11
					},
					tickFormatter: (v) => compactInr(Number(v)),
					width: 72
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { formatter: tip }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Legend, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "issued",
					name: "Issued exposure",
					fill: NAVY,
					radius: [
						4,
						4,
						0,
						0
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
					dataKey: "received",
					name: "Received protection",
					fill: TEAL,
					radius: [
						4,
						4,
						0,
						0
					]
				})
			]
		})
	}) });
}
function HBars({ data, color = TEAL, format = "inr" }) {
	const fmt = (value) => format === "count" ? String(Math.round(Number(value) || 0)) : tip(value);
	const height = Math.min(560, Math.max(256, data.length * 28 + 40));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Frame, {
		height,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BarChart, {
				data,
				layout: "vertical",
				margin: {
					top: 8,
					right: 12,
					left: 8,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						stroke: "#e1e6ec",
						horizontal: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						type: "number",
						tick: {
							fill: MUTED,
							fontSize: 11
						},
						tickFormatter: (v) => fmt(v)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						type: "category",
						dataKey: "name",
						width: 132,
						tick: {
							fill: INK,
							fontSize: 11
						},
						tickFormatter: (value) => {
							const text = String(value);
							return text.length > 18 ? `${text.slice(0, 17)}…` : text;
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, { formatter: fmt }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
						dataKey: "value",
						name: format === "count" ? "Count" : "Amount",
						fill: color,
						radius: [
							0,
							4,
							4,
							0
						]
					})
				]
			})
		})
	});
}
//#endregion
export { HBars as a, ExpiryChart as i, CompareChart as n, Donut as r, BankChart as t };
