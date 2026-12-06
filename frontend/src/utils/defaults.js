// A new record's (or child row's) starting values from each field's `default`,
// as desk fills them in on a new form - including Frappe's special defaults
// "Today" / "Now" and "__user".
import { dayjs } from "frappe-ui";
import { session } from "@/data/session";

const NUMBER_FIELDTYPES = new Set(["Check", "Int", "Long Int", "Float", "Currency", "Percent"]);

export function resolveDefault(field) {
	const value = field.default;
	if (value === undefined || value === null || value === "") return undefined;
	if (NUMBER_FIELDTYPES.has(field.fieldtype)) return Number(value) || 0;
	const lower = String(value).toLowerCase();
	if (lower === "today") return dayjs().format("YYYY-MM-DD");
	if (lower === "now")
		return field.fieldtype === "Time"
			? dayjs().format("HH:mm:ss")
			: dayjs().format("YYYY-MM-DD HH:mm:ss");
	if (value === "__user") return session.user;
	return value;
}

export function defaultValues(fields) {
	const values = {};
	for (const field of fields) {
		const value = resolveDefault(field);
		if (value !== undefined) values[field.fieldname] = value;
	}
	return values;
}
