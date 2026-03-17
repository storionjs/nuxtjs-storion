# nuxtjs-storion

A Todo app built with **Nuxt** and **Storion**, matching the behavior of the Angular Storion demo. Todos are stored in the browser via Storion (localStorage).

## Features

- Add, edit, complete, and delete todos
- Persistence with Storion (localStorage)
- Active/completed counts in the footer
- Same UI and behavior as `angular-storion`

## Setup

Install dependencies (from repo root or from this directory):

```bash
cd nuxtjs-storion
npm install
```

Ensure the `storion` package is built:

```bash
cd ../storion && npm run build && cd ../nuxtjs-storion
```

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build

```bash
npm run build
```

## Preview production build

```bash
npm run preview
```

## Project structure

- `app/app.vue` – Root component (wraps `<NuxtPage />`).
- `app/pages/index.vue` – Main todo page (add/list/edit/delete, footer).
- `app/composables/useTodoService.ts` – Storion-backed todo service (init, CRUD, counts).

Storion runs only on the client; the composable initializes the DB in `onMounted` and uses dynamic `import('storion')` to avoid SSR issues.
