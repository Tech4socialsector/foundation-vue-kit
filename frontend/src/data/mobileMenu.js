import { ref } from "vue";

// The phone's menu drawer (MobileShell). Shared so Home can open it onto a module.
export const showMobileMenu = ref(false);

export function openMobileMenu() {
	showMobileMenu.value = true;
}
