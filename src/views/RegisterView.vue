<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import api from "../services/api";

const router = useRouter();

const name = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const errorMessage = ref("");

const register = async () => {
    errorMessage.value = "";

    if (!name.value || !email.value || !password.value) {
        errorMessage.value = "Please fill all fields";
        return;
    }

    if (password.value !== confirmPassword.value) {
        errorMessage.value = "Passwords do not match";
        return;
    }

    try {
        await api.post("/auth/register", {
            name: name.value,
            email: email.value,
            password: password.value,
        });

        router.push("/");
    } catch (err: any) {
        errorMessage.value =
            err.response?.data?.message || "Registration failed";
    }
};
</script>

<template>
    <div class="h-screen flex items-center justify-center bg-gray-100">
        <div class="bg-white p-8 rounded shadow w-80">

            <h1 class="text-2xl font-bold mb-4">Register</h1>

            <div v-if="errorMessage" class="bg-red-100 text-red-600 text-sm p-2 mb-3 rounded">
                {{ errorMessage }}
            </div>

            <input v-model="name" placeholder="Name" class="border p-2 w-full mb-3" />

            <input v-model="email" placeholder="Email" class="border p-2 w-full mb-3" />

            <input v-model="password" type="password" placeholder="Password" class="border p-2 w-full mb-3" />

            <input v-model="confirmPassword" type="password" placeholder="Confirm Password"
                class="border p-2 w-full mb-4" />

            <button @click="register" class="bg-blue-500 text-white w-full py-2 rounded mb-3">
                Register
            </button>

            <div class="text-sm text-center">
                Already have an account?
                <span @click="router.push('/')" class="text-blue-500 cursor-pointer hover:underline">
                    Login
                </span>
            </div>

        </div>
    </div>
</template>