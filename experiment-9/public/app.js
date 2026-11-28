const authView = document.querySelector("#auth-view");
const accountView = document.querySelector("#account-view");
const authForm = document.querySelector("#auth-form");
const nameField = document.querySelector("#name-field");
const nameInput = document.querySelector("#name");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const submitButton = document.querySelector(".submit-button");
const submitLabel = document.querySelector("#submit-label");
const formHint = document.querySelector("#form-hint");
const message = document.querySelector("#message");
const accountMessage = document.querySelector("#account-message");
const statusPill = document.querySelector(".status-pill");
const connectionStatus = document.querySelector("#connection-status");

let mode = "login";

function showMessage(element, text, type = "") {
    element.textContent = text;
    element.classList.toggle("success", type === "success");
}

function setMode(nextMode) {
    mode = nextMode;
    const registering = mode === "register";
    document.querySelector("#login-tab").classList.toggle("active", !registering);
    document.querySelector("#login-tab").setAttribute("aria-selected", String(!registering));
    document.querySelector("#register-tab").classList.toggle("active", registering);
    document.querySelector("#register-tab").setAttribute("aria-selected", String(registering));
    nameField.classList.toggle("hidden", !registering);
    nameInput.required = registering;
    passwordInput.autocomplete = registering ? "new-password" : "current-password";
    submitLabel.textContent = registering ? "Create account" : "Log in";
    document.querySelector("#panel-title").textContent = registering ? "Create your account" : "Welcome back";
    formHint.textContent = registering
        ? "Your password will be securely hashed before it is saved."
        : "Use your email and password to continue.";
    showMessage(message, "");
}

function showAccount(user) {
    authView.classList.add("hidden");
    accountView.classList.remove("hidden");
    document.querySelector("#account-name").textContent = "Hello, " + user.name;
    document.querySelector("#account-email").textContent = user.email;
    document.querySelector("#avatar").textContent = user.name.trim().charAt(0).toUpperCase();
    document.querySelector("#panel-title").textContent = "You’re signed in";
}

function showAuth() {
    accountView.classList.add("hidden");
    authView.classList.remove("hidden");
    document.querySelector("#panel-title").textContent = mode === "register" ? "Create your account" : "Welcome back";
}

async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const data = response.status === 204 ? {} : await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "The request could not be completed.");
    return data;
}

async function checkServer() {
    try {
        const health = await apiRequest("/api/health");
        const ready = health.status === "ready";
        connectionStatus.textContent = ready ? "MongoDB connected" : "Connecting";
        statusPill.classList.toggle("ready", ready);
        statusPill.classList.toggle("error", !ready);
    } catch {
        connectionStatus.textContent = "Unavailable";
        statusPill.classList.add("error");
    }
}

document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
});

authForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showMessage(message, "");
    if (!authForm.reportValidity()) return;

    submitButton.disabled = true;
    submitLabel.textContent = mode === "register" ? "Creating account…" : "Signing in…";
    try {
        const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
        const payload = {
            email: emailInput.value.trim(),
            password: passwordInput.value
        };
        if (mode === "register") payload.name = nameInput.value.trim();
        const result = await apiRequest(endpoint, {
            method: "POST",
            body: JSON.stringify(payload)
        });
        authForm.reset();
        showAccount(result.user);
    } catch (error) {
        showMessage(message, error.message);
    } finally {
        submitButton.disabled = false;
        submitLabel.textContent = mode === "register" ? "Create account" : "Log in";
    }
});

document.querySelector("#logout-button").addEventListener("click", async () => {
    const button = document.querySelector("#logout-button");
    button.disabled = true;
    showMessage(accountMessage, "");
    try {
        await apiRequest("/api/auth/logout", { method: "POST", body: "{}" });
        showAuth();
        showMessage(message, "You have been logged out.", "success");
    } catch (error) {
        showMessage(accountMessage, error.message);
    } finally {
        button.disabled = false;
    }
});

async function restoreSession() {
    await checkServer();
    try {
        const result = await apiRequest("/api/auth/me");
        showAccount(result.user);
    } catch {
        showAuth();
    }
}

restoreSession();
