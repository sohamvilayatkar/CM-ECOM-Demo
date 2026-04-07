import { login } from "../auth.js";
import { renderNavbar, setAlert } from "../ui.js";

renderNavbar();

const form = document.getElementById("form");
const email = document.getElementById("email");
const password = document.getElementById("password");
const alertBox = document.getElementById("alert");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const result = login(email.value, password.value);
  if (!result.ok) {
    setAlert(alertBox, { type: "danger", message: result.error });
    return;
  }
  window.location.href = result.user.role === "supplier" ? "/dashboard.html" : "/";
});

