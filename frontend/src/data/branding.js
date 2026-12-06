import { computed } from "vue";
import { useCall } from "frappe-ui";
import { currentTheme } from "@/data/theme";

// App name and logos from App Setting; open to guests so the login page can use them too.
export const brandingResource = useCall({
	url: "/api/v2/method/foundation_vue_kit.api.get_app_branding",
	method: "GET",
	cacheKey: "foundation-vue-kit-branding",
});

export const appName = computed(() => brandingResource.data?.app_name || "Foundation Vue Kit");

export const appLogo = computed(() => {
	const data = brandingResource.data;
	return (currentTheme.value === "dark" ? data?.app_logo_dark : data?.app_logo) || null;
});
