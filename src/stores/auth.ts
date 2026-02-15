import { defineStore } from "pinia";
import api from "@/services/api";
import { useRouter } from "vue-router";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    user: null as any,
  }),

  actions: {
    async login(email: string, password: string) {
      const res = await api.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
    },

    logout() {
      localStorage.removeItem("token");
    },
  },
});