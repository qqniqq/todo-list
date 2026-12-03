const STORAGE_KEY = "focus-todo-tasks-v1";

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const formHint = document.querySelector("#form-hint");
const filterButtons = [...document.querySelectorAll(".filter")];

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter(task => task && typeof task.id === "string" &&
          typeof task.text === "string" && typeof task.completed === "boolean")
      : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    formHint.textContent = "Нажмите Enter, чтобы быстро добавить задачу";
  } catch {
    formHint.textContent = "Не удалось сохранить задачи. Проверьте настройки браузера.";
  }
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter(task => !task.completed);
  if (currentFilter === "completed") return tasks.filter(task => task.completed);
  return tasks;
}

function createIcon(path) {
  const namespace = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(namespace, "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const element = document.createElementNS(namespace, "path");
  element.setAttribute("d", path);
  svg.append(element);
  return svg;
}

function render() {
  const visibleTasks = getVisibleTasks();
  const completedCount = tasks.filter(task => task.completed).length;
  const activeCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round(completedCount / tasks.length * 100) : 0;

  taskList.replaceChildren();
  emptyState.hidden = visibleTasks.length > 0;

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;

    const check = document.createElement("button");
    check.type = "button";
    check.className = "task-check";
    check.setAttribute("aria-label", task.completed ? "Отметить как невыполненную" : "Отметить как выполненную");
    check.setAttribute("aria-pressed", String(task.completed));
    if (task.completed) {
      const checkmark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      checkmark.setAttribute("viewBox", "0 0 24 24");
      checkmark.setAttribute("fill", "none");
      checkmark.setAttribute("stroke", "currentColor");
      checkmark.setAttribute("stroke-width", "3");
      checkmark.setAttribute("stroke-linecap", "round");
      checkmark.setAttribute("stroke-linejoin", "round");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", "m5 12 4 4L19 6");
      checkmark.append(path);
      check.append(checkmark);
    }
    check.addEventListener("click", () => toggleTask(task.id));

    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-button";
    remove.setAttribute("aria-label", `Удалить задачу: ${task.text}`);
    remove.append(createIcon("M3 6h18 M8 6V4h8v2 M19 6l-1 14H6L5 6 M10 11v5 M14 11v5"));
    remove.addEventListener("click", () => deleteTask(task.id));

    item.append(check, text, remove);
    taskList.append(item);
  });

  document.querySelector("#count-all").textContent = tasks.length;
  document.querySelector("#count-active").textContent = activeCount;
  document.querySelector("#count-completed").textContent = completedCount;
  document.querySelector("#progress-value").textContent = `${progress}%`;
  document.querySelector("#progress-ring").style.setProperty("--progress", `${progress}%`);
  document.querySelector("#task-summary").textContent = tasks.length
    ? `Выполнено ${completedCount} из ${tasks.length}`
    : "Начните с небольшой задачи";
  document.querySelector("#remaining-label").textContent = `${activeCount} ${getTaskWord(activeCount)} осталось`;

  filterButtons.forEach(button => {
    const active = button.dataset.filter === currentFilter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
}

function getTaskWord(number) {
  const lastTwo = number % 100;
  const last = number % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return "задач";
  if (last === 1) return "задача";
  if (last >= 2 && last <= 4) return "задачи";
  return "задач";
}

function addTask(text) {
  tasks.unshift({ id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`, text, completed: false });
  saveTasks();
  render();
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    formHint.textContent = "Введите название задачи перед добавлением";
    taskInput.focus();
    return;
  }
  addTask(text);
  taskInput.value = "";
  taskInput.focus();
});

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

document.querySelector("#clear-completed").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  render();
});

const today = new Intl.DateTimeFormat("ru-RU", {
  weekday: "long", day: "numeric", month: "long"
}).format(new Date());
document.querySelector("#today-label").textContent = today;

render();
