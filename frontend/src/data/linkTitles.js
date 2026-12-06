// Shows a linked record by its title (the target doctype's title_field)
// instead of its ID wherever a Link value is displayed read-only: list cells
// and child-table rows. (LinkField itself already shows titles.)
//
// Titles are fetched in one batch per doctype and cached for the page's
// lifetime in a reactive map, so a render that reads linkTitle() updates by
// itself once the batch lands. Until then - or when a record has no title -
// the ID is shown.
import { reactive } from "vue";
import { call } from "frappe-ui";

const titles = reactive({});
const keyOf = (doctype, name) => `${doctype}\u0000${name}`;

export function linkTitle(doctype, name) {
	if (!doctype || !name) return name;
	return titles[keyOf(doctype, name)] || name;
}

export function isTitledLink(field) {
	return field?.fieldtype === "Link" && !!field.options;
}

async function ensureLinkTitles(doctype, names) {
	const missing = [
		...new Set(
			names.filter((n) => typeof n === "string" && n && !(keyOf(doctype, n) in titles))
		),
	];
	if (!missing.length) return;
	// Mark as asked (falls back to the ID) so concurrent renders don't ask twice.
	missing.forEach((n) => (titles[keyOf(doctype, n)] = ""));
	try {
		const map =
			(await call("foundation_vue_kit.api.get_link_titles", {
				doctype,
				names: JSON.stringify(missing),
			})) || {};
		missing.forEach((n) => (titles[keyOf(doctype, n)] = map[n] || ""));
	} catch {
		// keep showing IDs
	}
}

// Fetches the titles of every Link value in `rows` for the given fields (one
// request per linked doctype).
export function ensureTitlesForRows(rows, fields) {
	const byDoctype = {};
	for (const field of fields) {
		if (!isTitledLink(field)) continue;
		for (const row of rows || []) {
			const value = row?.[field.fieldname];
			if (value) (byDoctype[field.options] ||= []).push(value);
		}
	}
	return Promise.all(
		Object.entries(byDoctype).map(([doctype, names]) => ensureLinkTitles(doctype, names))
	);
}
