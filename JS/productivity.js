// Habit Tracker Logic
const habitButtons = document.querySelectorAll(".habit-btn");
const streakCount = document.getElementById("streakCount");

let streak = 0;

habitButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!button.classList.contains("completed")) {
      button.classList.add("completed");
      button.textContent = "Completed";
      streak++;
      streakCount.textContent = streak;
    }
  });
});

// Task Manager Logic
const addTaskBtn = document.getElementById("addTaskBtn");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const API_URL = "http://localhost:5001";
const currentUserId = localStorage.getItem("user_id");

// Load Tasks on Boot
document.addEventListener("DOMContentLoaded", () => {
  if (currentUserId) {
    loadTasks();
  } else {
    taskList.innerHTML = "<li>Please log in to manage tasks.</li>";
  }
});

async function loadTasks() {
  try {
    const res = await fetch(`${API_URL}/tasks/${currentUserId}`);
    const tasks = await res.json();

    taskList.innerHTML = "";

    let pendingCount = 0;

    tasks.forEach(task => {
      if (task.status === "pending") pendingCount++;

      const li = document.createElement("li");
      li.dataset.id = task._id;

      const isDone = task.status === "completed";

      li.innerHTML = `
            <span class="${isDone ? 'task-done' : ''}">${task.title}</span>
            <div>
                <button class="complete-btn" style="color: ${isDone ? 'var(--success)' : ''}">${isDone ? 'Undo' : '✔'}</button>
                <button class="delete-btn">✖</button>
            </div>
        `;
      taskList.appendChild(li);
    });

    // Alert if coming to productivity page with pending tasks
    if (pendingCount > 0 && !sessionStorage.getItem("taskAlertShown")) {
      alert(`You have ${pendingCount} pending task(s) to complete today!`);
      sessionStorage.setItem("taskAlertShown", "true");
    }

  } catch (err) {
    console.error("Error loading tasks", err);
  }
}

// Add New Task
addTaskBtn.addEventListener("click", async () => {
  const taskText = taskInput.value.trim();
  if (taskText === "" || !currentUserId) return;

  try {
    const res = await fetch(`${API_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: currentUserId, title: taskText })
    });

    if (res.ok) {
      taskInput.value = "";
      loadTasks(); // reload list
    }
  } catch (err) {
    console.error("Failed to add task", err);
  }
});

// Handle Complete and Delete via Delegation
taskList.addEventListener("click", async (e) => {
  const li = e.target.closest("li");
  if (!li) return;
  const taskId = li.dataset.id;

  if (e.target.classList.contains("complete-btn")) {
    const span = li.querySelector("span");
    const isCurrentlyDone = span.classList.contains("task-done");
    const newStatus = isCurrentlyDone ? "pending" : "completed";

    try {
      await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus })
      });
      loadTasks();
    } catch (err) {
      console.error("Failed to update task", err);
    }
  }

  if (e.target.classList.contains("delete-btn")) {
    try {
      await fetch(`${API_URL}/tasks/${taskId}`, {
        method: "DELETE"
      });
      loadTasks();
    } catch (err) {
      console.error("Failed to delete task", err);
    }
  }
});
