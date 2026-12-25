import { api, ApiError, session } from "./api.js";

// ===== Helper umum =====
export const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const TONES = {
  error: "border-red-700 bg-red-50 text-red-800",
  success: "border-green-700 bg-green-50 text-green-800",
};

const REASONS = {
  expired: ["error", "Sesi kamu berakhir. Silakan login kembali."],
  login_required: ["error", "Silakan login terlebih dahulu."],
  forbidden: ["error", "Creator Studio khusus akun dengan role creator."],
  registered: ["success", "Registrasi berhasil. Silakan login."],
  logout: ["success", "Kamu sudah keluar."],
};

// ===== Pesan =====
export function flash(type, message) {
  const el = document.getElementById("flash");
  el.className = `my-6 rounded-xl border-2 p-4 ${TONES[type]}`;
  el.textContent = message;
}

export function flashFromQuery() {
  const reason = new URLSearchParams(location.search).get("reason");
  if (REASONS[reason]) flash(...REASONS[reason]);
}

export function showFieldErrors(form, errors = {}) {
  Object.entries(errors).forEach(([field, messages]) => {
    const el = form.querySelector(`[data-error="${field}"]`);
    if (el) el.textContent = messages[0];
  });
}

export const clearErrors = (form) => form.querySelectorAll("[data-error]").forEach((el) => (el.textContent = ""));

// Menampilkan error API sebagai pesan, bukan crash
export function handleError(err, form = null) {
  if (!(err instanceof ApiError)) return flash("error", "Terjadi kesalahan. Coba lagi.");

  if (err.status === 422) {
    if (form) showFieldErrors(form, err.errors);
    flash("error", "Periksa kembali isian form.");
  } else if (err.status === 403) {
    flash("error", "Akses ditolak: akunmu tidak berhak melakukan aksi ini.");
  } else {
    flash("error", err.message);
  }
}

// ===== Loading state pada tombol =====
export function setBusy(button, busy, label = "Memproses...") {
  button.dataset.label ??= button.textContent;
  button.disabled = busy;
  button.textContent = busy ? label : button.dataset.label;
}

// Pola submit form: bersihkan error, nonaktifkan tombol, tangani error
export function bindForm(form, handler, busyLabel) {
  const submit = form.querySelector('[type="submit"]');

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors(form);
    setBusy(submit, true, busyLabel);
    try {
      await handler(new FormData(form));
    } catch (err) {
      handleError(err, form);
    } finally {
      setBusy(submit, false);
    }
  });
}

// ===== Navbar (sama di semua halaman, menu menyesuaikan login dan role) =====
async function logout(event) {
  event.currentTarget.disabled = true;
  try {
    await api("/auth/logout", { method: "POST", auth: true });
  } catch {
    // sesi di client tetap dihapus
  }
  session.clear();
  location.href = "./login.html?reason=logout";
}

export function renderNavbar() {
  const user = session.get()?.user;
  const page = location.pathname.split("/").pop() || "index.html";

  const items = [
    ["index.html", "Beranda"],
    ["vibe-grid.html", "Konten"],
    ...(user ? [["collection.html", "Collection"]] : []),
    ...(user?.role === "creator" ? [["studio.html", "Creator Studio"]] : []),
  ];

  const link = ([href, label]) => `
    <li><a href="./${href}" class="block py-2 font-medium hover:text-iris md:py-1 ${page === href ? "text-iris" : ""}" ${page === href ? 'aria-current="page"' : ""}>${label}</a></li>`;

  document.getElementById("navbar").innerHTML = `
    <nav class="group mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-5" aria-label="Navigasi utama">
      <a href="./index.html" class="font-display text-2xl font-extrabold tracking-tight">Flip<span class="text-flip">Play</span></a>

      <input id="menu-toggle" type="checkbox" class="sr-only" />
      <label for="menu-toggle" class="cursor-pointer rounded-lg p-2 group-has-focus-visible:outline-2 group-has-focus-visible:outline-iris md:hidden">
        <span class="sr-only">Buka atau tutup menu</span>
        <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" d="M4 7h16M4 12h16M4 17h16" /></svg>
      </label>

      <ul class="absolute inset-x-0 top-full hidden flex-col gap-1 border-b border-night/10 bg-paper px-5 pb-5 pt-2 group-has-checked:flex md:static md:flex md:flex-row md:items-center md:gap-8 md:border-0 md:bg-transparent md:p-0">
        ${items.map(link).join("")}
        ${
          user
            ? `<li class="text-sm text-night/70">${escapeHtml(user.name)} (${escapeHtml(user.role)})</li>
               <li><button id="logout" type="button" class="btn btn-outline py-1.5">Keluar</button></li>`
            : `<li><a href="./login.html" class="btn bg-night text-paper hover:bg-iris">Login</a></li>`
        }
      </ul>
    </nav>`;

  document.getElementById("logout")?.addEventListener("click", logout);
}
