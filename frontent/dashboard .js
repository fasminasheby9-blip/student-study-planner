document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if(username && password){
        // Save user in localStorage (frontend only)
        localStorage.setItem("username", username);
        localStorage.setItem("password", password);
        // Redirect to dashboard
        window.location.href = "dashboard.html";
    } else {
        alert("Please enter both name and password");
    }
});
