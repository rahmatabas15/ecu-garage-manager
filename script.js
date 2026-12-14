
const STORAGE_KEY = "ecu_garage_database_v1";

let records = [];
let currentFilter = "all";

// ELEMENTS
const form = document.getElementById("serviceForm");
const historyList = document.getElementById("historyList");
const searchInput = document.getElementById("search");

// FORMAT TANGGAL
function todayISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset();

  return new Date(now.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 10);
}

function formatDate(date) {
  if (!date) return "-";

  return new Date(date + "T00:00:00").toLocaleDateString(
    "id-ID",
    {
      day: "numeric",
      month: "long",
      year: "numeric"
    }
  );
}

function rupiah(value) {
  return "Rp " + Number(value || 0).toLocaleString("id-ID");
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

// TANGGAL OTOMATIS
function initializeDates() {
  const today = todayISO();

  document.getElementById("serviceDate").value = today;
  document.getElementById("warrantyStart").value = today;

  document.getElementById("todayDate").textContent =
    formatDate(today);
}

// DATABASE
function loadRecords() {
  try {
    records = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );

    if (!Array.isArray(records)) {
      records = [];
    }
  } catch (error) {
    records = [];
  }

  updateDashboard();
  renderHistory();
}

function saveRecords() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(records)
  );

  updateDashboard();
  renderHistory();
}

// STATUS GARANSI
function isWarrantyActive(record) {
  return record.warrantyEnd >= todayISO();
}

// DASHBOARD
function updateDashboard() {
  const active = records.filter(isWarrantyActive).length;
  const expired = records.length - active;

  document.getElementById("totalService").textContent =
    records.length;

  document.getElementById("activeWarranty").textContent =
    active;

  document.getElementById("expiredWarranty").textContent =
    expired;
}

// INPUT DATA
form.addEventListener("submit", function(event) {
  event.preventDefault();

  const id = document.getElementById("editId").value;

  const motorChoice =
    document.getElementById("motor").value;

  const otherMotor =
    document.getElementById("otherMotor").value.trim();

  const motor = motorChoice === "Lainnya"
    ? otherMotor
    : motorChoice;

  if (!motor) {
    alert("Masukkan tipe motor!");
    return;
  }

  const serviceDate =
    document.getElementById("serviceDate").value;

  const warrantyStart =
    document.getElementById("warrantyStart").value;

  const warrantyEnd =
    document.getElementById("warrantyEnd").value;

  if (warrantyEnd < warrantyStart) {
    alert(
      "Tanggal akhir garansi tidak boleh sebelum tanggal mulai!"
    );
    return;
  }

  const optimized = [
    ...document.querySelectorAll(
      'input[name="optimized"]:checked'
    )
  ].map(input => input.value);

  const record = {
    id: id || String(Date.now()),

    customer:
      document.getElementById("customer").value.trim(),

    phone:
      document.getElementById("phone").value.trim(),

    serviceDate,

    motor,

    year:
      document.getElementById("year").value,

    cc:
      document.getElementById("cc").value,

    ecu:
      document.getElementById("ecu").value,

    engine:
      document.getElementById("engine").value.trim(),

    fuel:
      document.getElementById("fuel").value,

    specs:
      document.getElementById("specs").value.trim(),

    optimized,

    notes:
      document.getElementById("notes").value.trim(),

    // CATATAN UNTUK PEMILIK MOTOR
    ownerNotes:
      document.getElementById("ownerNotes").value.trim(),

    warrantyStart,

    warrantyEnd,

    price:
      document.getElementById("price").value || 0
  };

  if (id) {
    const index = records.findIndex(
      item => item.id === id
    );

    if (index !== -1) {
      records[index] = record;
    }

    alert("Data pengerjaan berhasil diperbarui!");
  } else {
    records.unshift(record);

    alert("Data pengerjaan berhasil disimpan!");
  }

  saveRecords();
  resetForm();
});

// RESET FORM
function resetForm() {
  form.reset();

  document.getElementById("editId").value = "";

  const today = todayISO();

  document.getElementById("serviceDate").value = today;
  document.getElementById("warrantyStart").value = today;

  document.getElementById("submitBtn").textContent =
    "SIMPAN DATA PENGERJAAN";

  document.getElementById("cancelEdit").hidden = true;
}

function cancelEdit() {
  resetForm();
}

// EDIT DATA
function editRecord(id) {
  const record = records.find(item => item.id === id);

  if (!record) return;

  document.getElementById("editId").value = record.id;

  document.getElementById("customer").value =
    record.customer || "";

  document.getElementById("phone").value =
    record.phone || "";

  document.getElementById("serviceDate").value =
    record.serviceDate || todayISO();

  const motorOptions = [
    ...document.getElementById("motor").options
  ];

  const motorExists = motorOptions.some(
    option => option.value === record.motor
  );

  document.getElementById("motor").value =
    motorExists ? record.motor : "Lainnya";

  document.getElementById("otherMotor").value =
    motorExists ? "" : record.motor || "";

  document.getElementById("year").value =
    record.year || "";

  document.getElementById("cc").value =
    record.cc || "";

  document.getElementById("ecu").value =
    record.ecu || "";

  document.getElementById("engine").value =
    record.engine || "";

  document.getElementById("fuel").value =
    record.fuel || "";

  document.getElementById("specs").value =
    record.specs || "";

  document.getElementById("notes").value =
    record.notes || "";

  // CATATAN UNTUK OWNER
  document.getElementById("ownerNotes").value =
    record.ownerNotes || "";

  document.getElementById("warrantyStart").value =
    record.warrantyStart || todayISO();

  document.getElementById("warrantyEnd").value =
    record.warrantyEnd || "";

  document.getElementById("price").value =
    record.price || "";

  document.querySelectorAll(
    'input[name="optimized"]'
  ).forEach(input => {
    input.checked =
      (record.optimized || []).includes(input.value);
  });

  document.getElementById("submitBtn").textContent =
    "UPDATE DATA PENGERJAAN";

  document.getElementById("cancelEdit").hidden = false;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
}

// HAPUS DATA
function deleteRecord(id) {
  const record = records.find(item => item.id === id);

  if (!record) return;

  if (!confirm(
    "Hapus data pengerjaan " + record.customer + "?"
  )) return;

  records = records.filter(item => item.id !== id);

  saveRecords();

  alert("Data berhasil dihapus!");

  if (document.getElementById("editId").value === id) {
    resetForm();
  }
}

// FILTER
function setFilter(filter, button) {
  currentFilter = filter;

  document.querySelectorAll(".filter").forEach(item => {
    item.classList.remove("active");
  });

  button.classList.add("active");

  renderHistory();
}

// PENCARIAN
searchInput.addEventListener("input", renderHistory);

// TAMPILKAN RIWAYAT
function renderHistory() {
  historyList.innerHTML = "";

  const keyword = searchInput.value.toLowerCase();

  const filtered = records.filter(record => {
    const matchesSearch = [
      record.customer,
      record.motor,
      record.phone,
      record.ecu,
      record.ownerNotes
    ].join(" ").toLowerCase().includes(keyword);

    const active = isWarrantyActive(record);

    let matchesFilter = true;

    if (currentFilter === "active") {
      matchesFilter = active;
    }

    if (currentFilter === "expired") {
      matchesFilter = !active;
    }

    return matchesSearch && matchesFilter;
  });

  document.getElementById("emptyState").style.display =
    filtered.length === 0 ? "block" : "none";

  filtered.sort((a, b) =>
    (b.serviceDate || "").localeCompare(a.serviceDate || "")
  );

  filtered.forEach(record => {
    const active = isWarrantyActive(record);

    const card = document.createElement("div");
    card.className = "record";

    card.innerHTML = `
      <div class="record-top">
        <div>
          <h3>${escapeHTML(record.customer)}</h3>
          <small>
            ${escapeHTML(record.motor)} •
            ${escapeHTML(record.year || "-")}
          </small>
        </div>

        <span class="badge ${active ? "active" : "expired"}">
          ${active ? "GARANSI AKTIF" : "GARANSI HABIS"}
        </span>
      </div>

      <div class="record-data">

        <div>
          <span>TANGGAL PENGERJAAN</span>
          <strong>${formatDate(record.serviceDate)}</strong>
        </div>

        <div>
          <span>JENIS ECU</span>
          <strong>${escapeHTML(record.ecu)}</strong>
        </div>

        <div>
          <span>SPESIFIKASI MESIN</span>
          <strong>
            ${escapeHTML(record.cc || "-")} CC •
            ${escapeHTML(record.engine || "-")}
          </strong>
        </div>

        <div>
          <span>BAHAN BAKAR</span>
          <strong>${escapeHTML(record.fuel || "-")}</strong>
        </div>

        <div>
          <span>MULAI GARANSI</span>
          <strong>${formatDate(record.warrantyStart)}</strong>
        </div>

        <div>
          <span>GARANSI BERAKHIR</span>
          <strong>${formatDate(record.warrantyEnd)}</strong>
        </div>

        <div>
          <span>BIAYA SERVIS</span>
          <strong>${rupiah(record.price)}</strong>
        </div>

        <div>
          <span>WHATSAPP</span>
          <strong>${escapeHTML(record.phone || "-")}</strong>
        </div>

      </div>

      <div class="record-notes">
        <b>Spesifikasi:</b>
        ${escapeHTML(record.specs || "-")}

        <br><br>

        <b>Bagian Dimaksimalkan:</b>
        ${escapeHTML((record.optimized || []).join(", ") || "-")}

        <br><br>

        <b>Catatan:</b>
        ${escapeHTML(record.notes || "-")}
      </div>

      <div class="record-owner-notes">
        <strong>CATATAN UNTUK PEMILIK MOTOR</strong>
        ${escapeHTML(record.ownerNotes || "Tidak ada catatan.")}
      </div>

      <div class="record-actions">
        <button data-action="edit">EDIT DATA</button>
        <button class="delete" data-action="delete">HAPUS</button>
      </div>
    `;

    card.querySelector('[data-action="edit"]')
      .addEventListener("click", () => editRecord(record.id));

    card.querySelector('[data-action="delete"]')
      .addEventListener("click", () => deleteRecord(record.id));

    historyList.appendChild(card);
  });
}

// JALANKAN APLIKASI
initializeDates();
loadRecords();
