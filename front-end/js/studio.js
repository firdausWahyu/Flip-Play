import { api, session } from "./api.js";
import { renderNavbar, flash, handleError, bindForm, escapeHtml } from "./ui.js";

// ===== Route guard =====
function guard() {
  const current = session.get();
  if (!current) return location.replace("./login.html?reason=login_required");
  if (current.user.role !== "creator") return location.replace("./login.html?reason=forbidden");
  return true;
}

function init() {
  const form = document.getElementById("form");
  const rows = document.getElementById("rows");
  const status = document.getElementById("status");
  const heading = document.getElementById("form-title");
  const cancel = document.getElementById("cancel");
  const preview = document.getElementById("preview");
  let items = [];
  let editingId = null;

  // ===== Template =====
  const rowTemplate = (m) => `
    <tr class="border-t border-night/10">
      <td class="py-2 pr-3 font-medium">${escapeHtml(m.title)}</td>
      <td class="pr-3 text-sm">${escapeHtml(m.type)}</td>
      <td class="pr-3 text-sm">${m.thumbnail_url ? `<a href="${escapeHtml(m.thumbnail_url)}" target="_blank" rel="noopener" class="text-iris underline">Lihat</a>` : "-"}</td>
      <td class="space-x-2 whitespace-nowrap py-2 text-right">
        <button type="button" data-edit="${m.id}" class="btn btn-outline px-3 py-1 text-sm">Ubah</button>
        <button type="button" data-delete="${m.id}" class="btn btn-dark px-3 py-1 text-sm">Hapus</button>
      </td>
    </tr>`;

  // ===== Tampilan form =====
  function showPreview(url) {
    preview.classList.toggle("hidden", !url);
    preview.querySelector("img").src = url ?? "";
    preview.querySelector("a").href = url ?? "#";
    preview.querySelector("a").textContent = url ?? "";
  }

  function setMode(media = null) {
    editingId = media?.id ?? null;
    heading.textContent = media ? `Ubah konten #${media.id}` : "Tambah konten";
    cancel.classList.toggle("hidden", !media);
  }

  function resetForm() {
    form.reset();
    setMode();
    showPreview(null);
  }

  // ===== Data =====
  async function loadList() {
    status.textContent = "Memuat daftar konten...";
    try {
      items = (await api("/studio/media", { auth: true })).data;
      rows.innerHTML = items.map(rowTemplate).join("");
      status.textContent = items.length ? "" : "Belum ada konten.";
    } catch (err) {
      status.textContent = "";
      handleError(err);
    }
  }

  // Simpan konten (JSON), lalu unggah cover (FormData) jika ada file
  bindForm(form, async (fd) => {
    const payload = {
      title: fd.get("title"),
      type: fd.get("type"),
      genre: fd.get("genre"),
      release_year: fd.get("release_year") ? Number(fd.get("release_year")) : null,
      description: fd.get("description") || null,
    };

    const saved = editingId
      ? await api(`/studio/media/${editingId}`, { method: "PATCH", auth: true, body: payload })
      : await api("/studio/media", { method: "POST", auth: true, body: payload });
    setMode(saved.data); // jika upload gagal, kirim ulang form akan mengubah konten yang sama

    const file = fd.get("thumbnail");
    if (file?.size) {
      const body = new FormData();
      body.append("thumbnail", file);
      const uploaded = await api(`/studio/media/${saved.data.id}/thumbnail`, { method: "POST", auth: true, body });
      showPreview(uploaded.data.thumbnail_url);
    }

    flash("success", "Konten berhasil disimpan.");
    await loadList();
    form.reset();
    setMode();
    if (!file?.size) showPreview(null); // cover yang baru diunggah tetap tampil sebagai pratinjau
  }, "Menyimpan...");

  // ===== Event: ubah dan hapus =====
  rows.addEventListener("click", async (event) => {
    const editId = event.target.dataset.edit;
    const deleteId = event.target.dataset.delete;

    if (editId) {
      const media = items.find((m) => m.id === Number(editId));
      ["title", "type", "genre", "release_year", "description"].forEach((name) => (form.elements[name].value = media[name] ?? ""));
      setMode(media);
      showPreview(media.thumbnail_url);
      form.scrollIntoView({ behavior: "smooth" });
    }

    if (deleteId && confirm("Hapus konten ini?")) {
      event.target.disabled = true;
      try {
        await api(`/studio/media/${deleteId}`, { method: "DELETE", auth: true });
        flash("success", "Konten dihapus.");
        if (editingId === Number(deleteId)) resetForm();
        await loadList();
      } catch (err) {
        event.target.disabled = false;
        handleError(err);
      }
    }
  });

  cancel.addEventListener("click", resetForm);

  renderNavbar();
  loadList();
}

if (guard()) init();
