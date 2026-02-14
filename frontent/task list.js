// Auth check
if (!localStorage.getItem("token")) {
    window.location.href = "index.html";
}

var editingTaskId = null;

function displayTasks() {
    getTasks()
        .then(function(tasks) {
            tasks = tasks || [];
            var tasksList = document.getElementById("tasksList");
            tasksList.innerHTML = "";

            var today = new Date();
            today.setHours(0, 0, 0, 0);
            var oneDay = 1000 * 60 * 60 * 24;

            tasks.forEach(function(task) {
                var taskDeadline = new Date(task.deadline);
                taskDeadline.setHours(0, 0, 0, 0);
                var statusClass = "";
                var statusText = "";

                if (task.completed) {
                    statusClass = "completed";
                    statusText = "Completed";
                } else if (taskDeadline < today) {
                    statusClass = "overdue";
                    statusText = "Overdue";
                } else if (taskDeadline.getTime() === today.getTime()) {
                    statusClass = "due-today";
                    statusText = "Due Today";
                } else {
                    statusClass = "upcoming";
                    statusText = "Upcoming";
                }

                var countdown = "";
                if (!task.completed) {
                    var diffTime = taskDeadline - today;
                    var diffDays = Math.ceil(diffTime / oneDay);
                    countdown = diffDays >= 0 ? diffDays + " day(s) left" : "Past deadline";
                }

                var id = task.id;
                var div = document.createElement("div");
                div.className = "task-card";
                div.innerHTML = [
                    "<h3>" + task.title + "</h3>",
                    "<p><strong>Subject:</strong> " + task.subject + "</p>",
                    "<p><strong>Deadline:</strong> " + task.deadline + (countdown ? " (" + countdown + ")" : "") + "</p>",
                    "<p><strong>Priority:</strong> " + task.priority + "</p>",
                    "<span class=\"badge " + statusClass + "\">" + statusText + "</span>",
                    "<div class=\"task-actions\">",
                    "<button class=\"edit-btn\" onclick=\"openEditModal('" + id + "')\">Edit</button>",
                    "<button class=\"delete-btn\" onclick=\"deleteTaskById('" + id + "')\">Delete</button>",
                    "<button class=\"complete-btn\" onclick=\"toggleComplete('" + id + "')\">" + (task.completed ? "Mark Pending" : "Mark Complete") + "</button>",
                    "</div>"
                ].join("");
                tasksList.appendChild(div);
            });
        })
        .catch(function() {});
}

function toggleComplete(id) {
    getTasks().then(function(tasks) {
        var task = tasks.find(function(t) { return t.id === id; });
        if (!task) return;
        updateTask(id, { completed: !task.completed }).then(displayTasks).catch(function() {});
    });
}

function deleteTaskById(id) {
    deleteTask(id).then(displayTasks).catch(function() {});
}

function openEditModal(id) {
    getTasks().then(function(tasks) {
        var task = tasks.find(function(t) { return t.id === id; });
        if (!task) return;
        editingTaskId = id;
        document.getElementById("editSubject").value = task.subject;
        document.getElementById("editTitle").value = task.title;
        document.getElementById("editDeadline").value = task.deadline;
        document.getElementById("editPriority").value = task.priority;
        document.getElementById("editModal").style.display = "block";
    });
}

function closeModal() {
    editingTaskId = null;
    document.getElementById("editModal").style.display = "none";
}

function saveEdit() {
    if (editingTaskId == null) return;
    var subject = document.getElementById("editSubject").value.trim();
    var title = document.getElementById("editTitle").value.trim();
    var deadline = document.getElementById("editDeadline").value;
    var priority = document.getElementById("editPriority").value;
    if (!subject || !title || !deadline || !priority) return;
    updateTask(editingTaskId, { subject: subject, title: title, deadline: deadline, priority: priority })
        .then(function() {
            closeModal();
            displayTasks();
        })
        .catch(function() {});
}

document.getElementById("logoutBtn").addEventListener("click", function() {
    localStorage.removeItem("token");
    localStorage.removeItem("email");
    window.location.href = "index.html";
});

window.closeModal = closeModal;
window.saveEdit = saveEdit;
window.openEditModal = openEditModal;
window.toggleComplete = toggleComplete;
window.deleteTaskById = deleteTaskById;

document.addEventListener("DOMContentLoaded", function() {
    displayTasks();
});
