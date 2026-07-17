const form = document.getElementById("recordForm");
const formTitle = document.getElementById("formTitle");
const submitButton = document.getElementById("submitButton");
const cancelEditButton = document.getElementById("cancelEditButton");
const recordIdInput = document.getElementById("recordId");
const recordsContainer = document.getElementById("records");
const searchInput = document.getElementById("search");
const categoryFilter = document.getElementById("filter");
const statusFilter = document.getElementById("statusFilter");
const recordCount = document.getElementById("recordCount");
const emptyState = document.getElementById("emptyState");
const message = document.getElementById("message");
const confirmModal = document.getElementById("confirmModal");
const successModal = document.getElementById("successModal");
const successModalMessage = document.getElementById("successModalMessage");
const confirmDeleteButton = document.getElementById("confirmDeleteButton");
const cancelDeleteButton = document.getElementById("cancelDeleteButton");
const closeSuccessModalButton = document.getElementById("closeSuccessModalButton");

let pendingDeleteId = null;

let records = [];

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showMessage(text, type = "success") {
  message.textContent = text;
  message.className = `message ${type}`;

  window.clearTimeout(showMessage.timeoutId);
  showMessage.timeoutId = window.setTimeout(() => {
    message.textContent = "";
    message.className = "message";
  }, 3500);
}

function openModal(modal) {
  modal.classList.remove("hidden");
  document.body.classList.add("modal-open");

  const firstButton = modal.querySelector("button");
  if (firstButton) firstButton.focus();
}

function closeModal(modal) {
  modal.classList.add("hidden");

  if (confirmModal.classList.contains("hidden") && successModal.classList.contains("hidden")) {
    document.body.classList.remove("modal-open");
  }
}

function showSuccessModal(text) {
  successModalMessage.textContent = text;
  openModal(successModal);
}

function openDeleteModal(id) {
  pendingDeleteId = id;
  openModal(confirmModal);
}

function closeDeleteModal() {
  pendingDeleteId = null;
  confirmDeleteButton.disabled = false;
  confirmDeleteButton.textContent = "Obriši";
  closeModal(confirmModal);
}

function getFormRecord() {
  return {
    title: document.getElementById("title").value.trim(),
    category: document.getElementById("category").value,
    date: document.getElementById("date").value,
    status: document.getElementById("status").value,
    description: document.getElementById("description").value.trim()
  };
}

function resetForm() {
  form.reset();
  recordIdInput.value = "";
  formTitle.textContent = "Novi zapis";
  submitButton.textContent = "Dodaj projekt";
  cancelEditButton.classList.add("hidden");
}

function startEdit(record) {
  recordIdInput.value = record.id;
  document.getElementById("title").value = record.title || "";
  document.getElementById("category").value = record.category || "Ostalo";
  document.getElementById("date").value = record.date || "";
  document.getElementById("status").value = record.status || "Aktivan";
  document.getElementById("description").value = record.description || "";

  formTitle.textContent = "Uredi zapis";
  submitButton.textContent = "Spremi promjene";
  cancelEditButton.classList.remove("hidden");
  form.scrollIntoView({ behavior: "smooth", block: "start" });
}

function getFilteredRecords() {
  const searchTerm = searchInput.value.trim().toLowerCase();
  const selectedCategory = categoryFilter.value;
  const selectedStatus = statusFilter.value;

  return records.filter((record) => {
    const searchableText = [
      record.title,
      record.category,
      record.date,
      record.status,
      record.description
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
    const matchesCategory =
      selectedCategory === "Sve" || record.category === selectedCategory;
    const matchesStatus =
      selectedStatus === "Sve" || record.status === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });
}

function renderRecords() {
  const filteredRecords = getFilteredRecords();
  recordsContainer.innerHTML = "";

  filteredRecords.forEach((record) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <h3>${escapeHtml(record.title)}</h3>
      <p><strong>Kategorija:</strong> ${escapeHtml(record.category)}</p>
      <p><strong>Datum:</strong> ${escapeHtml(record.date)}</p>
      <p><strong>Status:</strong> ${escapeHtml(record.status)}</p>
      <p><strong>Opis:</strong> ${escapeHtml(record.description || "Nema opisa")}</p>
      <div class="card-actions">
        <button type="button" class="edit-button" data-id="${record.id}">Uredi</button>
        <button type="button" class="delete-button" data-id="${record.id}">Obriši</button>
      </div>
    `;
    recordsContainer.appendChild(card);
  });

  recordCount.textContent = `${filteredRecords.length} od ${records.length} zapisa`;
  emptyState.classList.toggle("hidden", filteredRecords.length !== 0);
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const record = getFormRecord();
  const editingId = recordIdInput.value;

  if (!record.title || !record.date) {
    showMessage("Naziv i datum su obavezni.", "error");
    return;
  }

  submitButton.disabled = true;

  try {
    if (editingId) {
      await updateRecord(editingId, record);
      showMessage("Zapis je uspješno uređen.");
    } else {
      await addRecord(record);
      showSuccessModal("Projekt je uspješno dodan.");
    }

    resetForm();
  } catch (error) {
    console.error("Greška pri spremanju:", error);
    showMessage(`Spremanje nije uspjelo: ${error.message}`, "error");
  } finally {
    submitButton.disabled = false;
  }
});

recordsContainer.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-id]");
  if (!button) return;

  const id = button.dataset.id;
  const record = records.find((item) => item.id === id);

  if (button.classList.contains("edit-button") && record) {
    startEdit(record);
    return;
  }

  if (button.classList.contains("delete-button")) {
    openDeleteModal(id);
  }
});

confirmDeleteButton.addEventListener("click", async () => {
  if (!pendingDeleteId) return;

  const id = pendingDeleteId;
  confirmDeleteButton.disabled = true;
  confirmDeleteButton.textContent = "Brisanje...";

  try {
    await deleteRecord(id);
    if (recordIdInput.value === id) resetForm();
    closeDeleteModal();
    showSuccessModal("Zapis je uspješno obrisan.");
  } catch (error) {
    console.error("Greška pri brisanju:", error);
    closeDeleteModal();
    showMessage(`Brisanje nije uspjelo: ${error.message}`, "error");
  }
});

cancelDeleteButton.addEventListener("click", closeDeleteModal);
closeSuccessModalButton.addEventListener("click", () => closeModal(successModal));

document.querySelectorAll("[data-close-modal]").forEach((overlay) => {
  overlay.addEventListener("click", () => {
    if (overlay.dataset.closeModal === "confirm") closeDeleteModal();
    if (overlay.dataset.closeModal === "success") closeModal(successModal);
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;

  if (!confirmModal.classList.contains("hidden")) closeDeleteModal();
  if (!successModal.classList.contains("hidden")) closeModal(successModal);
});

cancelEditButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderRecords);
categoryFilter.addEventListener("change", renderRecords);
statusFilter.addEventListener("change", renderRecords);

subscribeToRecords(
  (updatedRecords) => {
    records = updatedRecords;
    renderRecords();
  },
  (error) => {
    console.error("Greška pri dohvaćanju podataka:", error);
    showMessage(
      `Firebase nije dostupan: ${error.message}. Provjerite Realtime Database pravila i databaseURL.`,
      "error"
    );
  }
);
