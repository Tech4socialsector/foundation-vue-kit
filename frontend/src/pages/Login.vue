<template>
	<component
		:is="styleComponent"
		v-if="styleComponent"
		:headline="headline"
		:description="description"
	/>
</template>

<script setup>
import { computed, defineAsyncComponent } from "vue";
import { loginSettingsResource } from "@/data/loginSettings";

const LOGIN_STYLE_LOADERS = {
	1: () => import("@/pages/login-styles/LoginPage1.vue"),
	2: () => import("@/pages/login-styles/LoginPage2.vue"),
	3: () => import("@/pages/login-styles/LoginPage3.vue"),
	4: () => import("@/pages/login-styles/LoginPage4.vue"),
	5: () => import("@/pages/login-styles/LoginPage5.vue"),
};
// Resolved once per style number so switching styles doesn't re-trigger the
// dynamic import on every render.
const LOGIN_STYLE_COMPONENTS = Object.fromEntries(
	Object.entries(LOGIN_STYLE_LOADERS).map(([n, loader]) => [n, defineAsyncComponent(loader)])
);

const activeStyle = computed(() => loginSettingsResource.data?.login_page_style || 1);
const styleComponent = computed(
	() => LOGIN_STYLE_COMPONENTS[activeStyle.value] || LOGIN_STYLE_COMPONENTS[1]
);
const headline = computed(() => loginSettingsResource.data?.login_headline || undefined);
const description = computed(() => loginSettingsResource.data?.login_description || undefined);
</script>
