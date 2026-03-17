import type { Database, StorionChangeEvent } from 'storion'

export interface Todo {
  id: number
  title: string
  completed: boolean
}

export interface LogEntry {
  message: string
  response: StorionChangeEvent
  time: string
}

const TABLE_NAME = 'todos'

export function useTodoService() {
  const db = useState<Database | null>('storion-db', () => null)
  const todos = useState<Todo[]>('todos', () => [])
  const isReady = useState('todos-ready', () => false)
  const changeLog = useState<LogEntry[]>('todos-change-log', () => [])
  const isSubscribed = useState<boolean>('todos-subscribed', () => false)

  const completedCount = computed(() => todos.value.filter((t) => t.completed).length)
  const activeCount = computed(() => todos.value.filter((t) => !t.completed).length)

  async function refresh() {
    if (!db.value) return
    const { rows } = await db.value.query(TABLE_NAME, {
      orderBy: [{ field: 'id', direction: 'asc' }],
    })
    todos.value = (rows as unknown as Todo[]).slice()
  }

  async function init() {
    if (import.meta.server) return
    try {
      const { createDatabase } = await import('storion')
      const database = await createDatabase({
        name: 'nuxtjs-storion-todos',
        storage: 'localStorage',
      })
      db.value = database

      const tables = await database.listTables()
      if (!tables.includes(TABLE_NAME)) {
        await database.createTable(TABLE_NAME, [
          { name: 'id', type: 'int' },
          { name: 'title', type: 'string' },
          { name: 'completed', type: 'boolean' },
        ])
      }

      await refresh()

      if (!isSubscribed.value) {
        database.subscribe(TABLE_NAME, async (event) => {
          changeLog.value = [
            ...changeLog.value,
            {
              message: `todos: ${event.type}${
                event.rowId != null ? ` (id=${event.rowId})` : ''
              }`,
              response: event,
              time: new Date().toLocaleTimeString(),
            },
          ]
          await refresh()
        })
        isSubscribed.value = true
      }
    } catch (err) {
      console.error('Storion init failed', err)
    } finally {
      isReady.value = true
    }
  }

  async function addTodo(title: string) {
    if (!db.value || !title.trim()) return
    await db.value.insert(TABLE_NAME, {
      title: title.trim(),
      completed: false,
    })
    // refresh is triggered via subscription
  }

  async function updateTodo(id: number, patch: Partial<Pick<Todo, 'title' | 'completed'>>) {
    if (!db.value) return
    await db.value.update(TABLE_NAME, id, patch)
    // refresh is triggered via subscription
  }

  async function deleteTodo(id: number) {
    if (!db.value) return
    await db.value.delete(TABLE_NAME, id)
    // refresh is triggered via subscription
  }

  async function toggleCompleted(id: number) {
    const todo = todos.value.find((t) => t.id === id)
    if (todo) await updateTodo(id, { completed: !todo.completed })
  }

  return {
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
  }
}
