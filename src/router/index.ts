import { createRouter, createWebHistory } from "vue-router";

import LoginView from "../views/LoginView.vue";
import DashboardView from "../views/DashboardView.vue";

const routes = [
  { path: "/", component: LoginView },
  {
  path: "/register",
  component: () => import("../views/RegisterView.vue"),
  },
  { path: "/dashboard", component: DashboardView },
  {
    path: "/boards/:id",
    component: () => import("../views/BoardView.vue"),
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});


export default router;