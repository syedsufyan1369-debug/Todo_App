const STORAGE_KEY = "taskflow_data_v1";

const defaultData = {
  activeListId: "list-1",
  lists: [
    {
      id: "list-1",
      name: "My Tasks",
      tasks: [
        { id: "t-1", text: "Review project requirements", done: true },
        { id: "t-2", text: "Build CRUD todo features", done: false }
      ]
    },
    {
      id: "list-2",
      name: "Study Plan",
      tasks: [
        { id: "t-3", text: "Practice DOM manipulation", done: false }
      ]
    }
  ]
};

let state = loadState();
let currentFilter = "all";
let editingTaskId = null;

const listsContainer = document.getElementById("listsContainer");
const activeListTitle = document.getElementById("activeListTitle");
const taskCounter = document.getElementById("taskCounter");
const deleteListBtn = document.getElementById("deleteListBtn");

const newListBtn = document.getElementById("newListBtn");
const newListBar = document.getElementById("newListBar");
const newListInput = document.getElementById("newListInput");
const createListBtn = document.getElementById("createListBtn");
const cancelNewListBtn = document.getElementById("cancelNewListBtn");

const titleView = document.getElementById("titleView");
const titleEdit = document.getElementById("titleEdit");
const renameListBtn = document.getElementById("renameListBtn");
const renameListInput = document.getElementById("renameListInput");
const saveRenameBtn = document.getElementById("saveRenameBtn");
const cancelRenameBtn = document.getElementById("cancelRenameBtn");

const deleteListConfirm = document.getElementById("deleteListConfirm");
const confirmDeleteListBtn = document.getElementById("confirmDeleteListBtn");
const cancelDeleteListBtn = document.getElementById("cancelDeleteListBtn");

const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const errorMsg = document.getElementById("errorMsg");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const emptyText = document.getElementById("emptyText");

const filterBtns = document.querySelectorAll(".filter-btn");
const resetListBtn = document.getElementById("resetListBtn");
const resetConfirm = document.getElementById("resetConfirm");
const confirmResetBtn = document.getElementById("confirmResetBtn");
const cancelResetBtn = document.getElementById("cancelResetBtn");

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.lists) && parsed.lists.length > 0) {
        return parsed;
      }
    }
  } catch (e) {}
  return JSON.parse(JSON.stringify(defaultData));
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getActiveList() {
  return state.lists.find((l) => l.id === state.activeListId) || state.lists[0];
}

function makeId(prefix) {
  return prefix + "-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
}

function render() {
  const current = getActiveList();
  state.activeListId = current.id;

  listsContainer.innerHTML = "";
  state.lists.forEach((list) => {
    const remaining = list.tasks.filter((t) => !t.done).length;
    const btn = document.createElement("button");
    btn.className = "tab-btn" + (list.id === current.id ? " active" : "");
    btn.innerHTML = `<span>${escapeHtml(list.name)}</span><span class="tab-badge">${remaining}/${list.tasks.length}</span>`;
    btn.addEventListener("click", () => {
      state.activeListId = list.id;
      editingTaskId = null;
      hideBanners();
      saveState();
      render();
    });
    listsContainer.appendChild(btn);
  });

  activeListTitle.textContent = current.name;
  const doneCount = current.tasks.filter((t) => t.done).length;
  taskCounter.textContent = `${doneCount} / ${current.tasks.length} done`;

  if (state.lists.length > 1) {
    deleteListBtn.classList.remove("hidden");
  } else {
    deleteListBtn.classList.add("hidden");
  }

  const filteredTasks = current.tasks.filter((task) => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "completed") return task.done;
    return true;
  });

  taskList.innerHTML = "";
  if (filteredTasks.length === 0) {
    emptyState.classList.remove("hidden");
    emptyText.textContent =
      current.tasks.length === 0
        ? "No tasks in this list yet."
        : "No tasks match this filter.";
  } else {
    emptyState.classList.add("hidden");
    filteredTasks.forEach((task) => {
      taskList.appendChild(createTaskElement(task));
    });
  }
}

function createTaskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item" + (task.done ? " done" : "");

  if (editingTaskId === task.id) {
    const input = document.createElement("input");
    input.type = "text";
    input.className = "edit-input";
    input.value = task.text;

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const saveBtn = document.createElement("button");
    saveBtn.className = "btn btn-dark btn-sm";
    saveBtn.textContent = "Save";

    const cancelBtn = document.createElement("button");
    cancelBtn.className = "btn btn-ghost btn-sm";
    cancelBtn.textContent = "Cancel";

    const commitEdit = () => {
      const updated = input.value.trim();
      if (!updated) return;
      task.text = updated;
      editingTaskId = null;
      saveState();
      render();
    };

    saveBtn.addEventListener("click", commitEdit);
    cancelBtn.addEventListener("click", () => {
      editingTaskId = null;
      render();
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") commitEdit();
      if (e.key === "Escape") {
        editingTaskId = null;
        render();
      }
    });

    actions.append(saveBtn, cancelBtn);
    li.append(input, actions);
    setTimeout(() => input.focus(), 0);
    return li;
  }

  const left = document.createElement("div");
  left.className = "task-left";

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.done;
  checkbox.addEventListener("change", () => {
    task.done = checkbox.checked;
    saveState();
    render();
  });

  const span = document.createElement("span");
  span.className = "task-text";
  span.textContent = task.text;

  left.append(checkbox, span);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.className = "btn btn-ghost btn-sm";
  editBtn.textContent = "Edit";
  editBtn.addEventListener("click", () => {
    editingTaskId = task.id;
    render();
  });

  const delBtn = document.createElement("button");
  delBtn.className = "btn btn-danger-outline btn-sm";
  delBtn.textContent = "Delete";
  delBtn.addEventListener("click", () => {
    const current = getActiveList();
    current.tasks = current.tasks.filter((t) => t.id !== task.id);
    saveState();
    render();
  });

  actions.append(editBtn, delBtn);
  li.append(left, actions);
  return li;
}

function hideBanners() {
  resetConfirm.classList.add("hidden");
  deleteListConfirm.classList.add("hidden");
  titleEdit.classList.add("hidden");
  titleView.classList.remove("hidden");
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

newListBtn.addEventListener("click", () => {
  newListBar.classList.toggle("hidden");
  if (!newListBar.classList.contains("hidden")) {
    newListInput.value = "";
    newListInput.focus();
  }
});

cancelNewListBtn.addEventListener("click", () => {
  newListBar.classList.add("hidden");
});

function createNewList() {
  const name = newListInput.value.trim();
  if (!name) return;
  const newList = {
    id: makeId("list"),
    name,
    tasks: []
  };
  state.lists.push(newList);
  state.activeListId = newList.id;
  newListBar.classList.add("hidden");
  editingTaskId = null;
  saveState();
  render();
}

createListBtn.addEventListener("click", createNewList);
newListInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") createNewList();
  if (e.key === "Escape") newListBar.classList.add("hidden");
});

renameListBtn.addEventListener("click", () => {
  const current = getActiveList();
  renameListInput.value = current.name;
  titleView.classList.add("hidden");
  titleEdit.classList.remove("hidden");
  renameListInput.focus();
});

cancelRenameBtn.addEventListener("click", () => {
  titleEdit.classList.add("hidden");
  titleView.classList.remove("hidden");
});

function saveListRename() {
  const name = renameListInput.value.trim();
  if (!name) return;
  getActiveList().name = name;
  titleEdit.classList.add("hidden");
  titleView.classList.remove("hidden");
  saveState();
  render();
}

saveRenameBtn.addEventListener("click", saveListRename);
renameListInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") saveListRename();
  if (e.key === "Escape") {
    titleEdit.classList.add("hidden");
    titleView.classList.remove("hidden");
  }
});

deleteListBtn.addEventListener("click", () => {
  deleteListConfirm.classList.remove("hidden");
});

cancelDeleteListBtn.addEventListener("click", () => {
  deleteListConfirm.classList.add("hidden");
});

confirmDeleteListBtn.addEventListener("click", () => {
  if (state.lists.length <= 1) return;
  state.lists = state.lists.filter((l) => l.id !== state.activeListId);
  state.activeListId = state.lists[0].id;
  deleteListConfirm.classList.add("hidden");
  saveState();
  render();
});

taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    errorMsg.classList.remove("hidden");
    return;
  }
  errorMsg.classList.add("hidden");
  getActiveList().tasks.unshift({
    id: makeId("t"),
    text,
    done: false
  });
  taskInput.value = "";
  saveState();
  render();
});

taskInput.addEventListener("input", () => {
  if (taskInput.value.trim()) {
    errorMsg.classList.add("hidden");
  }
});

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    render();
  });
});

resetListBtn.addEventListener("click", () => {
  if (getActiveList().tasks.length === 0) return;
  resetConfirm.classList.remove("hidden");
});

cancelResetBtn.addEventListener("click", () => {
  resetConfirm.classList.add("hidden");
});

confirmResetBtn.addEventListener("click", () => {
  getActiveList().tasks = [];
  resetConfirm.classList.add("hidden");
  saveState();
  render();
});

render();
