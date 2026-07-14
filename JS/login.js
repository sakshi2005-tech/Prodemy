const sign_in_btn = document.querySelector("#sign-in-btn");
const sign_up_btn = document.querySelector("#sign-up-btn");
const container = document.querySelector(".container");

const signupForm = document.querySelector(".sign-up-form");
const signupPassword = document.querySelector("#signup-password");
const confirmPassword = document.querySelector("#confirm-password");
const passwordError = document.querySelector("#password-error");


sign_up_btn.addEventListener("click", () => {
  container.classList.add("sign-up-mode");
});

sign_in_btn.addEventListener("click", () => {
  container.classList.remove("sign-up-mode");
});


const togglePassword = (toggleId, passwordId) => {
  const toggleIcon = document.querySelector(toggleId);
  const passwordField = document.querySelector(passwordId);

  if (toggleIcon && passwordField) {
    toggleIcon.addEventListener("click", () => {
      const isPassword = passwordField.type === "password";

      passwordField.type = isPassword ? "text" : "password";

      if (isPassword) {
        toggleIcon.classList.remove("bi-eye-slash-fill");
        toggleIcon.classList.add("bi-eye-fill");
      } else {
        toggleIcon.classList.remove("bi-eye-fill");
        toggleIcon.classList.add("bi-eye-slash-fill");
      }
    });
  }
};


togglePassword("#toggle-login-password", "#login-password");
togglePassword("#toggle-signup-password", "#signup-password");
togglePassword("#toggle-confirm-password", "#confirm-password");

confirmPassword.addEventListener("input", () => {
  if (signupPassword.value !== confirmPassword.value) {
    passwordError.textContent = "Password does not match";
    passwordError.style.display = "block";
  } else {
    passwordError.textContent = "";
    passwordError.style.display = "none";
  }
});

const loginForm = document.querySelector(".sign-in-form");

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.querySelector("#login-email").value;
  const password = document.querySelector("#login-password").value;

  try {
    const response = await fetch("http://localhost:5001/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Login successful!");
      // Store user info for other pages
      localStorage.setItem("user_id", data.user_id);
      localStorage.setItem("username", data.username);

      // Redirect to Flask's /dashboard route (Python renders the template with the real session name)
      window.location.href = "/templates/dashboard.html";
    } else {
      alert(data.message || "Login failed");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("Server error. Please try again later.");
  }
});

signupForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.querySelector("#signup-name").value;
  const email = document.querySelector("#signup-email").value;
  const password = signupPassword.value;
  const confirm = confirmPassword.value;

  if (password !== confirm) {
    passwordError.textContent = "Password does not match";
    passwordError.style.display = "block";
    return;
  }

  try {
    const response = await fetch("http://localhost:5001/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await response.json();

    if (response.ok) {
      alert("Account created successfully!");
      container.classList.remove("sign-up-mode"); // Switch to login
    } else {
      alert(data.message || "Signup failed");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("Server error. Please try again later.");
  }
});
