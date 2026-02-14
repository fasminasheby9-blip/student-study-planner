// Check login
const username = localStorage.getItem("username");
if(!username){
    window.location.href = "index.html";
}

// Handle task form
document.getElementById("taskForm").addEventListener("submit", function(e){
    e.preventDefault();

    const taskName = document.getElementById("taskName").value;
    const taskDeadline = document.getElementById("taskDeadline").value;
    const taskPriority = document.getElementById("taskPriority").value;

    if(taskName && taskDeadline && taskPriority){
        let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

        const newTask = {
            id: Date.now(),
            name: taskName,
            deadline: taskDeadline,
            priority: taskPriority,
            done: false
        };

        tasks.push(newTask);
        localStorage.setItem("tasks", JSON.stringify(tasks));

        alert("Task added successfully!");
        window.location.href = "dashboard.html"; // Back to dashboard
    } else {
        alert("Please fill all fields.");
    }
});

// Back to dashboard button
document.getElementById("backBtn").addEventListener("click", () => {
    window.location.href = "dashboard.html";
});
