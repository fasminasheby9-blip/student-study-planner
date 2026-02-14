// --- Integration with backend ---
// API_BASE: "" when frontend and API are same origin (localhost:3000 or Render URL); else backend URL for dev
// All getTasks/createTask/updateTask/deleteTask use apiFetch() which adds Authorization: Bearer <token>
// Backend middleware (auth.js) validates token; 401 response triggers redirect to login here

(function () {
  var origin = window.location.origin;
  var sameOrigin = origin === "http://localhost:3000" || origin === "http://127.0.0.1:3000" || origin.indexOf("onrender.com") !== -1;
  window.API_BASE = sameOrigin ? "" : "http://localhost:3000";
})();

function getAuthHeader() {
  var token = localStorage.getItem("token");
  return token ? { Authorization: "Bearer " + token } : {};
}

function apiFetch(path, options) {
  var url = (window.API_BASE || "") + path;
  var opts = options || {};
  opts.headers = Object.assign({ "Content-Type": "application/json" }, opts.headers || {}, getAuthHeader());
  return fetch(url, opts).then(function (res) {
    if (res.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("email");
      window.location.href = "index.html";
      return Promise.reject(new Error("Unauthorized"));
    }
    return res;
  });
}

function getTasks() {
  return apiFetch("/api/tasks").then(function (r) { return r.json(); });
}

function createTask(body) {
  return apiFetch("/api/tasks", { method: "POST", body: JSON.stringify(body) }).then(function (r) { return r.json(); });
}

function updateTask(id, body) {
  return apiFetch("/api/tasks/" + id, { method: "PATCH", body: JSON.stringify(body) }).then(function (r) { return r.json(); });
}

function deleteTask(id) {
  return apiFetch("/api/tasks/" + id, { method: "DELETE" }).then(function (r) {
    return r.status === 204 ? Promise.resolve() : r.json();
  });
}
