// Alamat flipplay-api (php artisan serve)
const CONTACT_URL = "http://127.0.0.1:8000/api/contacts";

const form = document.getElementById("contact-form");
const statusText = document.getElementById("contact-status");
const button = form.querySelector('button[type="submit"]');

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  button.disabled = true;
  statusText.textContent = "Mengirim...";

  try {
    const response = await fetch(CONTACT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(result.message || `Status ${response.status}`);

    form.reset();
    statusText.textContent = result.message;
  } catch (error) {
    statusText.textContent = `Gagal mengirim: ${error.message}`;
  } finally {
    button.disabled = false;
  }
});
