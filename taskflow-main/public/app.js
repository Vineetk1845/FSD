/* ============================================================
   TaskFlow — app.js
   Full CRUD client: Create, Read, Update, Delete
   ============================================================ */

const API = '/api';

// ─── State ────────────────────────────────────────────────────────────────────
let tasks        = [];
let currentFilter= 'all';
let currentSort  = 'createdAt';
let searchQuery  = '';

// ─── DOM Refs ─────────────────────────────────────────────────────────────────
const taskList        = document.getElementById('taskList');
const emptyState      = document.getElementById('emptyState');
const loadingState    = document.getElementById('loadingState');
const searchInput     = document.getElementById('searchInput');

// Add form
const toggleFormBtn   = document.getElementById('toggleFormBtn');
const taskForm        = document.getElementById('taskForm');
const taskTitle       = document.getElementById('taskTitle');
const taskDesc        = document.getElementById('taskDesc');
const taskPriority    = document.getElementById('taskPriority');
const taskCategory    = document.getElementById('taskCategory');
const taskDueDate     = document.getElementById('taskDueDate');
const clearFormBtn    = document.getElementById('clearFormBtn');

// Stats
const statTotal       = document.getElementById('statTotal');
const statActive      = document.getElementById('statActive');
const statDone        = document.getElementById('statDone');
const statUrgent      = document.getElementById('statUrgent');

// Controls
const filterBtns      = document.querySelectorAll('.filter-btn');
const sortSelect      = document.getElementById('sortSelect');
const clearCompletedBtn=document.getElementById('clearCompletedBtn');

// Edit Modal
const editModalOverlay= document.getElementById('editModalOverlay');
const closeModalBtn   = document.getElementById('closeModalBtn');
const cancelEditBtn   = document.getElementById('cancelEditBtn');
const editForm        = document.getElementById('editForm');
const editTaskId      = document.getElementById('editTaskId');
const editTitle       = document.getElementById('editTitle');
const editDesc        = document.getElementById('editDesc');
const editPriority    = document.getElementById('editPriority');
const editCategory    = document.getElementById('editCategory');
const editDueDate     = document.getElementById('editDueDate');

// Toast
const toastEl         = document.getElementById('toast');
let toastTimer        = null;

// ─── Toast ─────────────────────────────────────────────────────────────────────
function showToast(msg, type = 'success') {
    toastEl.textContent = msg;
    toastEl.className   = `toast show ${type}`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.classList.remove('show'); }, 2800);
}

// ─── API Helpers ──────────────────────────────────────────────────────────────
async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json' },
        ...options
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.message || 'Something went wrong.');
    return data;
}

// ─── Load Tasks ───────────────────────────────────────────────────────────────
async function loadTasks() {
    showLoading(true);
    try {
        const params = new URLSearchParams({
            filter: currentFilter,
            sort:   currentSort
        });
        const data = await apiFetch(`${API}/tasks?${params}`);
        tasks = data.tasks;
        renderTasks();
        await loadStats();
    } catch (err) {
        showToast('Failed to load tasks: ' + err.message, 'error');
        showLoading(false);
    }
}

// ─── Stats ────────────────────────────────────────────────────────────────────
async function loadStats() {
    try {
        const data = await apiFetch(`${API}/stats`);
        statTotal.querySelector('.stat-num').textContent  = data.total;
        statActive.querySelector('.stat-num').textContent = data.active;
        statDone.querySelector('.stat-num').textContent   = data.completed;
        statUrgent.querySelector('.stat-num').textContent = data.highPriority;
    } catch { /* silent */ }
}

// ─── Render ───────────────────────────────────────────────────────────────────
function renderTasks() {
    showLoading(false);

    const filtered = tasks.filter(t => {
        if (!searchQuery) return true;
        const q = searchQuery.toLowerCase();
        return t.task.toLowerCase().includes(q) ||
               (t.description && t.description.toLowerCase().includes(q)) ||
               (t.category && t.category.toLowerCase().includes(q));
    });

    if (filtered.length === 0) {
        taskList.innerHTML = '';
        emptyState.classList.remove('hidden');
        return;
    }

    emptyState.classList.add('hidden');
    taskList.innerHTML = filtered.map(buildTaskCard).join('');
    attachTaskEvents();
}

function buildTaskCard(t) {
    const dueDateStr = t.dueDate ? formatDueDate(t.dueDate) : '';
    const isOverdue  = t.dueDate && !t.isCompleted && new Date(t.dueDate) < new Date();
    const priorityLabel = { low: '🟢 Low', medium: '🟡 Medium', high: '🔴 High' }[t.priority] || t.priority;

    return `
    <div class="task-card priority-${t.priority} ${t.isCompleted ? 'completed' : ''}" data-id="${t._id}">
        <button
            class="task-check ${t.isCompleted ? 'checked' : ''}"
            data-action="toggle"
            data-id="${t._id}"
            title="${t.isCompleted ? 'Mark as active' : 'Mark as done'}"
            aria-label="Toggle task completion"
        ></button>
        <div class="task-body">
            <div class="task-title">${escapeHtml(t.task)}</div>
            ${t.description ? `<div class="task-desc">${escapeHtml(t.description)}</div>` : ''}
            <div class="task-meta">
                <span class="tag tag-category">${escapeHtml(t.category || 'General')}</span>
                <span class="tag tag-priority-${t.priority}">${priorityLabel}</span>
                ${dueDateStr ? `<span class="tag-due ${isOverdue ? 'overdue' : ''}">📅 ${dueDateStr}${isOverdue ? ' · Overdue' : ''}</span>` : ''}
            </div>
        </div>
        <div class="task-actions">
            <button class="task-action-btn edit" data-action="edit" data-id="${t._id}" title="Edit task" aria-label="Edit task">✏️</button>
            <button class="task-action-btn delete" data-action="delete" data-id="${t._id}" title="Delete task" aria-label="Delete task">🗑</button>
        </div>
    </div>`;
}

function attachTaskEvents() {
    taskList.querySelectorAll('[data-action]').forEach(btn => {
        btn.addEventListener('click', handleTaskAction);
    });
}

async function handleTaskAction(e) {
    const { action, id } = e.currentTarget.dataset;
    if (action === 'toggle')  await toggleTask(id);
    if (action === 'edit')    openEditModal(id);
    if (action === 'delete')  await deleteTask(id);
}

// ─── Create ───────────────────────────────────────────────────────────────────
taskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = taskTitle.value.trim();
    if (!title) { showToast('Task title is required!', 'error'); taskTitle.focus(); return; }

    const submitBtn = document.getElementById('submitTaskBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Adding…';

    try {
        await apiFetch(`${API}/tasks`, {
            method: 'POST',
            body: JSON.stringify({
                task:        title,
                description: taskDesc.value.trim(),
                priority:    taskPriority.value,
                category:    taskCategory.value.trim() || 'General',
                dueDate:     taskDueDate.value || null
            })
        });
        clearAddForm();
        showToast('✅ Task created!');
        await loadTasks();
    } catch (err) {
        showToast(err.message, 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<span class="btn-icon-inner">+</span> Add Task';
    }
});

function clearAddForm() {
    taskTitle.value    = '';
    taskDesc.value     = '';
    taskPriority.value = 'medium';
    taskCategory.value = '';
    taskDueDate.value  = '';
}

// ─── Toggle ───────────────────────────────────────────────────────────────────
async function toggleTask(id) {
    const task = tasks.find(t => t._id === id);
    if (!task) return;
    try {
        await apiFetch(`${API}/tasks/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({ isCompleted: !task.isCompleted })
        });
        showToast(task.isCompleted ? '↩ Marked as active' : '✅ Marked as done');
        await loadTasks();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ─── Delete ───────────────────────────────────────────────────────────────────
async function deleteTask(id) {
    const card = taskList.querySelector(`[data-id="${id}"]`);
    if (card) card.classList.add('removing');

    setTimeout(async () => {
        try {
            await apiFetch(`${API}/tasks/${id}`, { method: 'DELETE' });
            showToast('🗑 Task deleted');
            await loadTasks();
        } catch (err) {
            showToast(err.message, 'error');
            if (card) card.classList.remove('removing');
        }
    }, 220);
}

// Clear completed
clearCompletedBtn.addEventListener('click', async () => {
    if (!confirm('Delete all completed tasks?')) return;
    try {
        const data = await apiFetch(`${API}/tasks/completed/all`, { method: 'DELETE' });
        showToast(`🗑 Removed ${data.deleted} completed task(s)`);
        await loadTasks();
    } catch (err) {
        showToast(err.message, 'error');
    }
});

// ─── Edit Modal ───────────────────────────────────────────────────────────────
function openEditModal(id) {
    const task = tasks.find(t => t._id === id);
    if (!task) return;

    editTaskId.value     = id;
    editTitle.value      = task.task;
    editDesc.value       = task.description || '';
    editPriority.value   = task.priority;
    editCategory.value   = task.category || '';
    editDueDate.value    = task.dueDate ? task.dueDate.substring(0, 10) : '';

    editModalOverlay.classList.remove('hidden');
    editTitle.focus();
}

function closeModal() {
    editModalOverlay.classList.add('hidden');
}

closeModalBtn.addEventListener('click', closeModal);
cancelEditBtn.addEventListener('click', closeModal);
editModalOverlay.addEventListener('click', (e) => { if (e.target === editModalOverlay) closeModal(); });

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = editTaskId.value;
    const title = editTitle.value.trim();
    if (!title) { showToast('Task title is required!', 'error'); editTitle.focus(); return; }

    try {
        await apiFetch(`${API}/tasks/${id}`, {
            method: 'PATCH',
            body: JSON.stringify({
                task:        title,
                description: editDesc.value.trim(),
                priority:    editPriority.value,
                category:    editCategory.value.trim() || 'General',
                dueDate:     editDueDate.value || null
            })
        });
        closeModal();
        showToast('✏️ Task updated!');
        await loadTasks();
    } catch (err) {
        showToast(err.message, 'error');
    }
});

// ─── Filters & Sort ───────────────────────────────────────────────────────────
filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        loadTasks();
    });
});

sortSelect.addEventListener('change', () => {
    currentSort = sortSelect.value;
    loadTasks();
});

// ─── Search ───────────────────────────────────────────────────────────────────
let searchDebounce = null;
searchInput.addEventListener('input', () => {
    clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
        searchQuery = searchInput.value.trim();
        renderTasks();
    }, 250);
});

// ─── Toggle Form ──────────────────────────────────────────────────────────────
let formOpen = false;
toggleFormBtn.addEventListener('click', () => {
    formOpen = !formOpen;
    taskForm.classList.toggle('collapsed', !formOpen);
    toggleFormBtn.style.transform = formOpen ? 'rotate(45deg)' : '';
    if (formOpen) setTimeout(() => taskTitle.focus(), 350);
});

clearFormBtn.addEventListener('click', () => { clearAddForm(); taskTitle.focus(); });

// ─── Utilities ────────────────────────────────────────────────────────────────
function showLoading(show) {
    loadingState.classList.toggle('hidden', !show);
    if (show) emptyState.classList.add('hidden');
}

function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function formatDueDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// ─── Init ─────────────────────────────────────────────────────────────────────
loadTasks();
