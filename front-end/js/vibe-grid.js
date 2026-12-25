// ===== Konfigurasi =====
const API_URL = "http://127.0.0.1:8000/api"; // base URL flipplay-api (Laravel)

// Genre dari creator bebas ditulis, jadi dicocokkan tanpa membedakan huruf besar/kecil
const hasAnyTag = (anime, names) =>
  anime.genres.some((genre) => names.some((name) => genre.toLowerCase().includes(name.toLowerCase())));

const AURAS = {
  all: {
    label: "Semua",
    desc: "Menampilkan semua judul.",
    match: () => true,
  },
  energy: {
    label: "High Energy",
    desc: "Genre action, adventure, atau sports.",
    match: (anime) => hasAnyTag(anime, ["Action", "Adventure", "Sports"]),
  },
  melancholy: {
    label: "Melancholy",
    desc: "Genre drama atau romance.",
    match: (anime) => hasAnyTag(anime, ["Drama", "Romance"]),
  },
  classic: {
    label: "Klasik",
    desc: "Judul rilis tahun 2009 atau lebih lama.",
    match: (anime) => anime.year && anime.year <= 2009,
  },
  chill: {
    label: "Chill",
    desc: "Genre comedy, slice of life, atau gourmet.",
    match: (anime) => hasAnyTag(anime, ["Comedy", "Slice of Life", "Gourmet"]),
  },
};

// ===== State dan elemen =====
const state = { items: [], query: "", aura: "all", owned: new Set() };

const $ = (id) => document.getElementById(id);
const els = {
  search: $("search"),
  auras: $("auras"),
  auraDesc: $("aura-desc"),
  count: $("count"),
  loading: $("loading"),
  error: $("error"),
  errorMsg: $("error-msg"),
  retry: $("retry"),
  empty: $("empty"),
  grid: $("grid"),
};

const toggle = (el, visible) => el.classList.toggle("hidden", !visible);

// ===== Koleksi (hanya untuk pengguna yang sudah login) =====
const getSession = () => JSON.parse(localStorage.getItem("flipplay_session") ?? "null");

async function authFetch(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: { Accept: "application/json", "Content-Type": "application/json", Authorization: `Bearer ${getSession().token}` },
  });

  if (response.status === 401) {
    localStorage.removeItem("flipplay_session");
    location.href = "./login.html?reason=expired";
  }
  if (!response.ok) throw new Error(`Server membalas dengan status ${response.status}`);
  return response.json();
}

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

// Ubah data dari API menjadi bentuk yang dipakai halaman ini
const normalize = (item) => ({
  id: item.id,
  title: item.title,
  image: item.thumbnail_url,
  type: item.type,
  year: item.release_year,
  genres: item.genre ? [item.genre] : [],
});

// ===== Template =====
const auraButtonTemplate = ([key, aura]) => {
  const active = key === state.aura;
  const style = active ? "bg-night text-paper" : "border-2 border-night hover:bg-night hover:text-paper";
  return `<button type="button" data-aura="${key}" aria-pressed="${active}" class="btn py-2 text-sm ${style}">${aura.label}</button>`;
};

const collectButton = (anime) => {
  if (!getSession()) return "";
  const owned = state.owned.has(anime.id);
  return `<button type="button" data-collect="${anime.id}" class="btn ${owned ? "btn-outline" : "btn-primary"} mt-3 w-full px-3 py-1.5 text-xs">${owned ? "Hapus dari koleksi" : "+ Koleksi"}</button>`;
};

const cardTemplate = (anime) => {
  const { title, image } = anime;
  const meta = [anime.type, anime.year].filter(Boolean).join(", ");
  const genres = anime.genres
    .slice(0, 2)
    .map((name) => `<span class="rounded-full bg-iris/10 px-2 py-0.5 text-[11px] font-medium text-iris">${escapeHtml(name)}</span>`)
    .join("");
  const poster = image
    ? `<img src="${escapeHtml(image)}" alt="Poster ${escapeHtml(title)}" loading="lazy" class="h-full w-full object-cover" />`
    : "";

  return `
    <li>
      <article class="h-full overflow-hidden rounded-xl bg-white shadow-sm">
        <div class="aspect-3/4 bg-linear-to-br from-iris to-flip">${poster}</div>
        <div class="p-3">
          <h3 class="line-clamp-2 font-display text-sm font-semibold leading-snug">${escapeHtml(title)}</h3>
          <p class="mt-1 text-xs text-night/70">${escapeHtml(meta)}</p>
          <div class="mt-2 flex flex-wrap gap-1">${genres}</div>
          ${collectButton(anime)}
        </div>
      </article>
    </li>`;
};

// ===== Render =====
const getVisibleItems = () => {
  const { match } = AURAS[state.aura];
  const query = state.query.trim().toLowerCase();

  return state.items
    .filter(match)
    .filter((anime) => [anime.title, anime.altTitle].some((t) => t?.toLowerCase().includes(query)));
};

function renderAuras() {
  els.auras.innerHTML = Object.entries(AURAS).map(auraButtonTemplate).join("");
  els.auraDesc.textContent = AURAS[state.aura].desc;
}

function renderGrid() {
  const visible = getVisibleItems();
  els.grid.innerHTML = visible.map(cardTemplate).join("");
  els.count.textContent = `Menampilkan ${visible.length} dari ${state.items.length} judul`;
  toggle(els.empty, visible.length === 0 && state.items.length > 0);
}

// ===== Ambil data =====
async function fetchPage(page) {
  const response = await fetch(`${API_URL}/media?page=${page}`, { headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`Server membalas dengan status ${response.status}`);
  return response.json();
}

async function loadAnime() {
  toggle(els.loading, true);
  toggle(els.error, false);
  els.grid.innerHTML = "";
  els.count.textContent = "";

  try {
    // Halaman pertama memberi tahu jumlah halaman, sisanya diambil bersamaan
    const first = await fetchPage(1);
    const rest = await Promise.all(Array.from({ length: first.meta.last_page - 1 }, (_, i) => fetchPage(i + 2)));

    state.items = [first, ...rest].flatMap((page) => page.data.map(normalize));
    if (getSession()) {
      try {
        const mine = await authFetch("/collection");
        state.owned = new Set(mine.data.collection.map((media) => media.id));
      } catch {
        // tombol koleksi tetap tampil, hanya tanpa status
      }
    }
    renderGrid();
  } catch (err) {
    console.error("Gagal memuat data:", err);
    els.errorMsg.textContent = `${err.message}. Pastikan backend Laravel berjalan (php artisan serve), lalu coba lagi.`;
    toggle(els.error, true);
  } finally {
    toggle(els.loading, false);
  }
}

// ===== Event handling =====
els.search.addEventListener("input", (e) => {
  state.query = e.target.value;
  renderGrid();
});

els.auras.addEventListener("click", (e) => {
  const button = e.target.closest("[data-aura]");
  if (!button) return;
  state.aura = button.dataset.aura;
  renderAuras();
  renderGrid();
});

els.grid.addEventListener("click", async (e) => {
  const button = e.target.closest("[data-collect]");
  if (!button) return;

  const id = Number(button.dataset.collect);
  button.disabled = true;
  try {
    if (state.owned.has(id)) {
      await authFetch(`/collection/${id}`, { method: "DELETE" });
      state.owned.delete(id);
    } else {
      await authFetch("/collection", { method: "POST", body: JSON.stringify({ media_id: id }) });
      state.owned.add(id);
    }
    renderGrid();
  } catch (err) {
    button.disabled = false;
    els.count.textContent = err.message;
  }
});

els.retry.addEventListener("click", loadAnime);

renderAuras();
loadAnime();
