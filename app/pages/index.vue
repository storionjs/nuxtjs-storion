<script setup lang="ts">
import type { Todo } from '~/composables/useTodoService'

const {
  todos,
  isReady,
  completedCount,
  activeCount,
  changeLog,
  init,
  addTodo,
  updateTodo,
  deleteTodo,
  toggleCompleted,
} = useTodoService()

const newTitle = ref('')
const editingId = ref<number | null>(null)
const editTitle = ref('')

onMounted(() => {
  init()
})

function startEdit(todo: Todo) {
  editingId.value = todo.id
  editTitle.value = todo.title
}

function cancelEdit() {
  editingId.value = null
  editTitle.value = ''
}

async function saveEdit() {
  const id = editingId.value
  if (id == null) return
  const title = editTitle.value.trim()
  if (title) await updateTodo(id, { title })
  cancelEdit()
}

async function handleAddTodo() {
  const title = newTitle.value.trim()
  if (!title) return
  await addTodo(title)
  newTitle.value = ''
}

function isEditing(id: number) {
  return editingId.value === id
}
</script>

<template>
  <div class="app">
    <header>
      <h1>TODO</h1>
      <p class="subtitle">Nuxt + Storion (localStorage)</p>
    </header>

    <p v-if="!isReady" class="loading">Loading...</p>
    <template v-else>
      <div class="side-by-side">
        <section class="todo-view">
          <div class="component-box">
            <section class="add-todo">
              <input
                v-model="newTitle"
                type="text"
                placeholder="What needs to be done?"
                class="todo-input"
                @keydown.enter="handleAddTodo"
              />
              <button type="button" class="btn btn-primary" @click="handleAddTodo">Add</button>
            </section>

            <ul class="todo-list">
              <li
                v-for="todo in todos"
                :key="todo.id"
                class="todo-item"
                :class="{ completed: todo.completed }"
              >
                <input
                  type="checkbox"
                  :checked="todo.completed"
                  class="todo-checkbox"
                  @change="toggleCompleted(todo.id)"
                />
                <template v-if="isEditing(todo.id)">
                  <input
                    v-model="editTitle"
                    type="text"
                    class="todo-edit-input"
                    @keydown.enter="saveEdit"
                    @keydown.escape="cancelEdit"
                  />
                  <button type="button" class="btn btn-sm" @click="saveEdit">Save</button>
                  <button type="button" class="btn btn-sm btn-ghost" @click="cancelEdit">Cancel</button>
                </template>
                <template v-else>
                  <span class="todo-title">{{ todo.title }}</span>
                  <button
                    type="button"
                    class="btn btn-sm btn-ghost"
                    title="Edit"
                    @click="startEdit(todo)"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm btn-danger"
                    title="Delete"
                    @click="deleteTodo(todo.id)"
                  >
                    Delete
                  </button>
                </template>
              </li>
              <li v-if="todos.length === 0" class="empty">No todos yet. Add one above.</li>
            </ul>

            <footer v-if="todos.length > 0" class="footer">
              <span>{{ activeCount }} active</span>
              <span>{{ completedCount }} completed</span>
            </footer>

            <div class="component-label">Component 1</div>
          </div>
        </section>

        <aside class="log-view">
          <div class="component-box">
            <h2 class="log-title">Todos table changes</h2>
            <p class="log-hint">
              Events from <code>db.subscribe('todos', …)</code> — each change is logged below.
            </p>
            <ul class="log-list">
              <li
                v-for="entry in changeLog"
                :key="entry.time + entry.message"
                class="log-item"
              >
                <span class="log-time">{{ entry.time }}</span>
                <span class="log-message">{{ entry.message }}</span>
                <pre class="log-response">
{{ JSON.stringify(entry.response, null, 2) }}
                </pre>
              </li>
              <li v-if="changeLog.length === 0" class="log-empty">
                No events yet. Add, edit, or delete a todo to see events here.
              </li>
            </ul>

            <div class="component-label">Component 2</div>
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>

<style scoped>
.app {
  max-width: 64rem;
  margin: 0 auto;
  padding: 2rem 1rem;
  font-family: system-ui, sans-serif;
}

.side-by-side {
  display: flex;
  gap: 1.5rem;
  align-items: stretch;
}

.todo-view {
  flex: 0 1 32rem;
  min-width: 0;
}

.log-view {
  flex: 1 1 24rem;
  min-width: 16rem;
}

.component-box {
  border: 2px dotted #b0b0b0;
  border-radius: 10px;
  padding: 1rem;
  background: #f9fafb;
}

.component-label {
  margin-top: 0.35rem;
  font-size: 0.8rem;
  text-align: center;
  color: #666;
  font-style: italic;
}

header {
  margin-bottom: 1.5rem;
}

h1 {
  font-size: 1.75rem;
  font-weight: 700;
  margin: 0;
  color: #1a1a1a;
}

.subtitle {
  margin: 0.25rem 0 0;
  font-size: 0.875rem;
  color: #666;
}

.loading {
  color: #666;
}

.add-todo {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.5rem;
}

.todo-input {
  flex: 1;
  padding: 0.5rem 0.75rem;
  font-size: 1rem;
  border: 1px solid #ccc;
  border-radius: 6px;
}

.todo-input:focus {
  outline: none;
  border-color: #0d6efd;
  box-shadow: 0 0 0 2px rgba(13, 110, 253, 0.2);
}

.btn {
  padding: 0.5rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  border-radius: 6px;
  border: none;
  cursor: pointer;
}

.btn-primary {
  background: #0d6efd;
  color: white;
}

.btn-primary:hover {
  background: #0b5ed7;
}

.btn-sm {
  padding: 0.25rem 0.5rem;
  font-size: 0.8125rem;
}

.btn-ghost {
  background: transparent;
  color: #666;
}

.btn-ghost:hover {
  background: #f0f0f0;
  color: #333;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #bb2d3b;
}

.todo-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #eee;
}

.todo-item.completed .todo-title {
  text-decoration: line-through;
  color: #888;
}

.todo-checkbox {
  width: 1.125rem;
  height: 1.125rem;
  cursor: pointer;
}

.todo-title {
  flex: 1;
}

.todo-edit-input {
  flex: 1;
  padding: 0.25rem 0.5rem;
  font-size: 0.9375rem;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.empty {
  padding: 1rem;
  color: #888;
  text-align: center;
}

.footer {
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid #eee;
  font-size: 0.875rem;
  color: #666;
  display: flex;
  gap: 1rem;
}

.log-title {
  margin: 0 0 0.25rem;
  font-size: 1rem;
}

.log-hint {
  margin: 0 0 0.75rem;
  font-size: 0.8rem;
  color: #6b7280;
}

.log-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.log-item {
  padding: 0.5rem 0;
  border-bottom: 1px solid #e5e7eb;
  font-size: 0.85rem;
}

.log-item:last-child {
  border-bottom: none;
}

.log-time {
  display: block;
  color: #9ca3af;
  font-size: 0.75rem;
  margin-bottom: 0.25rem;
}

.log-message {
  font-weight: 500;
  color: #0d6efd;
}

.log-response {
  margin: 0.25rem 0 0;
  padding: 0.5rem;
  background: #ffffff;
  border-radius: 4px;
  border: 1px solid #e5e7eb;
  font-size: 0.75rem;
  white-space: pre-wrap;
  word-break: break-all;
}

.log-empty {
  padding: 1rem 0;
  color: #6b7280;
  font-style: italic;
}
</style>
