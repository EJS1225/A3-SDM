const loginForm = document.querySelector("#login-form");
const registerForm = document.querySelector("#register-form");
const message = document.querySelector("#form-message");
const tabs = document.querySelectorAll(".tab-button");
const formTitle = document.querySelector("#form-title");
const formDescription = document.querySelector("#form-description");

async function postJson(path, payload) {
  let response;
  try {
    response = await fetch(path, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Não foi possível conectar à API. Verifique se o servidor está ativo.");
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error("A API retornou uma resposta inválida.");
  }

  if (!response.ok) {
    const detail = result.detail;
    const reason = Array.isArray(detail)
      ? detail.map((item) => item.msg).join(" ")
      : detail;
    throw new Error(reason || "Não foi possível concluir a solicitação.");
  }
  return result;
}

function showMessage(text) {
  message.textContent = text;
  message.hidden = false;
}

function clearMessage() {
  message.textContent = "";
  message.hidden = true;
}

function setLoading(form, loading, text) {
  const button = form.querySelector(".submit-button");
  button.disabled = loading;
  button.querySelector("span").textContent = loading ? text : button.dataset.label;
}

for (const form of [loginForm, registerForm]) {
  form.querySelector(".submit-button").dataset.label =
    form.querySelector(".submit-button span").textContent;
}

function setMode(mode) {
  const loginMode = mode === "login";
  loginForm.hidden = !loginMode;
  registerForm.hidden = loginMode;
  formTitle.textContent = loginMode ? "Que bom ter você de volta" : "Vamos criar sua conta";
  formDescription.textContent = loginMode
    ? "Acesse sua conta para continuar."
    : "Preencha seus dados profissionais para começar.";
  tabs.forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });
  clearMessage();
}

tabs.forEach((tab) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  setLoading(loginForm, true, "Entrando...");
  const values = new FormData(loginForm);
  try {
    await postJson("/api/auth", {
      email: values.get("email").trim(),
      senha: values.get("senha"),
    });
    window.location.replace("/pagina_inicial");
  } catch (error) {
    showMessage(error.message);
    setLoading(loginForm, false);
  }
});

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  clearMessage();
  const values = new FormData(registerForm);
  const password = values.get("senha");
  const confirmation = values.get("confirmar_senha");
  if (password !== confirmation) {
    showMessage("A senha e a confirmação precisam ser iguais.");
    document.querySelector("#register-password-confirm").focus();
    return;
  }

  const cpf = values.get("cpf_vet").replace(/\D/g, "");
  const phone = values.get("telefone").replace(/\D/g, "");
  const crmv = values.get("crmv_num").trim();
  if (!/^\d{11}$/.test(cpf)) {
    showMessage("Informe um CPF válido com 11 dígitos.");
    document.querySelector("#register-cpf").focus();
    return;
  }
  if (!/^\d+$/.test(phone) || !/^\d+$/.test(crmv) || phone.length > 20 || crmv.length > 20) {
    showMessage("Telefone e número do CRMV devem conter apenas números, com no máximo 20 dígitos.");
    return;
  }

  setLoading(registerForm, true, "Criando conta...");
  const email = values.get("email").trim();
  try {
    await postJson("/api/auth/register", {
      nome: values.get("nome").trim(),
      telefone: phone,
      email,
      cpf_vet: cpf,
      crmv_num: crmv,
      uf_crmv: values.get("uf_crmv"),
    });
    setLoading(registerForm, true, "Confirmando senha...");
    await postJson("/api/auth/confirmar-senha", {
      email,
      senha: password,
      confirmar_senha: confirmation,
    });
    setLoading(registerForm, true, "Acessando...");
    await postJson("/api/auth", { email, senha: password });
    window.location.replace("/pagina_inicial");
  } catch (error) {
    showMessage(error.message);
    setLoading(registerForm, false);
  }
});