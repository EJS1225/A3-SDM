const data = {
  tutores: [],
  animais: [],
  consultas: [],
  vacinas: [],
  racas: [],
  especies: [],
  veterinarios: [],
};

const resources = {
  tutores: {
    title: "Tutores",
    description: "Cadastre e mantenha atualizados os dados dos tutores.",
    endpoint: "/api/tutores/",
    id: "id_tutores",
    columns: [
      ["id_tutores", "ID"],
      ["nome", "Nome"],
      ["email", "E-mail"],
      ["telefone", "Telefone"],
      ["datacadastro", "Data de cadastro"],
      ["datanascimento", "Nascimento"],
      ["cadastroconfirmado", "Cadastro Confirmado"],
      ["cpf_tutor", "CPF"],
      ["cep", "CEP"],
      ["endereco.logradouro", "Logradouro"],
      ["endereco.bairro", "Bairro"],
      ["endereco.cidade", "Cidade"],
      ["endereco.uf", "UF"],
      ["endereco.codibge", "Código IBGE"],
    ],
    fields: [
      { name: "nome", label: "Nome completo", type: "text" },
      { name: "telefone", label: "Telefone", type: "tel", inputmode: "numeric" },
      { name: "email", label: "E-mail", type: "email" },
      { name: "cpf_tutor", label: "CPF", type: "text", inputmode: "numeric" },
      { name: "datanascimento", label: "Data de nascimento", type: "date" },
      { name: "datacadastro", label: "Data de cadastro", type: "date" },
      {
        name: "cadastroconfirmado",
        label: "Cadastro confirmado",
        type: "select",
        options: [["true", "Sim"], ["false", "Não"]],
      },
      {
        name: "cep",
        label: "CEP",
        type: "text",
        optional: true,
        inputmode: "numeric",
        placeholder: "00000-000",
        maxlength: "9",
      },
      {
        name: "logradouro",
        label: "Logradouro",
        type: "text",
        optional: true,
        wide: true,
        help: "Para buscar o CEP automaticamente, informe logradouro, cidade e UF.",
      },
      { name: "bairro", label: "Bairro", type: "text", optional: true },
      { name: "cidade", label: "Cidade", type: "text", optional: true },
      { name: "uf", label: "UF", type: "text", optional: true, maxlength: "2" },
      { name: "codibge", label: "Código IBGE", type: "text", optional: true },
    ],
  },
  animais: {
    title: "Animais",
    description: "Gerencie os animais vinculados aos tutores.",
    endpoint: "/api/animais/",
    id: "id_animais",
    columns: [
      ["id_animais", "ID"],
      ["nome", "Nome"],
      ["nome_tutor", "Tutor"],
      ["sexo", "Sexo"],
      ["idade_estimada", "Idade (anos)"],
      ["cor", "Cor"],
      ["especie", "Espécie"],
      ["raca", "Raça"],
      ["peso_atual_kg", "Peso (kg)"],
      ["id_rfid", "ID RFID"],
      ["data_rfid_vinculo", "Data da vinculação RFID"],
      ["nome_veterinario_vinculo", "Veterinário responsável"],
      ["situacao", "Situação"],
    ],
    fields: [
      { name: "tutor", label: "Tutor", type: "select", source: "tutores" },
      { name: "nome", label: "Nome do animal", type: "text" },
      { name: "idade_estimada", label: "Idade estimada (anos)", type: "number", min: "0" },
      { name: "sexo", label: "Sexo", type: "text" },
      { name: "cor", label: "Cor", type: "text" },
      { name: "peso_atual_kg", label: "Peso atual (kg)", type: "text" },
      {
        name: "especie",
        label: "Espécie",
        type: "text",
        source: "especies",
        help: "Se necessário, a espécie será adicionada ao catálogo.",
      },
      {
        name: "raca",
        label: "Raça",
        type: "text",
        source: "racas",
        help: "Se necessário, a raça será adicionada ao catálogo.",
      },
      { name: "situacao", label: "Situação", type: "text" },
      { name: "id_rfid", label: "Código RFID", type: "number", min: "1", optional: true },
      {
        name: "data_rfid_vinculo",
        label: "Data do vínculo RFID",
        type: "date",
        optional: true,
        wide: true,
        help: "Obrigatória para sincronizar um animal que possui RFID.",
      },
      {
        name: "vet_rfid_vinculo",
        label: "Veterinário responsável pelo RFID",
        type: "select",
        source: "veterinarios",
        optional: true,
        wide: true,
      },
    ],
  },
  consultas: {
    title: "Registro de consultas",
    description: "Consulte e mantenha o histórico de atendimentos.",
    endpoint: "/api/consultas/",
    id: "id_consulta",
    columns: [
      ["id_consulta", "ID"],
      ["animal_atendido", "Animal", "animal"],
      ["vet_responsavel", "Veterinário responsável", "veterinario"],
      ["datahora_atendimento", "Data e hora"],
      ["motivo", "Motivo"],
      ["peso_kg", "Peso (kg)"],
      ["temperatura", "Temperatura"],
      ["diagnostico", "Diagnóstico"],
      ["tratamento", "Tratamento"],
      ["prescr_medicam", "Medicamentos prescritos"],
      ["situacao_atual", "Situação"],
    ],
    fields: [
      { name: "animal_atendido", label: "Animal", type: "select", source: "animais", wide: true },
      { name: "vet_responsavel", label: "Veterinário responsável", type: "select", source: "veterinarios", wide: true },
      { name: "datahora_atendimento", label: "Data e hora", type: "datetime-local", wide: true },
      { name: "motivo", label: "Motivo", type: "text", optional: true },
      { name: "peso_kg", label: "Peso (kg)", type: "text" },
      {
        name: "situacao_atual",
        label: "Situação",
        type: "select",
        options: [
          ["agendada", "Agendada"],
          ["realizada", "Realizada"],
          ["cancelada", "Cancelada"],
          ["nao compareceu", "Não compareceu"],
        ],
      },
      { name: "temperatura", label: "Temperatura", type: "text", optional: true },
      { name: "anamnese", label: "Anamnese", type: "textarea", optional: true, wide: true },
      { name: "sintomas", label: "Sintomas", type: "textarea", optional: true, wide: true },
      { name: "diagnostico", label: "Diagnóstico", type: "textarea", optional: true, wide: true },
      { name: "tratamento", label: "Tratamento", type: "textarea", optional: true, wide: true },
      { name: "prescr_medicam", label: "Medicamentos prescritos", type: "textarea", optional: true, wide: true },
      { name: "obser", label: "Observações", type: "textarea", optional: true, wide: true },
    ],
  },
  vacinas: {
    title: "Registro de vacinas",
    description: "Acompanhe aplicações, lotes e próximas doses.",
    endpoint: "/api/vacinas/",
    id: "id_vacina",
    columns: [
      ["id_vacina", "ID"],
      ["animal_atendido", "Animal", "animal"],
      ["vet_responsavel", "Veterinário responsável", "veterinario"],
      ["nome_vacina", "Vacina"],
      ["tipo", "Tipo"],
      ["fabricante", "Fabricante"],
      ["lote", "Lote"],
      ["dose_vacina", "Dose"],
      ["via_aplicacao", "Via de aplicação"],
      ["validade_lote", "Validade do lote"],
      ["data_vacina", "Data de aplicação"],
      ["data_prox_dose", "Próxima dose"],
      ["situacao", "Situação"],
    ],
    fields: [
      { name: "animal_atendido", label: "Animal", type: "select", source: "animais", wide: true },
      { name: "vet_responsavel", label: "Veterinário responsável", type: "select", source: "veterinarios", wide: true },
      { name: "nome_vacina", label: "Nome da vacina", type: "text" },
      {
        name: "tipo",
        label: "Tipo",
        type: "select",
        options: [
          ["Única", "Única"],
          ["Multipla", "Múltipla"],
          ["Reforço", "Reforço"],
          ["Anual", "Anual"],
          ["Antirrabica", "Antirrábica"],
        ],
      },
      { name: "fabricante", label: "Fabricante", type: "text" },
      { name: "lote", label: "Lote", type: "text", optional: true },
      { name: "data_vacina", label: "Data de aplicação", type: "date", optional: true },
      { name: "dose_vacina", label: "Dose", type: "text", optional: true },
      { name: "via_aplicacao", label: "Via de aplicação", type: "text", optional: true },
      { name: "data_prox_dose", label: "Data da próxima dose", type: "date", optional: true },
      { name: "validade_lote", label: "Validade do lote", type: "date", optional: true },
      {
        name: "situacao",
        label: "Situação",
        type: "select",
        options: [["Agendada", "Agendada"], ["Aplicada", "Aplicada"], ["Cancelada", "Cancelada"]],
      },
      { name: "observ", label: "Observações", type: "textarea", optional: true, wide: true },
    ],
  },
  veterinarios: {
    title: "Veterinários",
    description: "Consulte os veterinários cadastrados.",
    endpoint: "/api/veterinarios/",
    id: "id_vets",
    readOnly: true,
    columns: [
      ["id_vets", "ID"],
      ["nome", "Nome"],
      ["email", "E-mail"],
      ["ativo", "Situação"],
    ],
  },
  especies: {
    title: "Espécies",
    description: "Consulte as espécies cadastradas.",
    endpoint: "/api/especies/",
    readOnly: true,
    columns: [
      ["nome", "Espécie"],
      ["situacao", "Situação"],
      ["descricao", "Descrição"],
    ],
  },
  racas: {
    title: "Raças",
    description: "Consulte as raças cadastradas e suas espécies.",
    endpoint: "/api/racas/",
    readOnly: true,
    columns: [
      ["especie_associada", "Espécie"],
      ["nome", "Raça"],
      ["situacao", "Situação"],
      ["descricao", "Descrição"],
    ],
  },
};

const singularLabels = {
  tutores: ["tutor", "tutor"],
  animais: ["animal", "animal"],
  consultas: ["consulta", "consulta"],
  vacinas: ["vacina", "vacina"],
};

let currentVet = null;
let currentResource = null;
let editingRecord = null;
let cepLookupTimer = null;
let addressLookupTimer = null;
let cepLookupSequence = 0;
let lastCepLookup = null;

const overviewView = document.querySelector("#overview-view");
const managementView = document.querySelector("#management-view");
const swaggerView = document.querySelector("#swagger-view");
const managementMessage = document.querySelector("#management-message");
const dialog = document.querySelector("#record-dialog");
const recordForm = document.querySelector("#record-form");
const dialogFields = document.querySelector("#dialog-fields");

async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      credentials: "same-origin",
      headers: options.body
        ? { "Content-Type": "application/json", ...options.headers }
        : options.headers,
    });
  } catch {
    throw new Error("Não foi possível conectar à API.");
  }

  if (response.status === 401 || response.status === 403) {
    window.location.replace("/");
    throw new Error("Sua sessão expirou. Entre novamente.");
  }
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("application/json")) {
    const body = await response.text();
    if (!response.ok) {
      throw new Error(`A API retornou erro ${response.status}${body ? `: ${body}` : ""}`);
    }
    throw new Error("A API retornou uma resposta inválida.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("A API retornou uma resposta inválida.");
  }
  if (!response.ok) {
    const detail = result.detail;
    const text = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(" ")
      : detail;
    throw new Error(text || "Não foi possível concluir a operação.");
  }
  return result;
}

function showMessage(element, text, isError = true) {
  element.textContent = text;
  element.classList.toggle("is-error", isError);
  element.hidden = false;
}

function clearMessage(element) {
  element.textContent = "";
  element.hidden = true;
  element.classList.remove("is-error");
}

async function loadCollection(endpoint) {
  const records = [];
  let skip = 0;
  let page;
  do {
    page = await api(`${endpoint}?skip=${skip}&limit=1000`);
    records.push(...page);
    skip += page.length;
  } while (page.length === 1000);
  return records;
}

async function loadData() {
  currentVet = await api("/api/auth/me");
  const firstName = currentVet.nome.trim().split(/\s+/)[0] || "veterinário";
  document.querySelector("#vet-name").textContent = currentVet.nome;
  document.querySelector("#vet-email").textContent = currentVet.email;
  document.querySelector("#profile-avatar").textContent = firstName[0].toUpperCase();
  document.querySelector("#welcome-name").textContent = firstName;

  const keys = Object.keys(resources).filter((key) => !resources[key].readOnly);
  const responses = await Promise.allSettled([
    ...keys.map((key) => loadCollection(resources[key].endpoint)),
    api("/api/especies/"),
    api("/api/veterinarios/"),
  ]);
  const errors = [];
  responses.forEach((result, index) => {
    if (index === keys.length) {
      if (result.status === "fulfilled") {
        data.especies = result.value;
      } else {
        data.especies = [];
        errors.push(`Espécies: ${result.reason.message}`);
      }
      return;
    }
    if (index === keys.length + 1) {
      if (result.status === "fulfilled") {
        data.veterinarios = result.value;
      } else {
        data.veterinarios = [];
        errors.push(`Veterinários: ${result.reason.message}`);
      }
      return;
    }
    const key = keys[index];
    if (result.status === "fulfilled") {
      data[key] = result.value;
    } else {
      data[key] = [];
      errors.push(`${resources[key].title}: ${result.reason.message}`);
    }
    const count = document.querySelector(`#count-${key}`);
    if (count) {
      count.textContent = result.status === "fulfilled" ? String(result.value.length) : "—";
    }
  });
  const raceResponses = await Promise.allSettled(
    data.especies.map((especie) =>
      api(`/api/racas/?especie=${encodeURIComponent(especie.nome)}`),
    ),
  );
  data.racas = [];
  raceResponses.forEach((result, index) => {
    if (result.status === "fulfilled") {
      data.racas.push(
        ...result.value.map((raca) => ({
          ...raca,
          especie_associada: data.especies[index].nome,
        })),
      );
    } else {
      errors.push(`Raças de ${data.especies[index].nome}: ${result.reason.message}`);
    }
  });
  if (errors.length) {
    showMessage(document.querySelector("#dashboard-message"), `Alguns dados não puderam ser carregados. ${errors.join(" | ")}`);
  } else {
    clearMessage(document.querySelector("#dashboard-message"));
  }
  if (currentResource) {
    renderRecords();
  }
}

function displayValue(record, column) {
  let value = column[0].startsWith("endereco.")
    ? record.endereco?.[column[0].slice("endereco.".length)]
    : record[column[0]];
  if (column[2] === "animal") {
    value = data.animais.find((animal) => animal.id_animais === value)?.nome
      || (value ? `Animal #${value}` : "");
  }
  if (column[2] === "veterinario") {
    value = data.veterinarios.find((veterinario) => veterinario.id_vets === value)?.nome
      || record.nome_vet
      || (value ? `Veterinário #${value}` : "");
  }
  if (value === null || value === undefined || value === "") {
    return "—";
  }
  if (column[0] === "cadastroconfirmado") {
    return value ? "Sim" : "Não";
  }
  if (column[0] === "ativo") {
    return value ? "Ativo" : "Inativo";
  }
  if (column[0] === "data_rfid_vinculo") {
    const dateValue = String(value).slice(0, 10);
    const date = new Date(`${dateValue}T00:00:00`);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString("pt-BR");
  }
  if (["datacadastro", "datanascimento", "data_vacina", "data_prox_dose", "validade_lote"].includes(column[0])) {
    return new Date(`${value}T00:00:00`).toLocaleDateString("pt-BR");
  }
  if (column[0] === "datahora_atendimento") {
    const dateTime = new Date(value);
    if (Number.isNaN(dateTime.getTime())) {
      return String(value);
    }
    const time = dateTime.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
    return `${time} ${dateTime.toLocaleDateString("pt-BR")}`;
  }
  return String(value);
}

function autocompleteValues(fieldName) {
  if (fieldName === "especie") {
    return data.especies.map((record) => record.nome);
  }
  const species = dialogFields.querySelector('[name="especie"]')?.value;
  return data.racas
    .filter((record) => record.especie_associada === species)
    .map((record) => record.nome);
}

function renderAutocompleteOptions(fieldName, input, list) {
  const query = input.value.trim().toLocaleLowerCase("pt-BR");
  const options = autocompleteValues(fieldName)
    .filter((value) => value.toLocaleLowerCase("pt-BR").includes(query))
    .slice(0, 8);
  list.replaceChildren();

  for (const value of options) {
    const option = document.createElement("button");
    option.type = "button";
    option.className = "autocomplete-option";
    option.setAttribute("role", "option");
    option.textContent = value;
    option.addEventListener("mousedown", (event) => event.preventDefault());
    option.addEventListener("click", () => {
      input.value = value;
      list.hidden = true;
      input.setAttribute("aria-expanded", "false");
      input.dispatchEvent(new Event("change", { bubbles: true }));
    });
    list.append(option);
  }

  list.hidden = options.length === 0;
  input.setAttribute("aria-expanded", String(!list.hidden));
}

function renderRecords() {
  if (!currentResource) {
    return;
  }
  const resource = resources[currentResource];
  const query = document.querySelector("#records-search").value.trim().toLocaleLowerCase("pt-BR");
  const records = data[currentResource];
  const filtered = records.filter((record) =>
    JSON.stringify(record).toLocaleLowerCase("pt-BR").includes(query),
  );
  const head = document.querySelector("#records-head");
  const body = document.querySelector("#records-body");
  head.replaceChildren();
  body.replaceChildren();

  const header = document.createElement("tr");
  for (const column of resource.columns) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = column[1];
    header.append(cell);
  }
  const actionHeading = document.createElement("th");
  if (!resource.readOnly) {
    actionHeading.textContent = "Ações";
    actionHeading.scope = "col";
    actionHeading.style.textAlign = "right";
    header.append(actionHeading);
  }
  head.append(header);

  for (const record of filtered) {
    const row = document.createElement("tr");
    for (const column of resource.columns) {
      const cell = document.createElement("td");
      cell.textContent = displayValue(record, column);
      cell.title = cell.textContent;
      row.append(cell);
    }
    if (!resource.readOnly) {
      const actions = document.createElement("td");
      const group = document.createElement("div");
      group.className = "record-actions";
      group.append(
        makeActionButton("Editar", "edit", record[resource.id]),
        makeActionButton("Excluir", "delete", record[resource.id]),
      );
      actions.append(group);
      row.append(actions);
    }
    body.append(row);
  }

  document.querySelector("#records-count").textContent = query
    ? `${filtered.length} de ${records.length} registros`
    : `${records.length} ${records.length === 1 ? "registro" : "registros"}`;
  const empty = document.querySelector("#records-empty");
  empty.hidden = filtered.length > 0;
  document.querySelector("#records-empty-title").textContent = query
    ? "Nenhum resultado encontrado"
    : "Nenhum registro cadastrado";
  document.querySelector("#records-empty-description").textContent = query
    ? "Tente buscar usando outro termo."
    : resource.readOnly
      ? "Não há registros cadastrados."
      : "Use o botão “Novo registro” para começar.";
}

function makeActionButton(label, action, id) {
  const button = document.createElement("button");
  button.type = "button";
  button.dataset.action = action;
  button.dataset.id = String(id);
  button.textContent = label;
  return button;
}

function showResource(key) {
  currentResource = key;
  const resource = resources[key];
  overviewView.hidden = true;
  managementView.hidden = false;
  swaggerView.hidden = true;
  document.querySelector("#management-title").textContent = resource.title;
  document.querySelector("#management-description").textContent = resource.description;
  document.querySelector("#records-title").textContent = `Todos: ${resource.title.toLocaleLowerCase("pt-BR")}`;
  document.querySelector("#records-search").value = "";
  document.querySelector("#create-record").hidden = Boolean(resource.readOnly);
  clearMessage(managementMessage);
  document.querySelectorAll(".main-nav [data-resource]").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.resource === key);
  });
  document.querySelectorAll(".main-nav [data-view]").forEach((item) => item.classList.remove("is-active"));
  renderRecords();
}

function showOverview() {
  currentResource = null;
  managementView.hidden = true;
  swaggerView.hidden = true;
  overviewView.hidden = false;
  document.querySelectorAll(".main-nav .nav-item").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.view === "overview");
  });
}

let swaggerInitialized = false;

function showSwagger() {
  currentResource = null;
  overviewView.hidden = true;
  managementView.hidden = true;
  swaggerView.hidden = false;
  document.querySelectorAll(".main-nav [data-resource]").forEach((item) => item.classList.remove("is-active"));
  document.querySelectorAll(".main-nav [data-view]").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.view === "swagger");
  });

  if (swaggerInitialized) return;
  swaggerInitialized = true;

  if (!window.SwaggerUIBundle) {
    document.querySelector("#swagger-ui").innerHTML =
      '<p class="dashboard-message is-error">Não foi possível carregar o Swagger UI. Verifique sua conexão com a internet.</p>';
    return;
  }

  window.SwaggerUIBundle({
    dom_id: "#swagger-ui",
    url: "/openapi.json",
    deepLinking: true,
    persistAuthorization: true,
    displayRequestDuration: true,
    docExpansion: "list",
    filter: true,
    presets: [
      window.SwaggerUIBundle.presets.apis,
    ],
  });
}

function selectOptions(field) {
  if (field.options) {
    return field.options;
  }
  if (field.source === "especies") {
    return data.especies.map((record) => [record.nome, record.nome]);
  }
  if (field.source === "racas") {
    const species = dialogFields.querySelector('[name="especie"]')?.value;
    return (data.racas || [])
      .filter((record) => record.especie_associada === species)
      .map((record) => [record.nome, record.nome]);
  }
  const source = data[field.source] || [];
  if (field.source === "tutores") {
    return source.map((record) => [record.id_tutores, `${record.nome} (#${record.id_tutores})`]);
  }
  if (field.source === "veterinarios") {
    return source.map((record) => [record.id_vets, `${record.nome} (#${record.id_vets})`]);
  }
  return source.map((record) => [record.id_animais, `${record.nome} (#${record.id_animais})`]);
}

function formatDateForInput(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.slice(0, 10));
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function formatDateInputValue(value) {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) {
    return digits;
  }
  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

function parseDateInputValue(value) {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) {
    throw new Error("Use o formato dd/mm/yyyy.");
  }
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > daysInMonth[month - 1]) {
    throw new Error("Informe uma data válida.");
  }
  return `${String(year).padStart(4, "0")}-${match[2]}-${match[1]}`;
}

function validateDateInput(control) {
  if (!control.value) {
    control.setCustomValidity("");
    return;
  }
  try {
    parseDateInputValue(control.value);
    control.setCustomValidity("");
  } catch (error) {
    control.setCustomValidity(error.message);
  }
}

function makeControl(field, record) {
  const control = document.createElement(field.type === "textarea" ? "textarea" : field.type === "select" ? "select" : "input");
  control.name = field.name;
  if (field.type !== "textarea" && field.type !== "select") {
    control.type = field.type === "date" ? "text" : field.type;
  }
  if (field.type === "date") {
    control.inputMode = "numeric";
    control.placeholder = "dd/mm/yyyy";
    control.maxLength = 10;
  } else if (field.inputmode) {
    control.inputMode = field.inputmode;
  }
  if (field.min !== undefined) {
    control.min = field.min;
  }
  if (field.placeholder) {
    control.placeholder = field.placeholder;
  }
  if (field.maxlength) {
    control.maxLength = Number(field.maxlength);
  }
  if (!field.optional) {
    control.required = true;
  }

  const value = record
    ? record[field.name]
    : field.name === "vet_rfid_vinculo"
      || field.name === "vet_responsavel"
      ? currentVet?.id_vets
      : null;
  if (field.type === "select") {
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Selecione";
    placeholder.disabled = true;
    placeholder.selected = value === null || value === undefined || value === "";
    control.append(placeholder);
    for (const [optionValue, label] of selectOptions(field)) {
      const option = document.createElement("option");
      option.value = String(optionValue);
      option.textContent = label;
      control.append(option);
    }
    if (value !== null && value !== undefined) {
      control.value = String(value);
    }
  } else if (value !== null && value !== undefined) {
    control.value = field.type === "date"
      ? formatDateForInput(String(value))
      : field.type === "datetime-local"
        ? String(value).replace(" ", "T").slice(0, 16)
        : String(value);
  } else if (field.name === "datacadastro") {
    const today = new Date();
    control.value = `${String(today.getDate()).padStart(2, "0")}/${String(today.getMonth() + 1).padStart(2, "0")}/${today.getFullYear()}`;
  } else if (field.name === "datahora_atendimento") {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    control.value = now.toISOString().slice(0, 16);
  }
  if (field.type === "date") {
    control.addEventListener("input", () => {
      control.value = formatDateInputValue(control.value);
      validateDateInput(control);
    });
    control.addEventListener("blur", () => validateDateInput(control));
    validateDateInput(control);
  }
  return control;
}

function openDialog(record = null) {
  if (!currentResource || resources[currentResource].readOnly) {
    return;
  }
  if (currentResource === "animais" && data.tutores.length === 0) {
    showMessage(managementMessage, "Cadastre um tutor antes de adicionar um animal.");
    return;
  }
  if (["consultas", "vacinas"].includes(currentResource) && data.animais.length === 0) {
    showMessage(managementMessage, "Cadastre um animal antes de criar este registro.");
    return;
  }

  editingRecord = record;
  lastCepLookup = null;
  cepLookupSequence += 1;
  window.clearTimeout(cepLookupTimer);
  window.clearTimeout(addressLookupTimer);
  const resource = resources[currentResource];
  const [singular, editLabel] = singularLabels[currentResource];
  document.querySelector("#dialog-title").textContent = record
    ? `Editar ${editLabel}`
    : `${currentResource === "consultas" || currentResource === "vacinas" ? "Nova" : "Novo"} ${singular}`;
  document.querySelector("#save-record").textContent = record ? "Salvar alterações" : "Salvar registro";
  dialogFields.replaceChildren();
  clearMessage(document.querySelector("#dialog-error"));

  let addressLookup = null;
  if (currentResource === "tutores") {
    addressLookup = document.createElement("section");
    addressLookup.id = "address-lookup";
    addressLookup.className = "cep-preview is-wide";
    addressLookup.hidden = true;
    addressLookup.setAttribute("aria-live", "polite");
  }

  for (const field of resource.fields) {
    if (field.name === "bairro" && addressLookup) {
      dialogFields.append(addressLookup);
    }
    const wrapper = document.createElement("div");
    wrapper.className = `dialog-field${field.wide ? " is-wide" : ""}`;
    const label = document.createElement("label");
    label.textContent = field.label;
    label.htmlFor = `field-${field.name}`;
    const control = makeControl(field, record);
    control.id = `field-${field.name}`;
    wrapper.append(label, control);
    if (field.source === "especies" || field.source === "racas") {
      const options = document.createElement("div");
      options.className = "autocomplete-options";
      options.id = `${field.name}-options`;
      options.setAttribute("role", "listbox");
      options.hidden = true;
      control.setAttribute("aria-autocomplete", "list");
      control.setAttribute("aria-controls", options.id);
      control.setAttribute("aria-expanded", "false");
      control.addEventListener("focus", () => renderAutocompleteOptions(field.name, control, options));
      control.addEventListener("input", () => renderAutocompleteOptions(field.name, control, options));
      control.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
          options.hidden = true;
          control.setAttribute("aria-expanded", "false");
        }
      });
      wrapper.append(options);
    }
    if (field.help) {
      const help = document.createElement("small");
      help.className = "field-help";
      help.textContent = field.help;
      wrapper.append(help);
    }
    dialogFields.append(wrapper);
  }
  if (currentResource === "tutores") {
    const cepInput = dialogFields.querySelector('[name="cep"]');
    cepInput.addEventListener("input", () => scheduleCepLookup(cepInput));
    for (const fieldName of ["logradouro", "cidade", "uf"]) {
      dialogFields.querySelector(`[name="${fieldName}"]`).addEventListener("input", scheduleAddressLookup);
    }
    if (record?.endereco) {
      setTutorAddress({ ...record.endereco, cep: record.cep });
      renderAddressLookup("Endereço cadastrado.");
    } else if (record?.cep) {
      scheduleCepLookup(cepInput);
    }
  }
  dialog.showModal();
}

function renderAddressLookup(message, { isError = false, candidates = [] } = {}) {
  const preview = document.querySelector("#address-lookup");
  if (!preview) {
    return;
  }
  preview.replaceChildren();
  preview.classList.toggle("is-error", isError);
  preview.hidden = false;

  if (message) {
    const status = document.createElement("p");
    status.className = "cep-preview-status";
    status.textContent = message;
    preview.append(status);
  }
  if (candidates.length > 1) {
    const label = document.createElement("label");
    label.className = "cep-candidate-label";
    label.htmlFor = "cep-candidate";
    label.textContent = "Selecione o CEP correspondente ao endereço:";
    const select = document.createElement("select");
    select.id = "cep-candidate";
    select.className = "cep-candidate";
    select.required = true;
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Escolha um CEP";
    placeholder.selected = true;
    placeholder.disabled = true;
    select.append(placeholder);
    for (const candidate of candidates) {
      const option = document.createElement("option");
      option.value = candidate.cep;
      option.textContent = `${candidate.cep} — ${candidate.logradouro}${candidate.bairro ? `, ${candidate.bairro}` : ""}`;
      select.append(option);
    }
    select.addEventListener("change", () => {
      const selected = candidates.find((candidate) => candidate.cep === select.value);
      if (selected) {
        setTutorAddress(selected);
        renderAddressLookup("CEP e endereço preenchidos pelo ViaCEP.");
      }
    });
    preview.append(label, select);
  }
}

function clearAddressLookup() {
  const preview = document.querySelector("#address-lookup");
  if (preview) {
    preview.hidden = true;
    preview.classList.remove("is-error");
    preview.replaceChildren();
  }
}

function setTutorAddress(address) {
  const values = {
    cep: address.cep || address.cep_limpo || "",
    logradouro: address.logradouro || "",
    bairro: address.bairro || "",
    cidade: address.cidade || address.localidade || "",
    uf: address.uf || "",
    codibge: address.codibge || address.ibge || "",
  };
  for (const [name, value] of Object.entries(values)) {
    const input = dialogFields.querySelector(`[name="${name}"]`);
    if (input) {
      input.value = value;
    }
  }
  lastCepLookup = values.cep.replace(/\D/g, "");
}

function scheduleCepLookup(input) {
  window.clearTimeout(cepLookupTimer);
  window.clearTimeout(addressLookupTimer);
  const cep = input.value.replace(/\D/g, "");
  const sequence = ++cepLookupSequence;

  if (cep.length !== 8) {
    lastCepLookup = null;
    clearAddressLookup();
    return;
  }
  if (cep === lastCepLookup) {
    return;
  }

  renderAddressLookup("Consultando o ViaCEP…");
  cepLookupTimer = window.setTimeout(async () => {
    try {
      const address = await api(`/api/cep/${cep}`);
      if (sequence !== cepLookupSequence || input.value.replace(/\D/g, "") !== cep) {
        return;
      }
      setTutorAddress(address);
      renderAddressLookup("Endereço preenchido pelo ViaCEP.");
    } catch (error) {
      if (sequence === cepLookupSequence) {
        renderAddressLookup(error.message, { isError: true });
      }
    }
  }, 300);
}

function scheduleAddressLookup() {
  window.clearTimeout(cepLookupTimer);
  window.clearTimeout(addressLookupTimer);
  const sequence = ++cepLookupSequence;
  const cepInput = dialogFields.querySelector('[name="cep"]');
  cepInput.value = "";
  lastCepLookup = null;
  const address = {
    uf: dialogFields.querySelector('[name="uf"]').value.trim(),
    cidade: dialogFields.querySelector('[name="cidade"]').value.trim(),
    logradouro: dialogFields.querySelector('[name="logradouro"]').value.trim(),
  };
  if (!address.uf || !address.cidade || !address.logradouro) {
    clearAddressLookup();
    return;
  }

  renderAddressLookup("Buscando CEPs para o endereço…");
  addressLookupTimer = window.setTimeout(async () => {
    try {
      const query = new URLSearchParams(address);
      const candidates = await api(`/api/cep/busca?${query}`);
      const currentAddress = {
        uf: dialogFields.querySelector('[name="uf"]').value.trim(),
        cidade: dialogFields.querySelector('[name="cidade"]').value.trim(),
        logradouro: dialogFields.querySelector('[name="logradouro"]').value.trim(),
      };
      if (sequence !== cepLookupSequence
        || currentAddress.uf !== address.uf
        || currentAddress.cidade !== address.cidade
        || currentAddress.logradouro !== address.logradouro) {
        return;
      }
      if (candidates.length === 1) {
        setTutorAddress(candidates[0]);
        renderAddressLookup("CEP e endereço preenchidos pelo ViaCEP.");
      } else if (candidates.length > 1) {
        renderAddressLookup("Encontramos mais de um CEP para este endereço.", { candidates });
      } else {
        renderAddressLookup("Nenhum CEP encontrado. Confira logradouro, cidade e UF.", { isError: true });
      }
    } catch (error) {
      if (sequence === cepLookupSequence) {
        renderAddressLookup(error.message, { isError: true });
      }
    }
  }, 450);
}

function makePayload(formData, record) {
  const payload = {};
  for (const field of resources[currentResource].fields) {
    const value = formData.get(field.name);
    if (field.name === "cadastroconfirmado") {
      payload[field.name] = value === "true";
    } else if (field.optional && (value === "" || value === null)) {
      payload[field.name] = null;
    } else if (field.type === "date") {
      const isoDate = parseDateInputValue(String(value));
      payload[field.name] = field.name === "data_rfid_vinculo"
        ? `${isoDate}T00:00:00`
        : isoDate;
    } else if (field.type === "number" || (currentResource === "animais" && field.name === "tutor")
      || (currentResource === "animais" && field.name === "vet_rfid_vinculo")
      || (currentResource === "consultas" && field.name === "animal_atendido")
      || (currentResource === "vacinas" && field.name === "animal_atendido")
      || (["consultas", "vacinas"].includes(currentResource) && field.name === "vet_responsavel")) {
      payload[field.name] = value === "" ? null : Number(value);
    } else if (currentResource === "tutores" && field.name === "telefone") {
      const digits = String(value).replace(/\D/g, "");
      if (!digits) {
        throw new Error("Informe o telefone do tutor.");
      }
      if (digits.length > 20) {
        throw new Error("O telefone deve conter no máximo 20 dígitos.");
      }
      payload[field.name] = digits;
    } else if (currentResource === "animais" && ["especie", "raca"].includes(field.name)) {
      payload[field.name] = String(value).trim();
    } else {
      payload[field.name] = value;
    }
  }

  if (currentResource === "tutores") {
    payload.cpf_tutor = String(payload.cpf_tutor).replace(/\D/g, "");
    payload.numero_telefone = payload.telefone;
  } else if (currentResource === "animais") {
    if (payload.id_rfid === null) {
      payload.vet_rfid_vinculo = null;
    } else {
      if (payload.data_rfid_vinculo === null) {
        throw new Error("Informe a data do vínculo RFID para sincronizar o animal.");
      }
      if (payload.vet_rfid_vinculo === null) {
        throw new Error("Selecione o veterinário responsável pelo vínculo RFID.");
      }
    }
  }
  return payload;
}

async function saveRecord(event) {
  event.preventDefault();
  if (!currentResource || resources[currentResource].readOnly) {
    return;
  }
  const button = document.querySelector("#save-record");
  const originalButtonText = button.textContent;
  button.disabled = true;
  button.textContent = "Salvando...";
  clearMessage(document.querySelector("#dialog-error"));
  try {
    const payload = makePayload(new FormData(recordForm), editingRecord);
    const resource = resources[currentResource];
    const path = editingRecord
      ? `${resource.endpoint}${editingRecord[resource.id]}`
      : resource.endpoint;
    const savedRecord = await api(path, {
      method: editingRecord ? "PUT" : "POST",
      body: JSON.stringify(payload),
    });

    const saveAction = editingRecord ? "atualizado" : "criado";
    let message = `Registro ${saveAction}.`;
    let messageIsError = false;
    const needsAnimalSync = currentResource === "animais" && payload.id_rfid !== null;
    const needsVaccineSync = currentResource === "vacinas" && payload.tipo === "Antirrabica";
    if (needsAnimalSync || needsVaccineSync) {
      const isAnimal = needsAnimalSync;
      const syncPath = isAnimal
        ? `/api/sync/governo/animais/${savedRecord.id_animais}`
        : `/api/sync/governo/vacinas/${savedRecord.id_vacina}`;
      const label = isAnimal ? "Animal" : "Vacina";
      const savedVerb = isAnimal
        ? saveAction
        : editingRecord ? "atualizada" : "criada";
      const syncVerb = isAnimal ? "sincronizado" : "sincronizada";
      button.textContent = "Sincronizando...";
      try {
        await api(syncPath, { method: "POST" });
        message = `${label} ${savedVerb} e ${syncVerb} com a ApiGov.`;
      } catch (error) {
        message = `${label} ${savedVerb} no VetQuick, mas a sincronização com a ApiGov falhou: ${error.message}`;
        messageIsError = true;
      }
    }

    dialog.close();
    await loadData();
    showResource(currentResource);
    showMessage(managementMessage, message, messageIsError);
  } catch (error) {
    showMessage(document.querySelector("#dialog-error"), error.message);
  } finally {
    button.disabled = false;
    button.textContent = originalButtonText;
  }
}

async function deleteRecord(id) {
  if (!currentResource) {
    return;
  }
  const resource = resources[currentResource];
  if (resource.readOnly) {
    return;
  }
  const record = data[currentResource].find((item) => item[resource.id] === id);
  const label = record?.nome || record?.nome_vacina || `#${id}`;
  if (!window.confirm(`Excluir “${label}”? Esta ação não pode ser desfeita.`)) {
    return;
  }
  try {
    await api(`${resource.endpoint}${id}`, { method: "DELETE" });
    await loadData();
    showResource(currentResource);
    showMessage(managementMessage, "Registro excluído.", false);
  } catch (error) {
    showMessage(managementMessage, error.message);
  }
}

document.querySelectorAll("[data-resource]").forEach((button) => {
  button.addEventListener("click", () => showResource(button.dataset.resource));
});

document.querySelectorAll("[data-view='overview']").forEach((button) => {
  button.addEventListener("click", showOverview);
});

document.querySelectorAll("[data-view='swagger']").forEach((button) => {
  button.addEventListener("click", showSwagger);
});

document.querySelector("#records-search").addEventListener("input", renderRecords);
document.querySelector("#create-record").addEventListener("click", () => openDialog());
document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-dialog").addEventListener("click", () => dialog.close());
recordForm.addEventListener("submit", saveRecord);
dialogFields.addEventListener("change", (event) => {
  if (event.target.name === "especie") {
    const breedInput = dialogFields.querySelector('[name="raca"]');
    const breedOptions = dialogFields.querySelector("#raca-options");
    breedInput.value = "";
    if (breedOptions) {
      breedOptions.hidden = true;
      breedInput.setAttribute("aria-expanded", "false");
    }
  }
});
document.querySelector("#records-body").addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button || !currentResource || resources[currentResource].readOnly) {
    return;
  }
  const id = Number(button.dataset.id);
  if (button.dataset.action === "edit") {
    const resource = resources[currentResource];
    const record = data[currentResource].find((item) => item[resource.id] === id);
    if (record) {
      openDialog(record);
    }
  } else {
    deleteRecord(id);
  }
});

document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
}).format(new Date());

document.querySelector("#logout-button").addEventListener("click", async (event) => {
  const button = event.currentTarget;
  button.disabled = true;
  try {
    await api("/api/auth/logout", { method: "POST" });
    window.location.replace("/");
  } catch (error) {
    button.disabled = false;
    showMessage(managementMessage, error.message);
  }
});

loadData().catch((error) => {
  showMessage(document.querySelector("#dashboard-message"), error.message);
});
