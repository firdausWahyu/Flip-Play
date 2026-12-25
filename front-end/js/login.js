import { api, session } from "./api.js";
import { renderNavbar, flashFromQuery, bindForm } from "./ui.js";

renderNavbar();
flashFromQuery();

bindForm(document.getElementById("form"), async (fd) => {
  const data = await api("/auth/login", { method: "POST", body: Object.fromEntries(fd) });
  session.set({ token: data.access_token, user: data.user });
  location.href = "./vibe-grid.html";
}, "Masuk...");
