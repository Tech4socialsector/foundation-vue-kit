import { createPinia } from "pinia";
import { createApp } from "vue";
import { FrappeUI } from "frappe-ui";
import App from "./App.vue";
import router from "./router";
import "./style.css";

const app = createApp(App);

router.onError((error, to) => {
	console.error("Navigation error", to?.fullPath, error);
});
app.config.errorHandler = (error, instance, info) => {
	console.error("Render error", info, error);
};

app.use(router);
app.use(createPinia());
app.use(FrappeUI);

app.mount("#app");
