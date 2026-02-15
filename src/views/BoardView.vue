<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRoute } from "vue-router";
import api from "../services/api";

const route = useRoute();
const boardId = route.params.id;

const board = ref<any>(null);
const columns = ref<any[]>([]);

const editingColumnId = ref<string | null>(null);
const editingName = ref("");

const editingTaskId = ref<string | null>(null);
const editingTaskTitle = ref("");
const editingTaskDescription = ref("");
const movingTaskId = ref<string | null>(null);

const allUsers = ref([]);
const selectedUser = ref("");

const fetchUsers = async () => {
  const res = await api.get("/users");
  allUsers.value = res.data;
};

const addMember = async () => {
  if (!selectedUser.value) return;

  await api.post(`/boards/${boardId}/members`, {
    userId: selectedUser.value,
  });

  await fetchBoard();
};

const fetchBoard = async () => {
  const res = await api.get(`/boards/${boardId}/full`);
  board.value = res.data;
  columns.value = res.data.columns;
};

const handleAddColumn = async () => {
  try {
    const name = prompt("Column name?");
    if (!name) return;

    const res = await api.post(`/boards/${boardId}/columns`, {
      name,
    });

    // เพิ่ม column ใหม่เข้า state ทันที
    columns.value.push({
      ...res.data,
      tasks: [],
    });
  } catch (err) {
    console.error("Error creating column:", err);
  }
};

const handleDeleteColumn = async (columnId: string) => {
  const confirmDelete = confirm("Delete this column?");
  if (!confirmDelete) return;

  try {
    await api.delete(`/boards/${boardId}/columns/${columnId}`);

    // เอา column ออกจาก state
    columns.value = columns.value.filter((col) => col.id !== columnId);
  } catch (err) {
    console.error("Error deleting column:", err);
  }
};

const startEditing = (column: any) => {
  editingColumnId.value = column.id;
  editingName.value = column.name;
};

const saveColumnName = async (columnId: string) => {
  if (!editingName.value.trim()) {
    editingColumnId.value = null;
    return;
  }

  try {
    const res = await api.put(`/boards/${boardId}/columns/${columnId}`, {
      name: editingName.value,
    });

    // update state
    const index = columns.value.findIndex((c) => c.id === columnId);
    if (index !== -1) {
      columns.value[index].name = res.data.name;
    }
  } catch (err) {
    console.error("Rename error:", err);
  }

  editingColumnId.value = null;
};

const cancelEditing = () => {
  editingColumnId.value = null;
};

const handleAddTask = async (columnId: string) => {
  const title = prompt("Task title?");
  if (!title) return;

  const res = await api.post(`/boards/${boardId}/columns/${columnId}/tasks`, {
    title,
  });

  const column = columns.value.find((c) => c.id === columnId);
  column.tasks.push(res.data);
};

const startEditTask = (task: any) => {
  editingTaskId.value = task.id;
  editingTaskTitle.value = task.title;
  editingTaskDescription.value = task.description || "";
};

const saveTask = async (taskId: string, columnId: string) => {
  if (!editingTaskTitle.value.trim()) {
    editingTaskId.value = null;
    return;
  }

  const res = await api.patch(`/tasks/${taskId}`, {
    title: editingTaskTitle.value,
    description: editingTaskDescription.value,
  });

  const column = columns.value.find((c) => c.id === columnId);
  const task = column.tasks.find((t) => t.id === taskId);

  task.title = res.data.title;
  task.description = res.data.description;

  editingTaskId.value = null;
};

const handleDeleteTask = async (taskId: string, columnId: string) => {
  const confirmDelete = confirm("Delete task?");
  if (!confirmDelete) return;

  await api.delete(`/boards/${boardId}/tasks/${taskId}`);

  const column = columns.value.find((c) => c.id === columnId);
  column.tasks = column.tasks.filter((t) => t.id !== taskId);
};

const moveTask = async (
  taskId: string,
  fromColumnId: string,
  toColumnId: string,
) => {
  if (fromColumnId === toColumnId) return;

  await api.patch(`/tasks/${taskId}/move`, {
    column_id: toColumnId,
    new_position: 9999,
  });

  const fromColumn = columns.value.find((c) => c.id === fromColumnId);
  const toColumn = columns.value.find((c) => c.id === toColumnId);

  const taskIndex = fromColumn.tasks.findIndex((t) => t.id === taskId);
  const task = fromColumn.tasks[taskIndex];

  fromColumn.tasks.splice(taskIndex, 1);
  toColumn.tasks.push(task);

  movingTaskId.value = null;
};

const assignUser = async (taskId: string, event: Event) => {
  const userId = (event.target as HTMLSelectElement).value;
  if (!userId) return;

  await api.post(`/tasks/${taskId}/assign`, {
    userId: userId,
  });

  fetchBoard(); // reload
};

onMounted(() => {
  fetchBoard();
  fetchUsers();
});
</script>

<template>
  <div class="h-screen flex flex-col bg-gray-50">

    <!-- HEADER -->
    <div class="bg-white border-b px-6 py-4 flex justify-between items-center">

      <!-- Left -->
      <div class="flex items-center gap-4">
        <button @click="$router.push('/dashboard')" class="text-gray-500 hover:text-blue-600 text-sm transition">
          ← Back
        </button>

        <h1 class="text-2xl font-semibold text-gray-800">
          {{ board?.name }}
        </h1>
      </div>

      <!-- Right Side (Add Member) -->
      <div class="flex gap-2 items-center">
        <select v-model="selectedUser"
          class="border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-400 outline-none">
          <option disabled value="">Add member</option>
          <option v-for="user in allUsers" :key="user.id" :value="user.id">
            {{ user.name }}
          </option>
        </select>

        <button @click="addMember"
          class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition">
          Add
        </button>
      </div>

    </div>

    <!-- COLUMNS -->
    <div class="flex gap-6 p-6 overflow-x-auto flex-1">

      <div v-for="column in columns" :key="column.id" class="bg-gray-100 w-80 rounded-xl p-4 flex flex-col shadow-sm">

        <!-- COLUMN HEADER -->
        <div class="flex justify-between items-center mb-4">
          <h2 class="font-semibold text-gray-700">
            {{ column.name }}
          </h2>

          <button @click="handleDeleteColumn(column.id)" class="text-gray-400 hover:text-red-500 text-sm">
            ✕
          </button>
        </div>

        <!-- TASKS -->
        <div class="flex flex-col gap-3">

          <div v-for="task in column.tasks" :key="task.id" class="bg-white rounded-xl shadow-sm p-4 space-y-3">

            <!-- EDIT MODE -->
            <div v-if="editingTaskId === task.id" class="space-y-2">

              <input v-model="editingTaskTitle" class="w-full border rounded-lg px-3 py-2 text-sm" />

              <textarea v-model="editingTaskDescription" rows="3" class="w-full border rounded-lg px-3 py-2 text-sm">
              </textarea>

              <div class="flex gap-2">
                <button @click="saveTask(task.id, column.id)" class="bg-blue-600 text-white px-3 py-1 rounded text-xs">
                  Save
                </button>

                <button @click="editingTaskId = null" class="bg-gray-200 px-3 py-1 rounded text-xs">
                  Cancel
                </button>
              </div>
            </div>

            <!-- NORMAL MODE -->
            <div v-else>

              <!-- Title -->
              <div class="font-semibold text-gray-800 cursor-pointer" @click="startEditTask(task)">
                {{ task.title }}
              </div>

              <!-- Description -->
              <div v-if="task.description" class="text-xs text-gray-500 mt-1 line-clamp-3">
                📝 {{ task.description }}
              </div>

              <!-- ASSIGNEES -->
              <div class="flex flex-wrap gap-1 mt-2">
                <span v-for="user in task.assignees" :key="user.id"
                  class="bg-blue-100 text-blue-700 text-xs px-2 py-1 rounded-full">
                  {{ user.name }}
                </span>
              </div>

              <!-- ACTION BAR -->
              <div class="flex justify-between items-center mt-3">

                <!-- Assign Dropdown -->
                <select @change="assignUser(task.id, $event)"
                  class="text-xs border rounded px-2 py-1 focus:ring-1 focus:ring-blue-400 outline-none">
                  <option value="">Assign</option>
                  <option v-for="member in board.members" :key="member.id" :value="member.id">
                    {{ member.name }}
                  </option>
                </select>

                <div class="flex gap-2 text-xs">
                  <button @click="movingTaskId = task.id" class="text-blue-500 hover:underline">
                    Move
                  </button>

                  <button @click="handleDeleteTask(task.id, column.id)" class="text-red-500 hover:underline">
                    Delete
                  </button>
                </div>

              </div>

              <!-- MOVE SELECT -->
              <div v-if="movingTaskId === task.id" class="mt-2">
                <select @change="moveTask(task.id, column.id, $event.target.value)"
                  class="w-full border rounded px-2 py-1 text-xs">
                  <option disabled selected>Move to...</option>
                  <option v-for="col in columns" :key="col.id" :value="col.id">
                    {{ col.name }}
                  </option>
                </select>
              </div>

            </div>

          </div>
        </div>

        <button @click="handleAddTask(column.id)" class="mt-4 text-sm text-blue-600 hover:text-blue-800 text-left">
          + Add Task
        </button>

      </div>

      <!-- ADD COLUMN -->
      <div class="w-80">
        <button @click="handleAddColumn"
          class="bg-white w-full p-4 rounded-xl shadow-sm hover:shadow-md text-gray-600 text-left">
          + Add Column
        </button>
      </div>

    </div>
  </div>
</template>
