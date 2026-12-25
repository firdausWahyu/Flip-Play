import { api } from "./api.js";
import { renderNavbar, bindForm } from "./ui.js";

renderNavbar();

const form = document.getElementById("form");

// Nama dan email dari form di index.html langsung mengisi form ini
const params = new URLSearchParams(location.search);
["name", "email"].forEach((field) => {
  if (params.has(field)) form.elements[field].value = params.get(field);
});
if (params.has("email")) form.elements.password.focus();

// Role tidak dikirim: server menetapkan role default "user"
bindForm(form, async (fd) => {
  await api("/auth/register", { method: "POST", body: Object.fromEntries(fd) });
  location.href = "./login.html?reason=registered";
}, "Mendaftar...");
