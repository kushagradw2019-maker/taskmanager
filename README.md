# ⚡ Smart Task Manager

A beautiful, responsive task management app built with **vanilla HTML, CSS & JavaScript**. No frameworks, no build step — just open `index.html` and start managing tasks.

![Smart Task Manager](https://img.shields.io/badge/version-1.0.0-6c5ce7?style=flat-square) ![License](https://img.shields.io/badge/license-MIT-00cec9?style=flat-square)

---

## ✨ Features

### Core
| Feature | Description |
|---------|-------------|
| ➕ Add Task | Create tasks with a title, priority level, and optional due date |
| 🗑 Delete Task | Remove tasks with smooth slide-out animation |
| ✅ Complete Task | Mark tasks as done — moves them to the completed section |
| ↩ Undo Completion | Restore completed tasks back to pending |
| 📊 Task Counter | Live count of total, pending, and completed tasks |
| 💾 LocalStorage | All tasks persist across browser sessions |

### Bonus
| Feature | Description |
|---------|-------------|
| 🔍 Search | Real-time search filtering by task title |
| 🎯 Priority Levels | High (🔴), Medium (🟡), Low (🟢) with colored indicators |
| 📅 Due Dates | Date picker with overdue detection |
| 🌙 Dark Mode | Beautiful dark theme with system preference detection |
| 🎨 Glassmorphism UI | Frosted glass cards with backdrop blur |
| ✨ Animations | Smooth slide-in/out, hover effects, micro-interactions |
| 📱 Responsive | Mobile-first design that works on all screen sizes |

---

## 🚀 Getting Started

### Option 1: Direct Open
Simply open `index.html` in your browser:
```
double-click index.html
```

### Option 2: Local Server (recommended)
Using VS Code Live Server, Python, or Node:
```bash
# Python
python -m http.server 8000

# Node (npx)
npx serve .
```
Then open `http://localhost:8000` in your browser.

---

## 📁 Folder Structure

```
SmartTaskManager/
├── index.html          # Main HTML entry point
├── style.css           # Complete design system & responsive styles
├── script.js           # Application logic (CRUD, localStorage, search)
├── assets/
│   └── favicon.svg     # App icon
└── README.md           # This file
```

---

## 🏗 Architecture

### Data Model
Each task is stored as a JavaScript object:
```js
{
  id: "unique-uuid",
  title: "Task description",
  priority: "low" | "medium" | "high",
  dueDate: "2026-06-20" | null,
  completed: false,
  createdAt: "2026-06-19T12:00:00.000Z",
  completedAt: null
}
```

### Core Functions
| Function | Purpose |
|----------|---------|
| `addTask()` | Creates & saves a new task |
| `deleteTask(id)` | Removes task with animation |
| `completeTask(id)` | Marks task as done |
| `undoTask(id)` | Reverts task to pending |
| `renderTasks()` | Rebuilds the task list DOM |
| `updateCounter()` | Refreshes stat badges |
| `saveTasks()` | Persists to localStorage |
| `loadTasks()` | Loads from localStorage |
| `searchTasks(query)` | Filters by title |
| `sortTasks(list)` | Priority + date sorting |
| `toggleDarkMode()` | Switches theme |

### localStorage Keys
- `smartTaskManager_tasks` — JSON array of task objects
- `smartTaskManager_darkMode` — `"true"` or `"false"`

---

## 🧪 Testing Report

| # | Test Case | Status |
|---|-----------|--------|
| 1 | Add task with title only | ✅ Pass |
| 2 | Add task with priority + due date | ✅ Pass |
| 3 | Delete a task | ✅ Pass |
| 4 | Complete a task | ✅ Pass |
| 5 | Undo a completed task | ✅ Pass |
| 6 | Search filters in real-time | ✅ Pass |
| 7 | Counter updates correctly | ✅ Pass |
| 8 | Tasks persist after refresh | ✅ Pass |
| 9 | Dark mode toggles + persists | ✅ Pass |
| 10 | Empty state messages show | ✅ Pass |
| 11 | Mobile layout (< 480px) | ✅ Pass |
| 12 | Tablet layout (480–768px) | ✅ Pass |
| 13 | Animations play smoothly | ✅ Pass |
| 14 | No console errors | ✅ Pass |
| 15 | Tab filtering works | ✅ Pass |

---

## 📸 Screenshots to Capture

1. **Home Screen** — Empty state with the gradient header
2. **Adding a Task** — Input panel filled out with priority and date
3. **Task List** — Multiple tasks with different priorities
4. **Completed Task** — Task marked as done with strikethrough
5. **Dark Mode** — Full app in dark theme
6. **Mobile View** — Browser at ~375px width

---

## 🌐 Deployment

### GitHub Pages
1. Push the project to a GitHub repository
2. Go to **Settings → Pages**
3. Set source to **main branch / root**
4. Your app will be live at `https://username.github.io/repo-name`

### Vercel
```bash
npm i -g vercel
vercel --prod
```

### Netlify
Drag and drop the project folder at [app.netlify.com/drop](https://app.netlify.com/drop)

---

## 🛠 Tech Stack

- **HTML5** — Semantic markup with accessibility attributes
- **CSS3** — Custom properties, glassmorphism, Grid/Flexbox, animations
- **JavaScript (ES6+)** — Vanilla JS, IIFE pattern, localStorage API
- **Google Fonts** — Inter typeface

---

## 📄 License

MIT License — free to use, modify, and distribute.
