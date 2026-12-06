import frappeUIPreset from "frappe-ui/tailwind";
import { content } from "frappe-ui/tailwind";

/** @type {import('tailwindcss').Config} */
export default {
	presets: [frappeUIPreset],
	content: [...content, "./index.html", "./src/**/*.{vue,js,ts,jsx,tsx}"],
};
