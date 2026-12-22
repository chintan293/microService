
// ====================================
// AUTHENTICATION ELEMENTS
// ====================================

const authContainer = document.getElementById("authContainer");
const todoContainer = document.getElementById("todoContainer");

const authForm = document.getElementById("authForm");
const authTitle = document.getElementById("authTitle");
const authSubtitle = document.getElementById("authSubtitle");
const authBtn = document.getElementById("authBtn");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const switchBtn = document.getElementById("switchBtn");
const switchText = document.getElementById("switchText");
const authMessage = document.getElementById("authMessage");

const welcomeUser = document.getElementById("welcomeUser");
const logoutBtn = document.getElementById("logoutBtn");


// ====================================
// TODO ELEMENTS
// ====================================

const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const emptyMessage = document.getElementById("emptyMessage");

const filterButtons = document.querySelectorAll(".filter");

let tasks = [];
let currentFilter = "all";
let isRegister = false;
let currentUser = null;


// ====================================
// AUTHENTICATION
// ====================================

// Switch between login and registration
switchBtn.addEventListener("click", event => {

    event.preventDefault();

    isRegister = !isRegister;

    authTitle.textContent = isRegister
        ? "Create Account"
        : "Welcome Back";

    authSubtitle.textContent = isRegister
        ? "Register to manage your tasks."
        : "Login to manage your tasks.";

    authBtn.textContent = isRegister
        ? "Register"
        : "Login";

    nameInput.style.display = isRegister
        ? "block"
        : "none";

    nameInput.required = isRegister;

    switchText.textContent = isRegister
        ? "Already have an account?"
        : "Don't have an account?";

    switchBtn.textContent = isRegister
        ? "Login"
        : "Register";

    authMessage.textContent = "";

    authForm.reset();
});


// Handle login and registration
authForm.addEventListener("submit", event => {

    event.preventDefault();

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const name = nameInput.value.trim();

    let users = JSON.parse(localStorage.getItem("users")) || [];

    if (isRegister) {

        // Registration validation
        if (name === "") {
            showMessage("Please enter your name.", "red");
            return;
        }

        if (password.length < 6) {
            showMessage("Password must be at least 6 characters.", "red");
            return;
        }

        const existingUser = users.find(user => user.email === email);

        if (existingUser) {
            showMessage("Email already registered!", "red");
            return;
        }

        const newUser = {
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);

        localStorage.setItem("users", JSON.stringify(users));

        showMessage("Registration successful! Please login.", "green");

        authForm.reset();

        // Switch to login
        isRegister = false;

        authTitle.textContent = "Welcome Back";
        authSubtitle.textContent = "Login to manage your tasks.";
        authBtn.textContent = "Login";
        nameInput.style.display = "none";
        nameInput.required = false;
        switchText.textContent = "Don't have an account?";
        switchBtn.textContent = "Register";

    } else {

        // Login validation
        const user = users.find(user =>
            user.email === email &&
            user.password === password
        );

        if (!user) {
            showMessage("Invalid email or password!", "red");
            return;
        }

        currentUser = user;

        localStorage.setItem("loggedInUser", user.email);

        authForm.reset();

        openTodoApp();
    }
});


// Display authentication message
function showMessage(message, color) {

    authMessage.textContent = message;
    authMessage.style.color = color;
}


// ====================================
// OPEN TODO APPLICATION
// ====================================

function openTodoApp() {

    authContainer.style.display = "none";
    todoContainer.style.display = "block";

    welcomeUser.textContent = `Welcome, ${currentUser.name}!`;

    // Load separate tasks for current user
    tasks = JSON.parse(
        localStorage.getItem("tasks_" + currentUser.email)
    ) || [];

    currentFilter = "all";

    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.filter === "all"
        );
    });

    displayTasks();
}


// ====================================
// LOGOUT
// ====================================

logoutBtn.addEventListener("click", () => {

    localStorage.removeItem("loggedInUser");

    currentUser = null;
    tasks = [];

    todoContainer.style.display = "none";
    authContainer.style.display = "block";

    authForm.reset();

    showMessage("You have logged out successfully.", "green");
});


// ====================================
// TODO TASK FUNCTIONS
// ====================================

// Save tasks separately for each user
function saveTasks() {

    if (!currentUser) return;

    localStorage.setItem(
        "tasks_" + currentUser.email,
        JSON.stringify(tasks)
    );
}


// Add task
function addTask() {

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    const task = {
        id: Date.now(),
        text: text,
        completed: false
    };

    tasks.push(task);

    taskInput.value = "";

    saveTasks();
    displayTasks();
}


// Display tasks
function displayTasks() {

    taskList.innerHTML = "";

    const filteredTasks = tasks.filter(task => {

        if (currentFilter === "pending") {
            return !task.completed;
        }

        if (currentFilter === "completed") {
            return task.completed;
        }

        return true;
    });

    taskCount.textContent = `${tasks.length} Tasks`;

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    filteredTasks.forEach(task => {

        const li = document.createElement("li");

        li.className = "task-item";

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = task.completed;

        checkbox.addEventListener("change", () => {
            toggleTask(task.id);
        });

        const span = document.createElement("span");

        span.className = "task-text";
        span.textContent = task.text;

        const deleteBtn = document.createElement("button");

        deleteBtn.className = "delete-btn";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            deleteTask(task.id);
        });

        li.append(checkbox, span, deleteBtn);

        taskList.appendChild(li);
    });
}


// Complete or uncomplete task
function toggleTask(id) {

    tasks = tasks.map(task => {

        if (task.id === id) {

            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;
    });

    saveTasks();
    displayTasks();
}


// Delete task
function deleteTask(id) {

    tasks = tasks.filter(task => task.id !== id);

    saveTasks();
    displayTasks();
}


// ====================================
// FILTER TASKS
// ====================================

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");

        currentFilter = button.dataset.filter;

        displayTasks();
    });
});


// ====================================
// EVENT LISTENERS
// ====================================

addBtn.addEventListener("click", addTask);

taskInput.addEventListener("keydown", event => {

    if (event.key === "Enter") {
        addTask();
    }
});


// ====================================
// CHECK EXISTING LOGIN SESSION
// ====================================

function checkLogin() {

    const loggedInEmail = localStorage.getItem("loggedInUser");

    if (loggedInEmail) {

        const users = JSON.parse(
            localStorage.getItem("users")
        ) || [];

        const user = users.find(
            user => user.email === loggedInEmail
        );

        if (user) {
            currentUser = user;
            openTodoApp();
            return;
        }

        localStorage.removeItem("loggedInUser");
    }

    authContainer.style.display = "block";
    todoContainer.style.display = "none";
}

checkLogin();
