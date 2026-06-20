/* ============================================================
   Smart Task Manager — Application Logic
   Author: Agent 3 (Backend Logic Agent)
   
   Modules:
     1. State Management & localStorage
     2. Task CRUD Operations
     3. Rendering & DOM Updates
     4. Search & Filter
     5. Dark Mode
     6. Event Listeners & Initialization
   ============================================================ */

(function () {
  'use strict';

  /* ==========================================================
     1. STATE MANAGEMENT & LOCAL STORAGE
     ========================================================== */

  /** localStorage keys */
  const STORAGE_KEYS = {
    TASKS: 'smartTaskManager_tasks',
    DARK_MODE: 'smartTaskManager_darkMode',
  };

  /** Application state */
  let tasks = [];
  let currentTab = 'all';     // 'all' | 'pending' | 'completed'
  let searchQuery = '';

  /**
   * Save the current tasks array to localStorage.
   */
  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.warn('Could not save tasks to localStorage:', e);
    }
  }

  /**
   * Load tasks from localStorage on startup.
   * Returns an empty array if nothing is stored.
   */
  function loadTasks() {
    try {
      const stored = localStorage.getItem(STORAGE_KEYS.TASKS);
      return stored ? JSON.parse(stored) : [];
    } catch (e) {
      console.warn('Could not load tasks from localStorage:', e);
      return [];
    }
  }

  /**
   * Generate a unique ID for a new task.
   * Uses crypto.randomUUID if available, falls back to timestamp.
   */
  function generateId() {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  /* ==========================================================
     2. TASK CRUD OPERATIONS
     ========================================================== */

  /**
   * Add a new task from the input fields.
   * Validates that the title is not empty.
   */
  function addTask() {
    const inputEl = document.getElementById('taskInput');
    const priorityEl = document.getElementById('taskPriority');
    const dueDateEl = document.getElementById('taskDueDate');

    const title = inputEl.value.trim();
    if (!title) {
      // Shake animation for empty input
      inputEl.style.animation = 'none';
      inputEl.offsetHeight; // trigger reflow
      inputEl.style.animation = 'shake 0.4s ease';
      inputEl.focus();
      return;
    }

    const newTask = {
      id: generateId(),
      title: title,
      priority: priorityEl.value,    // 'low' | 'medium' | 'high'
      dueDate: dueDateEl.value || null,
      completed: false,
      createdAt: new Date().toISOString(),
      completedAt: null,
    };

    tasks.unshift(newTask); // newest first
    saveTasks();

    // Reset input fields
    inputEl.value = '';
    dueDateEl.value = '';
    priorityEl.value = 'low';
    inputEl.focus();

    renderTasks();
    updateCounter();
  }

  /**
   * Delete a task by its ID.
   * Plays a removal animation before actually removing.
   * @param {string} id - The task ID to delete.
   */
  function deleteTask(id) {
    const cardEl = document.querySelector(`[data-task-id="${id}"]`);
    if (cardEl) {
      cardEl.classList.add('removing');
      cardEl.addEventListener('animationend', () => {
        tasks = tasks.filter(t => t.id !== id);
        saveTasks();
        renderTasks();
        updateCounter();
      }, { once: true });
    } else {
      tasks = tasks.filter(t => t.id !== id);
      saveTasks();
      renderTasks();
      updateCounter();
    }
  }

  /**
   * Mark a task as completed.
   * @param {string} id - The task ID to complete.
   */
  function completeTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task && !task.completed) {
      task.completed = true;
      task.completedAt = new Date().toISOString();
      saveTasks();
      renderTasks();
      updateCounter();
    }
  }

  /**
   * Undo completion — mark a task as pending again.
   * @param {string} id - The task ID to undo.
   */
  function undoTask(id) {
    const task = tasks.find(t => t.id === id);
    if (task && task.completed) {
      task.completed = false;
      task.completedAt = null;
      saveTasks();
      renderTasks();
      updateCounter();
    }
  }

  /* ==========================================================
     3. RENDERING & DOM UPDATES
     ========================================================== */

  /**
   * Get the filtered and sorted task list based on
   * the current tab and search query.
   * @returns {Array} Filtered tasks.
   */
  function getFilteredTasks() {
    let filtered = [...tasks];

    // Tab filter
    if (currentTab === 'pending') {
      filtered = filtered.filter(t => !t.completed);
    } else if (currentTab === 'completed') {
      filtered = filtered.filter(t => t.completed);
    }

    // Search filter (case-insensitive)
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(t => t.title.toLowerCase().includes(q));
    }

    // Sort: uncompleted first, then by priority weight, then by due date
    filtered = sortTasks(filtered);

    return filtered;
  }

  /**
   * Sort tasks: pending before completed, then high→medium→low,
   * then earlier due dates first, then newest created first.
   * @param {Array} list - The task array to sort.
   * @returns {Array} Sorted array.
   */
  function sortTasks(list) {
    const priorityWeight = { high: 0, medium: 1, low: 2 };
    return list.sort((a, b) => {
      // Completed tasks go to the bottom
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      // Higher priority first
      if (priorityWeight[a.priority] !== priorityWeight[b.priority]) {
        return priorityWeight[a.priority] - priorityWeight[b.priority];
      }
      // Earlier due date first (null dates go to end)
      if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
      if (a.dueDate) return -1;
      if (b.dueDate) return 1;
      // Newest first
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }

  /**
   * Check if a due date is in the past (overdue).
   * @param {string} dateStr - ISO date string (YYYY-MM-DD).
   * @returns {boolean}
   */
  function isOverdue(dateStr) {
    if (!dateStr) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const due = new Date(dateStr + 'T00:00:00');
    return due < today;
  }

  /**
   * Format a date string for display.
   * @param {string} dateStr - YYYY-MM-DD string.
   * @returns {string} Human-readable date.
   */
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr + 'T00:00:00');
    const options = { month: 'short', day: 'numeric' };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    if (date.getTime() === today.getTime()) return 'Today';
    if (date.getTime() === tomorrow.getTime()) return 'Tomorrow';

    // Add year if different
    if (date.getFullYear() !== today.getFullYear()) {
      options.year = 'numeric';
    }
    return date.toLocaleDateString('en-US', options);
  }

  /**
   * Render the full task list into the DOM.
   * Clears the container and rebuilds from the filtered array.
   */
  function renderTasks() {
    const container = document.getElementById('taskList');
    const filtered = getFilteredTasks();

    // Clear existing content
    container.innerHTML = '';

    // Empty state
    if (filtered.length === 0) {
      container.innerHTML = renderEmptyState();
      return;
    }

    // Build task cards
    const fragment = document.createDocumentFragment();
    filtered.forEach((task, index) => {
      const card = createTaskCard(task, index);
      fragment.appendChild(card);
    });
    container.appendChild(fragment);
  }

  /**
   * Generate empty-state HTML depending on the active context.
   * @returns {string} HTML string.
   */
  function renderEmptyState() {
    if (searchQuery) {
      return `
        <div class="empty-state">
          <span class="empty-icon">🔎</span>
          <p class="empty-title">No matching tasks</p>
          <p class="empty-subtitle">Try a different search term</p>
        </div>`;
    }
    if (currentTab === 'completed') {
      return `
        <div class="empty-state">
          <span class="empty-icon">🎯</span>
          <p class="empty-title">No completed tasks yet</p>
          <p class="empty-subtitle">Finish a task to see it here</p>
        </div>`;
    }
    if (currentTab === 'pending') {
      return `
        <div class="empty-state">
          <span class="empty-icon">🎉</span>
          <p class="empty-title">All caught up!</p>
          <p class="empty-subtitle">No pending tasks — great job!</p>
        </div>`;
    }
    return `
      <div class="empty-state">
        <span class="empty-icon">📝</span>
        <p class="empty-title">No tasks yet</p>
        <p class="empty-subtitle">Add your first task above to get started</p>
      </div>`;
  }

  /**
   * Create a single task card DOM element.
   * @param {Object} task - The task data object.
   * @param {number} index - Index for staggered animation delay.
   * @returns {HTMLElement}
   */
  function createTaskCard(task, index) {
    const card = document.createElement('div');
    card.className = `glass-card task-card priority-${task.priority}`;
    if (task.completed) card.classList.add('completed');
    card.setAttribute('data-task-id', task.id);
    card.style.animationDelay = `${index * 0.04}s`;

    // --- Complete / Undo button ---
    const completeBtn = document.createElement('button');
    completeBtn.className = 'btn-complete';
    completeBtn.type = 'button';
    completeBtn.setAttribute('aria-label', task.completed ? 'Undo task' : 'Complete task');
    completeBtn.title = task.completed ? 'Mark as pending' : 'Mark as done';
    completeBtn.textContent = '✓';
    completeBtn.addEventListener('click', () => {
      task.completed ? undoTask(task.id) : completeTask(task.id);
    });

    // --- Task info ---
    const info = document.createElement('div');
    info.className = 'task-info';

    const title = document.createElement('p');
    title.className = 'task-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    // Priority badge
    const priorityBadge = document.createElement('span');
    priorityBadge.className = `meta-badge priority-${task.priority}`;
    const priorityIcons = { high: '🔴', medium: '🟡', low: '🟢' };
    priorityBadge.textContent = `${priorityIcons[task.priority]} ${task.priority}`;
    meta.appendChild(priorityBadge);

    // Due date badge
    if (task.dueDate) {
      const dueBadge = document.createElement('span');
      const overdue = isOverdue(task.dueDate) && !task.completed;
      dueBadge.className = `meta-badge due-date${overdue ? ' overdue' : ''}`;
      dueBadge.textContent = `📅 ${formatDate(task.dueDate)}${overdue ? ' (overdue)' : ''}`;
      meta.appendChild(dueBadge);
    }

    info.appendChild(title);
    info.appendChild(meta);

    // --- Action buttons ---
    const actions = document.createElement('div');
    actions.className = 'task-actions';

    // Undo button (only for completed tasks)
    if (task.completed) {
      const undoBtn = document.createElement('button');
      undoBtn.className = 'btn-action btn-undo';
      undoBtn.type = 'button';
      undoBtn.setAttribute('aria-label', 'Undo completion');
      undoBtn.title = 'Undo';
      undoBtn.textContent = '↩';
      undoBtn.addEventListener('click', () => undoTask(task.id));
      actions.appendChild(undoBtn);
    }

    // Delete button
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-action btn-delete';
    deleteBtn.type = 'button';
    deleteBtn.setAttribute('aria-label', 'Delete task');
    deleteBtn.title = 'Delete';
    deleteBtn.textContent = '🗑';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));
    actions.appendChild(deleteBtn);

    // Assemble card
    card.appendChild(completeBtn);
    card.appendChild(info);
    card.appendChild(actions);

    return card;
  }

  /**
   * Update the counter badges in the header.
   */
  function updateCounter() {
    const total = tasks.length;
    const completed = tasks.filter(t => t.completed).length;
    const pending = total - completed;

    document.getElementById('countTotal').textContent = total;
    document.getElementById('countPending').textContent = pending;
    document.getElementById('countCompleted').textContent = completed;
  }

  /* ==========================================================
     4. SEARCH & FILTER
     ========================================================== */

  /**
   * Handle search input — filters tasks in real-time.
   * @param {string} query - The search term.
   */
  function searchTasks(query) {
    searchQuery = query.trim();
    const clearBtn = document.getElementById('searchClear');
    if (searchQuery) {
      clearBtn.classList.add('visible');
    } else {
      clearBtn.classList.remove('visible');
    }
    renderTasks();
  }

  /**
   * Switch the active tab filter.
   * @param {string} tab - 'all' | 'pending' | 'completed'
   */
  function filterByTab(tab) {
    currentTab = tab;

    // Update active tab styling
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    renderTasks();
  }

  /* ==========================================================
     5. DARK MODE
     ========================================================== */

  /**
   * Toggle dark/light mode.
   * Persists the preference to localStorage.
   */
  function toggleDarkMode() {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const newTheme = isDark ? 'light' : 'dark';

    html.setAttribute('data-theme', newTheme);
    localStorage.setItem(STORAGE_KEYS.DARK_MODE, newTheme === 'dark' ? 'true' : 'false');

    // Update toggle button icon
    const toggleBtn = document.getElementById('themeToggle');
    toggleBtn.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    toggleBtn.setAttribute('aria-label',
      newTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
    );
  }

  /**
   * Load the saved theme preference on startup.
   */
  function loadThemePreference() {
    const stored = localStorage.getItem(STORAGE_KEYS.DARK_MODE);
    // Also check system preference if nothing stored
    const prefersDark =
      stored === 'true' ||
      (!stored && window.matchMedia('(prefers-color-scheme: dark)').matches);

    if (prefersDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
      const toggleBtn = document.getElementById('themeToggle');
      if (toggleBtn) toggleBtn.textContent = '☀️';
    }
  }

  /* ==========================================================
     6. EVENT LISTENERS & INITIALIZATION
     ========================================================== */

  /**
   * Inject the shake keyframe animation for invalid input.
   */
  function injectShakeAnimation() {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes shake {
        0%, 100% { transform: translateX(0); }
        20% { transform: translateX(-6px); }
        40% { transform: translateX(6px); }
        60% { transform: translateX(-4px); }
        80% { transform: translateX(4px); }
      }
    `;
    document.head.appendChild(style);
  }

  /**
   * Initialize the app — run once on DOMContentLoaded.
   */
  function init() {
    // Load theme
    loadThemePreference();

    // Inject dynamic styles
    injectShakeAnimation();

    // Load persisted tasks
    tasks = loadTasks();

    // Initial render
    renderTasks();
    updateCounter();

    // --- Event: Add task ---
    document.getElementById('btnAdd').addEventListener('click', addTask);

    // --- Event: Enter key on task input ---
    document.getElementById('taskInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addTask();
      }
    });

    // --- Event: Dark mode toggle ---
    document.getElementById('themeToggle').addEventListener('click', toggleDarkMode);

    // --- Event: Search input ---
    document.getElementById('searchInput').addEventListener('input', (e) => {
      searchTasks(e.target.value);
    });

    // --- Event: Clear search ---
    document.getElementById('searchClear').addEventListener('click', () => {
      const searchInput = document.getElementById('searchInput');
      searchInput.value = '';
      searchTasks('');
      searchInput.focus();
    });

    // --- Event: Tab filters ---
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        filterByTab(btn.dataset.tab);
      });
    });

    // --- Event: Ripple effect on Add button ---
    document.getElementById('btnAdd').addEventListener('mousemove', (e) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      e.currentTarget.style.setProperty('--x', x + '%');
      e.currentTarget.style.setProperty('--y', y + '%');
    });

    // Set minimum due date to today
    const dueDateInput = document.getElementById('taskDueDate');
    if (dueDateInput) {
      const today = new Date().toISOString().split('T')[0];
      dueDateInput.setAttribute('min', today);
    }
  }

  // --- Boot ---
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
