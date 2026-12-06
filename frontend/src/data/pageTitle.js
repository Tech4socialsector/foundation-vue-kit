import { ref } from "vue";

// The current page's title, shown in the top bar / breadcrumbs. Pages set it
// themselves (DoctypeList/DoctypeForm once their doctype or record is known).
export const pageTitle = ref("");

export function setPageTitle(title) {
	pageTitle.value = title;
}
