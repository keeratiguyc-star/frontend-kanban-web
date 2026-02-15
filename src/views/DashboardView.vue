<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";
import api from "../services/api";
import { computed } from "vue";

const router = useRouter();
const authStore = useAuthStore();

const boards = ref([]);
const newBoardName = ref("");
const currentUser = ref<any>(null);

const notifications = ref<any[]>([]);
const showNotifications = ref(false);

const unreadCount = computed(() =>
    notifications.value.filter(n => !n.is_read).length
);

const fetchNotifications = async () => {
    const res = await api.get("/notifications");
    notifications.value = res.data;
};

const toggleNotifications = () => {
    showNotifications.value = !showNotifications.value;
};

const markAsRead = async (id: number) => {
    await api.patch(`/notifications/${id}/read`);
    fetchNotifications();
};

const fetchBoards = async () => {
    const res = await api.get("/boards");
    boards.value = res.data;
};

const fetchCurrentUser = async () => {
    try {
        const res = await api.get("/users/me");
        currentUser.value = res.data;
    } catch (error) {
        console.error("Failed to fetch user:", error);
    }
};

const createBoard = async () => {
    await api.post("/boards", { name: newBoardName.value });
    newBoardName.value = "";
    fetchBoards();
};

const deleteBoard = async (boardId: string) => {
    const confirmDelete = confirm("Are you sure you want to delete this board?");
    if (!confirmDelete) return;

    await api.delete(`/boards/${boardId}`);
    fetchBoards();
};

const editingBoardId = ref<string | null>(null);
const editedBoardName = ref("");

const startEdit = (board: any) => {
    editingBoardId.value = board.id;
    editedBoardName.value = board.name;
};

const cancelEdit = () => {
    editingBoardId.value = null;
    editedBoardName.value = "";
};

const updateBoard = async (boardId: string) => {
    if (!editedBoardName.value.trim()) return;

    await api.put(`/boards/${boardId}`, {
        name: editedBoardName.value,
    });

    editingBoardId.value = null;
    editedBoardName.value = "";
    fetchBoards();
};

const logout = async () => {
    authStore.logout();
    router.push("/");
};

onMounted(() => {
    fetchBoards();
    fetchCurrentUser();
    fetchNotifications();
});
</script>

<template>
    <div class="min-h-screen bg-gray-50 flex flex-col">

        <!-- Top Navbar -->
        <div class="bg-white border-b px-8 py-4 flex justify-between items-center shadow-sm">

            <h1 class="text-2xl font-semibold text-gray-800">
                Your Boards
            </h1>

            <!-- User Section -->
            <div class="flex items-center gap-4 relative">

                <!-- 🔔 Notification -->
                <div class="relative">

                    <button @click="toggleNotifications"
                        class="relative text-gray-600 hover:text-blue-600 text-lg transition">
                        🔔

                        <span v-if="unreadCount > 0"
                            class="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] px-1.5 rounded-full">
                            {{ unreadCount }}
                        </span>
                    </button>

                    <!-- Dropdown -->
                    <div v-if="showNotifications"
                        class="absolute right-0 mt-2 w-80 bg-white shadow-xl rounded-xl p-4 max-h-96 overflow-y-auto z-50">

                        <div v-if="notifications.length === 0" class="text-sm text-gray-400">
                            No notifications
                        </div>

                        <div v-for="n in notifications" :key="n.id"
                            class="p-2 rounded-lg text-sm cursor-pointer transition"
                            :class="n.is_read ? 'bg-gray-50' : 'bg-blue-50'" @click="markAsRead(n.id)">

                            <div class="text-gray-800">
                                {{ n.message }}
                            </div>

                            <div class="text-xs text-gray-400 mt-1">
                                {{ new Date(n.created_at).toLocaleString() }}
                            </div>

                        </div>

                    </div>

                </div>

                <!-- Logged In Text -->
                <div class="text-sm text-gray-600">
                    Logged in as
                    <span class="font-semibold text-gray-800">
                        {{ currentUser?.name }}
                    </span>
                </div>

                <!-- Logout -->
                <button @click="logout"
                    class="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm transition">
                    Logout
                </button>

            </div>
        </div>

        <!-- Content -->
        <div class="flex-1 p-8">

            <!-- Create Board -->
            <div class="bg-white p-6 rounded-xl shadow-sm mb-8 flex items-center gap-4">

                <input v-model="newBoardName" placeholder="Enter board name..."
                    class="flex-1 border rounded-lg px-4 py-2 focus:ring-2 focus:ring-blue-400 outline-none" />

                <button @click="createBoard"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition">
                    Create Board
                </button>

            </div>

            <!-- Boards Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                <div v-for="board in boards" :key="board.id"
                    class="bg-white rounded-xl shadow-sm p-6 hover:shadow-md transition relative group">

                    <!-- Action Buttons -->
                    <div class="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition">

                        <!-- Edit -->
                        <button @click.stop="startEdit(board)"
                            class="text-gray-400 hover:text-blue-500 transition text-sm">
                            ✏️
                        </button>

                        <!-- Delete -->
                        <button @click.stop="deleteBoard(board.id)"
                            class="text-gray-400 hover:text-red-500 transition text-sm">
                            ✕
                        </button>

                    </div>

                    <!-- 🟢 Normal View -->
                    <div v-if="editingBoardId !== board.id">

                        <div @click="$router.push(`/boards/${board.id}`)"
                            class="cursor-pointer text-lg font-semibold text-gray-800">
                            {{ board.name }}
                        </div>

                        <div class="mt-2 text-sm text-gray-500">
                            Click to open board
                        </div>

                    </div>

                    <!-- 🔵 Edit Mode -->
                    <div v-else class="flex flex-col gap-3">

                        <input v-model="editedBoardName"
                            class="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 outline-none" />

                        <div class="flex gap-2">
                            <button @click="updateBoard(board.id)"
                                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1 rounded-lg text-sm">
                                Save
                            </button>

                            <button @click="cancelEdit"
                                class="bg-gray-200 hover:bg-gray-300 px-4 py-1 rounded-lg text-sm">
                                Cancel
                            </button>
                        </div>

                    </div>

                </div>

            </div>

        </div>

    </div>
</template>