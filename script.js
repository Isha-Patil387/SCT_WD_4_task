/* MyTasks — Material Aqua (script.js)
   Features: add/delete/complete, filters, localStorage, tutorial, clear-all
*/

const taskInput = document.getElementById('task-input');
const addBtn = document.getElementById('add-btn');
const taskList = document.getElementById('task-list');
const emptyState = document.getElementById('empty-state');
const totalTasksEl = document.getElementById('total-tasks');
const completedTasksEl = document.getElementById('completed-tasks');
const filterBtns = document.querySelectorAll('.filter-btn');
const tutorial = document.getElementById('tutorial');
const openTutorialBtn = document.getElementById('open-tutorial');
const closeTutorialBtn = document.getElementById('close-tutorial');
const clearAllBtn = document.getElementById('clear-all');

let tasks = JSON.parse(localStorage.getItem('mytasks_v2')) || [];
let currentFilter = 'all';

// Initialize UI
document.addEventListener('DOMContentLoaded', () => {
  render();
  // Show tutorial first time
  if (!localStorage.getItem('mytasks_seen_tutorial')) {
    tutorial.classList.remove('hidden');
    localStorage.setItem('mytasks_seen_tutorial', '1');
  }
});

// Add task handlers
addBtn.addEventListener('click', addTask);
taskInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

// Tutorial open/close
openTutorialBtn.addEventListener('click', () => tutorial.classList.remove('hidden'));
if (closeTutorialBtn) closeTutorialBtn.addEventListener('click', () => tutorial.classList.add('hidden'));

// Clear all tasks with confirmation
clearAllBtn.addEventListener('click', () => {
  if (!tasks.length) return;
  if (confirm('Clear ALL tasks? This cannot be undone.')) {
    tasks = [];
    saveAndRender();
  }
});

// Filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2,6); }

function addTask(){
  const text = taskInput.value.trim();
  if (!text) {
    // subtle shake and focus
    taskInput.style.borderColor = '#ef4444';
    setTimeout(()=> taskInput.style.borderColor = '', 900);
    taskInput.focus();
    return;
  }
  const newTask = {
    id: uid(),
    text,
    completed: false,
    createdAt: new Date().toISOString()
  };
  tasks.unshift(newTask);
  taskInput.value = '';
  saveAndRender();
}

function toggleComplete(id){
  const idx = tasks.findIndex(t => t.id === id);
  if (idx > -1) {
    tasks[idx].completed = !tasks[idx].completed;
    saveAndRender();
  }
}

function removeTask(id){
  tasks = tasks.filter(t => t.id !== id);
  saveAndRender();
}

function saveAndRender(){
  localStorage.setItem('mytasks_v2', JSON.stringify(tasks));
  render();
}

function render(){
  // filter tasks
  let list = tasks.slice();
  if (currentFilter === 'active') list = list.filter(t => !t.completed);
  if (currentFilter === 'completed') list = list.filter(t => t.completed);

  // UI counts
  totalTasksEl.textContent = tasks.length;
  completedTasksEl.textContent = tasks.filter(t => t.completed).length;

  // empty state
  if (!list.length) {
    taskList.innerHTML = '';
    emptyState.style.display = 'block';
    return;
  } else {
    emptyState.style.display = 'none';
  }

  // build items
  taskList.innerHTML = '';
  list.forEach(task => {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.innerHTML = `
      <div class="checkbox ${task.completed ? 'checked' : ''}" title="Toggle complete" data-id="${task.id}">
        ${task.completed ? '<i class="fa-solid fa-check"></i>' : ''}
      </div>
      <div class="task-content">
        <div class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</div>
        <div class="task-meta">
          <span>${formatDate(task.createdAt)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="small-btn edit" title="Edit" data-id="${task.id}"><i class="fa-solid fa-pen"></i></button>
        <button class="small-btn delete" title="Delete" data-id="${task.id}"><i class="fa-solid fa-trash"></i></button>
      </div>
    `;
    taskList.appendChild(li);
  });

  // attach events
  document.querySelectorAll('.checkbox').forEach(el => {
    el.onclick = () => toggleComplete(el.dataset.id);
  });
  document.querySelectorAll('.delete').forEach(btn => {
    btn.onclick = (e) => {
      const id = e.currentTarget.dataset.id;
      // animate removal
      const parent = e.currentTarget.closest('.task-item');
      parent.style.transform = 'translateX(30px) scale(.98)';
      parent.style.opacity = '0';
      setTimeout(()=> removeTask(id), 220);
    };
  });
  document.querySelectorAll('.edit').forEach(btn => {
    btn.onclick = (e) => {
      const id = e.currentTarget.dataset.id;
      const t = tasks.find(x => x.id === id);
      if (!t) return;
      const newText = prompt('Edit task', t.text);
      if (newText !== null) {
        t.text = newText.trim();
        saveAndRender();
      }
    };
  });
}

/* helpers */
function formatDate(iso){
  try {
    const d = new Date(iso);
    return d.toLocaleString([], { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
  } catch(e){ return ''; }
}
function escapeHtml(text){
  const div = document.createElement('div'); div.textContent = text; return div.innerHTML;
}
