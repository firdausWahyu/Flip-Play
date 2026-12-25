import { api, session } from "./api.js";
import { renderNavbar, flash, handleError, escapeHtml } from "./ui.js";

// ===== Route guard: koleksi hanya untuk pengguna yang sudah login =====
function init() {
  const grid = document.getElementById("grid");
  const status = document.getElementById("status");

  const cardTemplate = (media) => `
    <li>
      <article class="h-full overflow-hidden rounded-lg bg-white shadow-sm">
        <div class="aspect-3/4 bg-linear-to-br from-iris to-flip">
          ${media.thumbnail_url ? `<img src="${escapeHtml(media.thumbnail_url)}" alt="Cover ${escapeHtml(media.title)}" loading="lazy" class="h-full w-full object-cover" />` : ""}
        </div>
        <div class="p-3">
          <h3 class="line-clamp-2 font-display text-sm font-semibold leading-snug">${escapeHtml(media.title)}</h3>
          <p class="mt-1 text-xs text-night/70">${escapeHtml([media.type, media.genre, media.release_year].filter(Boolean).join(", "))}</p>
          <button type="button" data-remove="${media.id}" class="btn btn-outline mt-3 w-full px-3 py-1.5 text-xs">Hapus dari koleksi</button>
        </div>
      </article>
    </li>`;

  async function loadCollection() {
    status.textContent = "Memuat koleksi...";
    try {
      const { data } = await api("/collection", { auth: true });
      grid.innerHTML = data.collection.map(cardTemplate).join("");
      status.textContent = data.collection.length
        ? `${data.collection.length} judul di koleksimu.`
        : "Koleksimu masih kosong. Tambahkan judul dari halaman Konten.";
    } catch (err) {
      status.textContent = "";
      handleError(err);
    }
  }

  grid.addEventListener("click", async (event) => {
    const id = event.target.dataset.remove;
    if (!id) return;

    event.target.disabled = true;
    try {
      await api(`/collection/${id}`, { method: "DELETE", auth: true });
      flash("success", "Dihapus dari koleksi.");
      await loadCollection();
    } catch (err) {
      event.target.disabled = false;
      handleError(err);
    }
  });

  renderNavbar();
  loadCollection();
}

if (session.get()) init();
else location.replace("./login.html?reason=login_required");
