const API = {
  animals: "/api/governo/animais/",
  vaccines: "/api/governo/vacinacoes-antirrabicas/",
};

const state = { animals: [], vaccines: [], errors: { animals: null, vaccines: null }, view: "animals" };
const elements = {
  title: document.querySelector("#page-title"),
  description: document.querySelector("#page-description"),
  breadcrumb: document.querySelector("#breadcrumb-current"),
  tableTitle: document.querySelector("#table-title"),
  tableDescription: document.querySelector("#table-description"),
  tableHead: document.querySelector("#table-head"),
  tableBody: document.querySelector("#table-body"),
  filterRow: document.querySelector("#filter-row"),
  search: document.querySelector("#search-input"),
  status: document.querySelector("#status-filter"),
  results: document.querySelector("#results-label"),
  error: document.querySelector("#error-banner"),
  updated: document.querySelector("#updated-label"),
  dialog: document.querySelector("#animal-dialog"),
  form: document.querySelector("#animal-form"),
  formError: document.querySelector("#animal-form-error"),
  dialogTitle: document.querySelector("#animal-dialog-title"),
  saveButton: document.querySelector("#save-animal-button"),
  rfid: document.querySelector('[name="id_rfid"]'),
  rfidDate: document.querySelector('[name="data_rfid_vinculo"]'),
  rfidDateRequired: document.querySelector("#rfid-date-required"),
  rfidVetRequired: document.querySelector("#rfid-vet-required"),
  animalStatus: document.querySelector('[name="situacao"]'),
  statusSuggestions: document.querySelector("#animal-status-options"),
  veterinarianId: document.querySelector('[name="vet_rfid_vinculo"]'),
  veterinarianName: document.querySelector('[name="nome_vet_rfid"]'),
  veterinarianSuggestions: document.querySelector("#rfid-vet-options"),
  tutorId: document.querySelector('[name="tutor_id"]'),
  tutorName: document.querySelector('[name="nome_tutor"]'),
  tutorSuggestions: document.querySelector("#tutor-options"),
  species: document.querySelector('[name="especie"]'),
  speciesSuggestions: document.querySelector("#species-options"),
  breed: document.querySelector('[name="raca"]'),
};

const animalColumns = [
  { label: "ANIMAL", render: (animal) => `<span class="record-name">${escapeHtml(animal.nome || "Sem nome")}</span><span class="sub-text">${escapeHtml(animal.especie || "Espécie não informada")} · ${escapeHtml(animal.raca || "Raça não informada")}</span>` },
  { label: "TUTOR", render: (animal) => escapeHtml(animal.nome_tutor || `Tutor #${animal.tutor_id}`) },
  { label: "IDADE / SEXO", render: (animal) => `${formatAge(animal.idade_estimada)} · ${escapeHtml(animal.sexo || "—")}` },
  { label: "PESO", render: (animal) => `${escapeHtml(animal.peso_atual_kg || "—")} kg` },
  { label: "IDENTIFICAÇÃO RFID", render: (animal) => `<span class="id-cell">${animal.id_rfid ? `#${escapeHtml(animal.id_rfid)}` : "Não vinculado"}</span>` },
  { label: "SITUAÇÃO", render: (animal) => statusBadge(animal.situacao) },
  { label: "AÇÕES", render: (animal) => `<button class="edit-animal-button" type="button" data-animal-id="${escapeHtml(animal.id_animais)}">Editar</button>` },
];

const vaccineColumns = [
  { label: "VACINA", render: (vaccine) => `<span class="record-name">${escapeHtml(vaccine.nome || "Vacina")}</span><span class="sub-text">${escapeHtml(vaccine.tipo || "Antirrábica")} · ${escapeHtml(vaccine.fabricante || "Fabricante não informado")}</span>` },
  { label: "ANIMAL", render: (vaccine) => `Animal #${escapeHtml(vaccine.animal_atendido)}` },
  { label: "DATA DA DOSE", render: (vaccine) => formatDate(vaccine.data_vacina) },
  { label: "PRÓXIMA DOSE", render: (vaccine) => formatDate(vaccine.data_prox_dose) },
  { label: "VETERINÁRIO", render: (vaccine) => `Vet. #${escapeHtml(vaccine.vet_responsavel)}` },
  { label: "SITUAÇÃO", render: (vaccine) => statusBadge(vaccine.situacoo) },
];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}

function formatAge(age) {
  if (age === null || age === undefined || age === "") return "—";
  return `${age} ${Number(age) === 1 ? "ano" : "anos"}`;
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? escapeHtml(value) : new Intl.DateTimeFormat("pt-BR").format(date);
}

function normalizeStatus(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function statusBadge(value) {
  const label = value ? String(value) : "Não informado";
  const normalized = normalizeStatus(label).replace(/[^a-z0-9-]/g, "-");
  return `<span class="status-badge status-${escapeHtml(normalized)}">${escapeHtml(label)}</span>`;
}

async function fetchRecords(url) {
  const response = await fetch(url, { headers: { Accept: "application/json" } });
  if (!response.ok) {
    let detail = `A API respondeu com o status ${response.status}.`;
    try {
      const body = await response.json();
      if (body.detail) detail = typeof body.detail === "string" ? body.detail : JSON.stringify(body.detail);
    } catch {
      // Mantém a mensagem HTTP quando a resposta não contém JSON.
    }
    throw new Error(detail);
  }
  const records = await response.json();
  if (!Array.isArray(records)) throw new Error("A API retornou um formato de lista inválido.");
  return records;
}

async function loadData() {
  const refresh = document.querySelector("#refresh-button");
  refresh.disabled = true;
  refresh.innerHTML = '<span aria-hidden="true">↻</span> Carregando...';
  elements.error.hidden = true;
  document.querySelector("#connection-label").textContent = "Verificando conexão...";
  try {
    const results = await Promise.allSettled([
      fetchRecords(API.animals),
      fetchRecords(API.vaccines),
    ]);
    state.animals = results[0].status === "fulfilled" ? results[0].value : [];
    state.vaccines = results[1].status === "fulfilled" ? results[1].value : [];
    state.errors.animals = results[0].status === "rejected" ? results[0].reason.message : null;
    state.errors.vaccines = results[1].status === "rejected" ? results[1].reason.message : null;
    updateAnimalSuggestions();
    updateNavCounts();
    renderTable();
    const errors = Object.entries(state.errors).filter(([, error]) => error);
    const hasErrors = errors.length > 0;
    if (hasErrors) {
      elements.error.textContent = `Não foi possível carregar ${errors.map(([resource]) => resource === "animals" ? "animais" : "vacinações").join(" e ")}. ${errors.map(([, error]) => error).join(" ")}`;
      elements.error.hidden = false;
    }
    setConnectionStatus(!hasErrors);
    elements.updated.textContent = hasErrors
      ? "Falha ao atualizar"
      : `Atualizado às ${new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date())}`;
  } catch (error) {
    elements.error.textContent = `Não foi possível carregar os registros. ${error.message}`;
    elements.error.hidden = false;
    setConnectionStatus(false);
    elements.updated.textContent = "Falha ao atualizar";
  } finally {
    refresh.disabled = false;
    refresh.innerHTML = '<span aria-hidden="true">↻</span> Atualizar dados';
  }
}

function updateNavCounts() {
  document.querySelector("#animal-nav-count").textContent = state.errors.animals ? "—" : state.animals.length;
  document.querySelector("#vaccine-nav-count").textContent = state.errors.vaccines ? "—" : state.vaccines.length;
}

function updateDatalist(id, values) {
  const list = document.querySelector(id);
  list.replaceChildren(...values.map(({ value, label }) => {
    const option = document.createElement("option");
    option.value = value;
    if (label) option.label = label;
    return option;
  }));
}

function updateAnimalSuggestions() {
  const distinct = (values) => [...new Set(values.filter(Boolean).map(String))].sort((a, b) => a.localeCompare(b, "pt-BR"));
  renderSpeciesSuggestions(distinct(state.animals.map((animal) => animal.especie)));
  renderVeterinarianSuggestions();
  const species = normalizeStatus(elements.species.value);
  const breeds = state.animals
    .filter((animal) => !species || normalizeStatus(animal.especie) === species)
    .map((animal) => animal.raca);
  updateDatalist("#breed-options", distinct(breeds).map((value) => ({ value })));
  renderTutorSuggestions();
}

function renderSpeciesSuggestions(knownSpecies = [...new Set(state.animals.map((animal) => animal.especie).filter(Boolean).map(String))]) {
  renderSuggestionList(
    elements.species,
    elements.speciesSuggestions,
    knownSpecies.sort((a, b) => a.localeCompare(b, "pt-BR")).map((species) => ({
      value: species,
      label: species,
      searchText: species,
    })),
    "species-option",
  );
}

function selectSpecies(species) {
  elements.species.value = species;
  updateAnimalSuggestions();
  elements.species.focus();
  closeSuggestionList(elements.species, elements.speciesSuggestions);
}

function getKnownVeterinarians() {
  const veterinariansById = new Map();
  for (const animal of state.animals) {
    const id = normalizeVeterinarianId(animal.vet_rfid_vinculo);
    if (!id) continue;
    if (!veterinariansById.has(id)) veterinariansById.set(id, new Map());
    const name = String(animal.nome_vet_rfid || "").trim();
    const normalizedName = normalizeStatus(name).replace(/\s+/g, " ");
    if (normalizedName) veterinariansById.get(id).set(normalizedName, name);
  }
  return [...veterinariansById].map(([id, names]) => ({
    id,
    name: names.size === 1 ? [...names.values()][0] : "",
  }));
}

function normalizeVeterinarianId(value) {
  const id = String(value ?? "").trim();
  if (!id) return "";
  const numericId = Number(id);
  return Number.isInteger(numericId) ? String(numericId) : id;
}

function renderVeterinarianSuggestions() {
  const veterinarians = getKnownVeterinarians();
  renderSuggestionList(
    elements.veterinarianId,
    elements.veterinarianSuggestions,
    veterinarians.map((veterinarian) => ({
      value: veterinarian.id,
      label: `${veterinarian.id} · ${veterinarian.name || `Veterinário #${veterinarian.id}`}`,
      searchText: veterinarian.id,
    })),
    "veterinarian-option",
  );
}

function syncVeterinarianNameFromId() {
  const id = normalizeVeterinarianId(elements.veterinarianId.value);
  const veterinarian = getKnownVeterinarians().find((item) => item.id === id);
  const previousAutoName = elements.form.dataset.autoVeterinarianName;
  const currentName = elements.veterinarianName.value.trim();

  if (veterinarian && veterinarian.name) {
    elements.veterinarianName.value = veterinarian.name;
    elements.form.dataset.autoVeterinarianName = veterinarian.name;
    elements.form.dataset.autoVeterinarianId = veterinarian.id;
  } else {
    if (previousAutoName && currentName === previousAutoName) elements.veterinarianName.value = "";
    delete elements.form.dataset.autoVeterinarianName;
    delete elements.form.dataset.autoVeterinarianId;
  }
}

function selectVeterinarian(id) {
  const veterinarian = getKnownVeterinarians().find((item) => item.id === id);
  if (!veterinarian) return;
  elements.veterinarianId.value = veterinarian.id;
  syncVeterinarianNameFromId();
  elements.veterinarianId.focus();
  closeSuggestionList(elements.veterinarianId, elements.veterinarianSuggestions);
}

function renderStatusSuggestions() {
  const statuses = ["Ativo", "Inativo"].map((status) => ({
    value: status,
    label: status,
    searchText: status,
  }));
  renderSuggestionList(elements.animalStatus, elements.statusSuggestions, statuses, "status-option");
}

function selectStatus(status) {
  elements.animalStatus.value = status;
  elements.animalStatus.focus();
  closeSuggestionList(elements.animalStatus, elements.statusSuggestions);
}

function renderSuggestionList(input, container, options, optionClass) {
  const query = normalizeStatus(input.value.trim());
  const matchingOptions = options.filter(({ searchText }) =>
    !query || normalizeStatus(searchText).startsWith(query)
  );
  container.replaceChildren(...matchingOptions.map(({ value, label }) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = optionClass;
    option.setAttribute("role", "option");
    option.dataset.value = value;
    option.textContent = label;
    return option;
  }));
  const expanded = document.activeElement === input && matchingOptions.length > 0;
  container.hidden = !expanded;
  input.setAttribute("aria-expanded", String(expanded));
}

function closeSuggestionList(input, container) {
  container.hidden = true;
  input.setAttribute("aria-expanded", "false");
}

function bindSuggestionInteractions(input, container, optionClass, onSelect) {
  input.addEventListener("blur", () => {
    window.setTimeout(() => {
      if (!container.contains(document.activeElement)) closeSuggestionList(input, container);
    }, 0);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && !container.hidden) {
      event.preventDefault();
      container.querySelector(`.${optionClass}`)?.focus();
    } else if (event.key === "Escape") {
      closeSuggestionList(input, container);
    }
  });
  container.addEventListener("mousedown", (event) => {
    if (event.target.closest(`.${optionClass}`)) event.preventDefault();
  });
  container.addEventListener("click", (event) => {
    const option = event.target.closest(`.${optionClass}`);
    if (option) onSelect(option.dataset.value);
  });
}

function getKnownTutors() {
  const tutorsById = new Map();
  for (const animal of state.animals) {
    const id = animal.tutor_id === null || animal.tutor_id === undefined ? "" : String(animal.tutor_id);
    const name = String(animal.nome_tutor || "").trim();
    const normalizedName = normalizeStatus(name).replace(/\s+/g, " ");
    if (!id || !normalizedName) continue;

    if (!tutorsById.has(id)) tutorsById.set(id, new Map());
    tutorsById.get(id).set(normalizedName, name);
  }
  return [...tutorsById].flatMap(([id, names]) =>
    names.size === 1 ? [{ id, name: [...names.values()][0], normalizedName: [...names.keys()][0] }] : []
  );
}

function normalizeTutorId(value) {
  const id = String(value ?? "").trim();
  if (!id) return "";
  const numericId = Number(id);
  return Number.isInteger(numericId) ? String(numericId) : id;
}

function renderTutorSuggestions(query = elements.tutorId.value) {
  const normalizedQuery = normalizeTutorId(query);
  const tutors = getKnownTutors().filter((tutor) =>
    !normalizedQuery || tutor.id.startsWith(normalizedQuery)
  );
  elements.tutorSuggestions.replaceChildren(...tutors.map((tutor) => {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "tutor-option";
    option.setAttribute("role", "option");
    option.dataset.tutorId = tutor.id;
    option.textContent = `${tutor.id} · ${tutor.name}`;
    return option;
  }));
  const isFocused = document.activeElement === elements.tutorId;
  const expanded = isFocused && tutors.length > 0;
  elements.tutorSuggestions.hidden = !expanded;
  elements.tutorId.setAttribute("aria-expanded", String(expanded));
}

function selectTutor(id) {
  const tutor = getKnownTutors().find((item) => item.id === id);
  if (!tutor) return;
  elements.tutorId.value = tutor.id;
  elements.tutorName.value = tutor.name;
  elements.form.dataset.autoTutorName = tutor.name;
  elements.form.dataset.autoTutorId = tutor.id;
  elements.tutorId.focus();
  elements.tutorSuggestions.hidden = true;
  elements.tutorId.setAttribute("aria-expanded", "false");
}

function syncTutorNameFromId() {
  const id = normalizeTutorId(elements.tutorId.value);
  const tutor = getKnownTutors().find((item) => item.id === id);
  const previousAutoName = elements.form.dataset.autoTutorName;
  const currentName = elements.tutorName.value.trim();

  if (tutor) {
    elements.tutorName.value = tutor.name;
    elements.form.dataset.autoTutorName = tutor.name;
    elements.form.dataset.autoTutorId = tutor.id;
  } else {
    if (previousAutoName && currentName === previousAutoName) elements.tutorName.value = "";
    delete elements.form.dataset.autoTutorName;
    delete elements.form.dataset.autoTutorId;
  }
}

function syncTutorIdFromName() {
  const name = normalizeStatus(elements.tutorName.value.trim()).replace(/\s+/g, " ");
  const matches = getKnownTutors().filter((tutor) => tutor.normalizedName === name);
  const previousAutoId = elements.form.dataset.autoTutorId;
  const currentId = normalizeTutorId(elements.tutorId.value);

  if (name && matches.length === 1) {
    elements.tutorId.value = matches[0].id;
    elements.form.dataset.autoTutorId = matches[0].id;
  } else {
    if (previousAutoId && currentId === previousAutoId) elements.tutorId.value = "";
    delete elements.form.dataset.autoTutorId;
  }
  delete elements.form.dataset.autoTutorName;
}

function updateRfidRequirements() {
  const hasRfid = elements.rfid.value.trim() !== "";
  elements.rfidDate.required = hasRfid;
  elements.veterinarianId.required = hasRfid;
  elements.rfidDateRequired.hidden = !hasRfid;
  elements.rfidVetRequired.hidden = !hasRfid;
  elements.rfidDate.setAttribute("aria-required", String(hasRfid));
  elements.veterinarianId.setAttribute("aria-required", String(hasRfid));
  if (!hasRfid) {
    elements.rfidDate.value = "";
    elements.veterinarianId.value = "";
  }
}

function setConnectionStatus(connected) {
  document.querySelector("#connection-label").textContent = connected ? "Sistema conectado à API" : "Falha na conexão com a API";
  document.querySelector("#data-source-label").textContent = connected ? "Dados atualizados da API" : "Dados indisponíveis";
  document.querySelector("#connection-dot").classList.toggle("error", !connected);
  document.querySelector("#data-dot").classList.toggle("error", !connected);
}

function setView(view) {
  state.view = view;
  const isAnimals = view === "animals";
  const title = isAnimals ? "Animais" : "Vacinações";
  elements.title.textContent = isAnimals ? "Registros de animais" : "Registros de vacinação";
  elements.description.textContent = isAnimals
    ? "Consulte os dados de identificação, tutores e situação dos animais."
    : "Acompanhe as doses antirrábicas aplicadas e agendadas.";
  elements.breadcrumb.textContent = title;
  elements.tableTitle.textContent = isAnimals ? "Registros de animais" : "Registros de vacinação";
  elements.tableDescription.textContent = isAnimals
    ? "Consulte os animais cadastrados no sistema."
    : "Consulte os registros de vacinação antirrábica.";
  elements.filterRow.hidden = isAnimals;
  document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === view);
  });
  elements.search.value = "";
  elements.status.value = "";
  renderTable();
}

function renderTable() {
  const isAnimals = state.view === "animals";
  const records = isAnimals ? state.animals : state.vaccines;
  const loadError = state.errors[isAnimals ? "animals" : "vaccines"];
  const columns = isAnimals ? animalColumns : vaccineColumns;
  const statusField = isAnimals ? "situacao" : "situacoo";
  const search = elements.search.value.trim().toLocaleLowerCase("pt-BR");
  const status = elements.status.value;
  const filtered = records.filter((record) => {
    const matchesStatus = !status || record[statusField] === status;
    const matchesSearch = !search || Object.values(record).some((value) =>
      String(value ?? "").toLocaleLowerCase("pt-BR").includes(search));
    return matchesStatus && matchesSearch;
  });

  elements.tableHead.innerHTML = `<tr>${columns.map((column) => `<th scope="col">${column.label}</th>`).join("")}</tr>`;
  if (filtered.length === 0) {
    const message = loadError
      ? "Não foi possível carregar os registros. Verifique a conexão com a API."
      : records.length === 0 ? "Nenhum registro encontrado." : "Nenhum resultado corresponde à sua busca.";
    elements.tableBody.innerHTML = `<tr><td class="empty-state" colspan="${columns.length}">${message}</td></tr>`;
  } else {
    elements.tableBody.innerHTML = filtered.map((record) =>
        `<tr>${columns.map((column) => `<td>${column.render(record)}</td>`).join("")}</tr>`
    ).join("");
  }
  elements.results.textContent = loadError
    ? "Não foi possível carregar os dados."
    : `Exibindo ${filtered.length} de ${records.length} ${isAnimals ? "animais" : "vacinações"}`;
  updateStatusOptions(records, statusField);
}

function openAnimalDialog(animal = null) {
  elements.form.reset();
  delete elements.form.dataset.autoTutorName;
  delete elements.form.dataset.autoTutorId;
  delete elements.form.dataset.autoVeterinarianName;
  delete elements.form.dataset.autoVeterinarianId;
  elements.formError.hidden = true;
  elements.formError.textContent = "";
  elements.form.dataset.originalId = animal ? String(animal.id_animais) : "";
  elements.dialogTitle.textContent = animal ? "Atualizar animal" : "Cadastrar animal";
  elements.saveButton.textContent = animal ? "Salvar alterações" : "Cadastrar animal";

  if (animal) {
    for (const [name, value] of Object.entries(animal)) {
      const input = elements.form.elements.namedItem(name);
      if (input && value !== null && value !== undefined) input.value = value;
    }
  }
  updateRfidRequirements();
  updateAnimalSuggestions();
  syncVeterinarianNameFromId();
  renderStatusSuggestions();
  elements.dialog.showModal();
  elements.form.elements.namedItem("tutor_id").focus();
}

function getApiError(body, status) {
  if (body && body.detail) {
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail)) return body.detail.map((item) => item.msg || JSON.stringify(item)).join(" ");
    return JSON.stringify(body.detail);
  }
  return `A API respondeu com o status ${status}.`;
}

async function saveAnimal(event) {
  event.preventDefault();
  if (!elements.form.reportValidity()) return;

  const formData = new FormData(elements.form);
  const payload = Object.fromEntries(formData.entries());
  for (const field of ["tutor_id", "idade_estimada"]) {
    payload[field] = Number(payload[field]);
  }
  for (const field of ["id_rfid", "vet_rfid_vinculo"]) {
    payload[field] = payload[field] === "" ? null : Number(payload[field]);
  }
  if (!payload.data_rfid_vinculo) {
    payload.data_rfid_vinculo = null;
  }
  for (const field of ["nome_tutor", "nome_vet_rfid"]) {
    if (!payload[field]) payload[field] = null;
  }

  const originalId = elements.form.dataset.originalId;
  const isEditing = Boolean(originalId);
  const url = isEditing ? `${API.animals}registro/${encodeURIComponent(originalId)}` : API.animals;
  elements.saveButton.disabled = true;
  elements.saveButton.textContent = isEditing ? "Salvando..." : "Cadastrando...";
  elements.formError.hidden = true;

  try {
    const response = await fetch(url, {
      method: isEditing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(getApiError(body, response.status));
    if (!body || body.id_animais === undefined) {
      throw new Error("A API não retornou os dados do animal salvo.");
    }

    if (isEditing) {
      const index = state.animals.findIndex((animal) => String(animal.id_animais) === originalId);
      if (index !== -1) state.animals[index] = body;
    } else {
      state.animals.push(body);
    }
    updateAnimalSuggestions();
    state.errors.animals = null;
    updateNavCounts();
    renderTable();
    elements.dialog.close();
    setConnectionStatus(!state.errors.vaccines);
    elements.updated.textContent = `Atualizado às ${new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }).format(new Date())}`;
    elements.error.hidden = !state.errors.vaccines;
    if (state.errors.vaccines) {
      elements.error.textContent = `Animal salvo. Não foi possível carregar vacinações. ${state.errors.vaccines}`;
    }
  } catch (error) {
    elements.formError.textContent = `Não foi possível ${isEditing ? "atualizar" : "cadastrar"} o animal. ${error.message}`;
    elements.formError.hidden = false;
  } finally {
    elements.saveButton.disabled = false;
    elements.saveButton.textContent = isEditing ? "Salvar alterações" : "Cadastrar animal";
  }
}

function updateStatusOptions(records, statusField) {
  const currentValue = elements.status.value;
  const statuses = [...new Set(records.map((record) => record[statusField]).filter(Boolean))].sort();
  elements.status.innerHTML = '<option value="">Todas as situações</option>' +
    statuses.map((status) => `<option value="${escapeHtml(status)}">${escapeHtml(status)}</option>`).join("");
  if (statuses.includes(currentValue)) elements.status.value = currentValue;
}

document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.view));
});
elements.search.addEventListener("input", renderTable);
elements.status.addEventListener("change", renderTable);
document.querySelector("#refresh-button").addEventListener("click", loadData);
document.querySelector("#add-animal-button").addEventListener("click", () => openAnimalDialog());
document.querySelector("#close-animal-dialog").addEventListener("click", () => elements.dialog.close());
document.querySelector("#cancel-animal-dialog").addEventListener("click", () => elements.dialog.close());
elements.form.addEventListener("submit", saveAnimal);
elements.rfid.addEventListener("input", updateRfidRequirements);
elements.tutorId.addEventListener("input", () => {
  syncTutorNameFromId();
  renderTutorSuggestions();
});
elements.tutorId.addEventListener("focus", () => renderTutorSuggestions());
elements.tutorId.addEventListener("blur", () => {
  window.setTimeout(() => {
    if (!elements.tutorSuggestions.contains(document.activeElement)) {
      elements.tutorSuggestions.hidden = true;
      elements.tutorId.setAttribute("aria-expanded", "false");
    }
  }, 0);
});
elements.tutorId.addEventListener("keydown", (event) => {
  if (event.key === "ArrowDown" && !elements.tutorSuggestions.hidden) {
    event.preventDefault();
    elements.tutorSuggestions.querySelector(".tutor-option")?.focus();
  } else if (event.key === "Escape") {
    elements.tutorSuggestions.hidden = true;
    elements.tutorId.setAttribute("aria-expanded", "false");
  }
});
elements.tutorSuggestions.addEventListener("mousedown", (event) => {
  if (event.target.closest(".tutor-option")) event.preventDefault();
});
elements.tutorSuggestions.addEventListener("click", (event) => {
  const option = event.target.closest(".tutor-option");
  if (option) selectTutor(option.dataset.tutorId);
});
elements.tutorName.addEventListener("input", syncTutorIdFromName);
elements.species.addEventListener("input", updateAnimalSuggestions);
elements.species.addEventListener("focus", () => renderSpeciesSuggestions());
bindSuggestionInteractions(elements.species, elements.speciesSuggestions, "species-option", selectSpecies);
elements.animalStatus.addEventListener("input", renderStatusSuggestions);
elements.animalStatus.addEventListener("focus", renderStatusSuggestions);
bindSuggestionInteractions(elements.animalStatus, elements.statusSuggestions, "status-option", selectStatus);
elements.veterinarianId.addEventListener("input", () => {
  syncVeterinarianNameFromId();
  renderVeterinarianSuggestions();
});
elements.veterinarianId.addEventListener("focus", renderVeterinarianSuggestions);
bindSuggestionInteractions(
  elements.veterinarianId,
  elements.veterinarianSuggestions,
  "veterinarian-option",
  selectVeterinarian,
);
elements.tableBody.addEventListener("click", (event) => {
  const button = event.target.closest(".edit-animal-button");
  if (!button) return;
  const animal = state.animals.find((record) => String(record.id_animais) === button.dataset.animalId);
  if (animal) openAnimalDialog(animal);
});
document.querySelectorAll(".nav-item[data-view]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelector("#add-animal-button").hidden = button.dataset.view === "vaccines";
  });
});
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("pt-BR", {
  weekday: "short", day: "numeric", month: "short", year: "numeric",
}).format(new Date());

loadData();
