class TodoApp {
  constructor() {
    this.tasks = [];
    this.currentFilter = "all";
    this.taskIdCounter = 1;
    this.isDarkMode = false;

    this.initializeElements();
    this.bindEvents();
    this.updateDisplay();
  }

  initializeElements() {
    this.taskInput = document.getElementById("taskInput");
    this.addBtn = document.getElementById("addBtn");
    this.taskList = document.getElementById("taskList");
    this.taskCount = document.getElementById("taskCount");
    this.emptyState = document.getElementById("emptyState");
    this.filterBtns = document.querySelectorAll(".filter-btn");
    this.themeToggle = document.getElementById("themeToggle");
  }

  bindEvents() {
    this.addBtn.addEventListener("click", () => this.addTask());
    this.taskInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.addTask();
    });

    this.filterBtns.forEach((btn) => {
      btn.addEventListener("click", (e) =>
        this.setFilter(e.target.dataset.filter)
      );
    });

    this.themeToggle.addEventListener("click", () => this.toggleTheme());

    // Initialize drag and drop
    this.draggedElement = null;
    this.draggedTaskId = null;
  }

  addTask() {
    const text = this.taskInput.value.trim();
    if (!text) {
      this.showToast("Please enter a task!", "error");
      return;
    }

    const task = {
      id: this.taskIdCounter++,
      text: text,
      completed: false,
      createdAt: new Date(),
    };

    this.tasks.push(task);
    this.taskInput.value = "";
    this.updateDisplay();
    this.showToast("Task added successfully!", "success");
  }

  toggleTask(taskId) {
    const task = this.tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = !task.completed;
      this.updateDisplay();
      this.showToast(
        task.completed ? "Task completed!" : "Task reactivated!",
        "success"
      );
    }
  }

  deleteTask(taskId) {
    const taskElement = document.querySelector(`[data-task-id="${taskId}"]`);
    if (taskElement) {
      taskElement.classList.add("fade-out");
      setTimeout(() => {
        this.tasks = this.tasks.filter((t) => t.id !== taskId);
        this.updateDisplay();
        this.showToast("Task deleted!", "success");
      }, 300);
    }
  }

  setFilter(filter) {
    this.currentFilter = filter;
    this.filterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filter);
    });
    this.updateDisplay();
  }

  getFilteredTasks() {
    switch (this.currentFilter) {
      case "active":
        return this.tasks.filter((task) => !task.completed);
      case "completed":
        return this.tasks.filter((task) => task.completed);
      default:
        return this.tasks;
    }
  }

  updateDisplay() {
    const filteredTasks = this.getFilteredTasks();

    if (filteredTasks.length === 0) {
      this.taskList.innerHTML = `
                <div class="empty-state">
                    <div class="empty-state-icon">${this.getEmptyStateIcon()}</div>
                    <p>${this.getEmptyStateMessage()}</p>
                </div>
            `;
    } else {
      this.taskList.innerHTML = filteredTasks
        .map((task) => this.createTaskHTML(task))
        .join("");
      this.bindDragEvents();
    }

    this.updateTaskCount();
  }

  createTaskHTML(task) {
    const taskIndex = this.getFilteredTasks().findIndex(
      (t) => t.id === task.id
    );
    const filteredTasks = this.getFilteredTasks();
    const isFirst = taskIndex === 0;
    const isLast = taskIndex === filteredTasks.length - 1;

    return `
            <div class="task-item ${task.completed ? "completed" : ""}" 
                 data-task-id="${task.id}" 
                 draggable="true">
                <div class="drag-handle">⋮</div>
                <div class="task-checkbox ${
                  task.completed ? "checked" : ""
                }" onclick="todoApp.toggleTask(${task.id})"></div>
                <div class="task-content">
                    <span class="task-text">${this.escapeHtml(task.text)}</span>
                    <span class="task-timestamp">${this.formatTimestamp(
                      task.createdAt
                    )}</span>
                </div>
                <div class="task-actions">
                    <button class="action-btn move-up-btn ${
                      isFirst ? "disabled" : ""
                    }" 
                            onclick="todoApp.moveTask(${task.id}, 'up')" 
                            title="Move up" 
                            ${isFirst ? "disabled" : ""}>↑</button>
                    <button class="action-btn move-down-btn ${
                      isLast ? "disabled" : ""
                    }" 
                            onclick="todoApp.moveTask(${task.id}, 'down')" 
                            title="Move down" 
                            ${isLast ? "disabled" : ""}>↓</button>
                    <button class="action-btn delete-btn" 
                            onclick="todoApp.deleteTask(${task.id})" 
                            title="Delete task">×</button>
                </div>
            </div>
        `;
  }

  getEmptyStateIcon() {
    switch (this.currentFilter) {
      case "active":
        return "✅";
      case "completed":
        return "🎉";
      default:
        return "📝";
    }
  }

  getEmptyStateMessage() {
    switch (this.currentFilter) {
      case "active":
        return "All tasks completed! Great job!";
      case "completed":
        return "No completed tasks yet.";
      default:
        return "No tasks yet. Add one above to get started!";
    }
  }

  updateTaskCount() {
    const activeTasks = this.tasks.filter((task) => !task.completed).length;
    const totalTasks = this.tasks.length;

    let countText;
    if (totalTasks === 0) {
      countText = "0 tasks";
    } else if (activeTasks === 0) {
      countText = "All tasks completed!";
    } else if (activeTasks === 1) {
      countText = "1 task remaining";
    } else {
      countText = `${activeTasks} tasks remaining`;
    }

    this.taskCount.textContent = countText;
  }

  toggleTheme() {
    this.isDarkMode = !this.isDarkMode;
    document.body.setAttribute(
      "data-theme",
      this.isDarkMode ? "dark" : "light"
    );
    this.themeToggle.textContent = this.isDarkMode ? "☀️" : "🌙";
    this.showToast(
      `Switched to ${this.isDarkMode ? "dark" : "light"} mode`,
      "success"
    );
  }

  showToast(message, type = "success") {
    // Remove existing toast if any
    const existingToast = document.querySelector(".toast");
    if (existingToast) {
      existingToast.remove();
    }

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);

    // Trigger animation
    setTimeout(() => toast.classList.add("show"), 10);

    // Auto remove
    setTimeout(() => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }

  bindDragEvents() {
    const taskItems = document.querySelectorAll(".task-item");

    taskItems.forEach((item) => {
      item.addEventListener("dragstart", this.handleDragStart.bind(this));
      item.addEventListener("dragend", this.handleDragEnd.bind(this));
      item.addEventListener("dragover", this.handleDragOver.bind(this));
      item.addEventListener("dragenter", this.handleDragEnter.bind(this));
      item.addEventListener("dragleave", this.handleDragLeave.bind(this));
      item.addEventListener("drop", this.handleDrop.bind(this));
    });
  }

  handleDragStart(e) {
    this.draggedElement = e.target;
    this.draggedTaskId = parseInt(e.target.dataset.taskId);
    e.target.classList.add("dragging");

    // Set drag effect
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/html", e.target.outerHTML);

    // Add visual feedback
    setTimeout(() => {
      if (this.draggedElement) {
        this.draggedElement.style.display = "none";
      }
    }, 0);
  }

  handleDragEnd(e) {
    e.target.classList.remove("dragging");
    e.target.style.display = "";

    // Clean up all drag-over classes
    document.querySelectorAll(".task-item").forEach((item) => {
      item.classList.remove("drag-over");
    });

    this.draggedElement = null;
    this.draggedTaskId = null;
  }

  handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }

  handleDragEnter(e) {
    e.preventDefault();
    if (
      e.target.classList.contains("task-item") &&
      e.target !== this.draggedElement
    ) {
      e.target.classList.add("drag-over");
    }
  }

  handleDragLeave(e) {
    if (e.target.classList.contains("task-item")) {
      e.target.classList.remove("drag-over");
    }
  }

  handleDrop(e) {
    e.preventDefault();

    if (
      e.target.classList.contains("task-item") &&
      e.target !== this.draggedElement
    ) {
      const targetTaskId = parseInt(e.target.dataset.taskId);
      this.moveTaskToPosition(this.draggedTaskId, targetTaskId);
      e.target.classList.remove("drag-over");
    }
  }

  moveTaskToPosition(draggedTaskId, targetTaskId) {
    const draggedIndex = this.tasks.findIndex((t) => t.id === draggedTaskId);
    const targetIndex = this.tasks.findIndex((t) => t.id === targetTaskId);

    if (draggedIndex === -1 || targetIndex === -1) return;

    // Remove dragged task from current position
    const draggedTask = this.tasks.splice(draggedIndex, 1)[0];

    // Insert at new position
    this.tasks.splice(targetIndex, 0, draggedTask);

    this.updateDisplay();
    this.showToast("Task position updated!", "success");
  }

  moveTask(taskId, direction) {
    const taskIndex = this.tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return;

    const task = this.tasks[taskIndex];
    let newIndex;

    if (direction === "up" && taskIndex > 0) {
      newIndex = taskIndex - 1;
    } else if (direction === "down" && taskIndex < this.tasks.length - 1) {
      newIndex = taskIndex + 1;
    } else {
      return; // Can't move further
    }

    // Remove task from current position and insert at new position
    this.tasks.splice(taskIndex, 1);
    this.tasks.splice(newIndex, 0, task);

    this.updateDisplay();
    this.showToast(`Task moved ${direction}!`, "success");
  }

  formatTimestamp(date) {
    const now = new Date();
    const taskDate = new Date(date);
    const diffInMinutes = Math.floor((now - taskDate) / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) {
      return "Just now";
    } else if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInDays === 1) {
      return "Yesterday";
    } else if (diffInDays < 7) {
      return `${diffInDays} days ago`;
    } else {
      return taskDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year:
          taskDate.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
    }
  }

  escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }
}

// Initialize the app
const todoApp = new TodoApp();

// Keyboard accessibility
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    todoApp.taskInput.blur();
  }
});
