<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const email = ref("");
const password = ref("");

const login = async () => {
  const res = await api.post("/auth/login", {
    email: email.value,
    password: password.value,
  });

  localStorage.setItem("token", res.data.token);
  router.push("/dashboard");
};
</script>

<template>
  <div class="h-screen flex items-center justify-center bg-gray-100">
    <div class="bg-white p-8 rounded shadow w-80">
      <h1 class="text-2xl font-bold mb-4">Login</h1>

      <input v-model="email" placeholder="Email" class="border p-2 w-full mb-3" />

      <input v-model="password" type="password" placeholder="Password" class="border p-2 w-full mb-4" />

      <button @click="login" class="bg-blue-500 text-white w-full py-2 rounded">
        Login
      </button>
      <div class="text-center mt-4 text-sm text-gray-600">
        Don't have an account?
        <span @click="$router.push('/register')" class="text-blue-600 hover:underline cursor-pointer">
          Register
        </span>
      </div>
    </div>
  </div>
</template>