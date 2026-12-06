"use strict";

import {
  otimizarTrabalhosIterativo,
  reconstruirTrabalhosEscolhidos,
} from "./optimizer.mjs";

const workForm = document.querySelector("#work-form");
const workNameInput = document.querySelector("#work-name");
const workStartInput = document.querySelector("#work-start");
const workEndInput = document.querySelector("#work-end");
const workPaymentInput = document.querySelector("#work-payment");
const formFeedback = document.querySelector("#form-feedback");
const summaryWorkCount = document.querySelector("#summary-work-count");
const summaryPaymentTotal = document.querySelector("#summary-payment-total");
const summaryOptimalPayment = document.querySelector("#summary-optimal-payment");
const summaryOptimalCaption = document.querySelector("#summary-optimal-caption");
const workCount = document.querySelector("#work-count");
const emptyState = document.querySelector(".empty-state");
const workList = document.querySelector("#work-list");
const submitLabel = document.querySelector("#submit-label");
const cancelEditButton = document.querySelector("#cancel-edit");
const optimizationEmpty = document.querySelector("#optimization-empty");
const optimizationWorkList = document.querySelector("#optimization-work-list");

const STORAGE_KEY = "freelance-optimizer-trabalhos-v1";
let storageUnavailable = false;
let editingWorkId = null;

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function isStoredWork(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    Number.isSafeInteger(value.id) &&
    value.id > 0 &&
    value.id < Number.MAX_SAFE_INTEGER &&
    typeof value.nome === "string" &&
    value.nome.trim().length > 0 &&
    Number.isInteger(value.inicio) &&
    value.inicio >= 0 &&
    value.inicio <= 23 &&
    Number.isInteger(value.fim) &&
    value.fim > value.inicio &&
    value.fim <= 24 &&
    Number.isFinite(value.pagamento) &&
    value.pagamento > 0
  );
}

function loadStoredWorks() {
  let serializedWorks;

  try {
    serializedWorks = localStorage.getItem(STORAGE_KEY);
  } catch {
    storageUnavailable = true;
    showFeedback(
      "O navegador não permitiu acessar o armazenamento local. Os trabalhos ficarão disponíveis somente nesta sessão.",
    );
    return [];
  }

  if (serializedWorks === null) {
    return [];
  }

  let storedWorks;
  try {
    storedWorks = JSON.parse(serializedWorks);
  } catch {
    storageUnavailable = true;
    showFeedback(
      "Os trabalhos salvos não puderam ser lidos. O conteúdo existente foi preservado; novos dados ficarão somente nesta sessão.",
    );
    return [];
  }

  if (
    !Array.isArray(storedWorks) ||
    !storedWorks.every(isStoredWork) ||
    new Set(storedWorks.map((trabalho) => trabalho.id)).size !==
      storedWorks.length
  ) {
    storageUnavailable = true;
    showFeedback(
      "Os dados salvos estão inválidos e foram preservados. Novos dados ficarão somente nesta sessão.",
    );
    return [];
  }

  return storedWorks.map(({ id, nome, inicio, fim, pagamento }) => ({
    id,
    nome,
    inicio,
    fim,
    pagamento,
  }));
}

const trabalhos = loadStoredWorks();
let nextWorkId = trabalhos.reduce(
  (nextId, trabalho) => Math.max(nextId, trabalho.id + 1),
  1,
);

function validateWorkName() {
  workNameInput.setCustomValidity(
    workNameInput.value.trim() ? "" : "Informe o nome do trabalho.",
  );
}

function validateWorkInterval() {
  const hasBothTimes =
    workStartInput.value !== "" && workEndInput.value !== "";
  const invalidInterval =
    hasBothTimes && Number(workEndInput.value) <= Number(workStartInput.value);

  workEndInput.setCustomValidity(
    invalidInterval ? "O término deve ser depois do início." : "",
  );
}

function showFeedback(message) {
  formFeedback.textContent = message;
  formFeedback.hidden = false;
}

function persistWorks() {
  if (storageUnavailable) {
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trabalhos));
    return true;
  } catch {
    storageUnavailable = true;
    return false;
  }
}

function showSaveResult(message, saved) {
  showFeedback(
    saved
      ? message
      : `${message} Não foi possível atualizar o armazenamento local; a alteração ficará somente nesta sessão.`,
  );
}

function resetWorkForm() {
  editingWorkId = null;
  workForm.reset();
  submitLabel.textContent = "Cadastrar trabalho";
  cancelEditButton.hidden = true;
  validateWorkName();
  validateWorkInterval();
}

function editWork(workId) {
  const trabalho = trabalhos.find((item) => item.id === workId);

  if (!trabalho) {
    showFeedback("Não foi possível localizar este trabalho para edição.");
    return;
  }

  editingWorkId = workId;
  workNameInput.value = trabalho.nome;
  workStartInput.value = String(trabalho.inicio);
  workEndInput.value = String(trabalho.fim);
  workPaymentInput.value = String(trabalho.pagamento);
  submitLabel.textContent = "Salvar alterações";
  cancelEditButton.hidden = false;
  formFeedback.hidden = true;
  workNameInput.focus();
}

function deleteWork(workId) {
  const workIndex = trabalhos.findIndex((item) => item.id === workId);

  if (workIndex === -1) {
    showFeedback("Não foi possível localizar este trabalho para exclusão.");
    return;
  }

  const trabalho = trabalhos[workIndex];
  const confirmed = window.confirm(`Excluir "${trabalho.nome}"?`);

  if (!confirmed) {
    return;
  }

  trabalhos.splice(workIndex, 1);
  if (editingWorkId === workId) {
    resetWorkForm();
  }
  updateDashboard();
  const saved = persistWorks();
  showSaveResult(`"${trabalho.nome}" foi excluído.`, saved);
}

function renderWorkList() {
  const rows = trabalhos.map((trabalho) => {
    const row = document.createElement("article");
    row.className = "work-item";
    row.setAttribute("role", "listitem");

    const details = document.createElement("div");
    details.className = "work-item-details";

    const name = document.createElement("h3");
    name.className = "work-item-name";
    name.textContent = trabalho.nome;

    const interval = document.createElement("p");
    interval.className = "work-item-interval";
    interval.textContent =
      `Horário: ${String(trabalho.inicio).padStart(2, "0")}:00–` +
      `${String(trabalho.fim).padStart(2, "0")}:00`;

    details.append(name, interval);

    const payment = document.createElement("div");
    payment.className = "work-item-payment";

    const paymentLabel = document.createElement("span");
    paymentLabel.textContent = "Pagamento";

    const paymentValue = document.createElement("strong");
    paymentValue.textContent = currencyFormatter.format(trabalho.pagamento);

    payment.append(paymentLabel, paymentValue);

    const actions = document.createElement("div");
    actions.className = "work-item-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Editar";
    editButton.setAttribute("aria-label", `Editar ${trabalho.nome}`);
    editButton.addEventListener("click", () => editWork(trabalho.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-work-button";
    deleteButton.textContent = "Excluir";
    deleteButton.setAttribute("aria-label", `Excluir ${trabalho.nome}`);
    deleteButton.addEventListener("click", () => deleteWork(trabalho.id));

    actions.append(editButton, deleteButton);
    row.append(details, payment, actions);

    return row;
  });

  workList.replaceChildren(...rows);
}

function renderOptimizationResult() {
  const resultado = otimizarTrabalhosIterativo(trabalhos);
  const trabalhosEscolhidos = reconstruirTrabalhosEscolhidos(resultado);
  const idsEscolhidos = new Set(
    trabalhosEscolhidos.map((trabalho) => trabalho.id),
  );

  summaryOptimalPayment.textContent = currencyFormatter.format(
    resultado.pagamentoMaximo,
  );
  summaryOptimalCaption.textContent =
    trabalhos.length === 0
      ? "Cadastre trabalhos para encontrar a melhor combinação."
      : "Pagamento máximo dos trabalhos compatíveis.";

  const items = resultado.trabalhosOrdenados.map((trabalho) => {
    const item = document.createElement("li");
    const escolhido = idsEscolhidos.has(trabalho.id);
    const interval =
      `${String(trabalho.inicio).padStart(2, "0")}:00–` +
      `${String(trabalho.fim).padStart(2, "0")}:00`;
    item.textContent =
      `${escolhido ? "Aceito" : "Rejeitado"}: ${trabalho.nome} · ` +
      `${interval} · ${currencyFormatter.format(trabalho.pagamento)}`;
    item.className = escolhido
      ? "optimization-accepted"
      : "optimization-rejected";
    return item;
  });

  optimizationWorkList.replaceChildren(...items);
  optimizationWorkList.hidden = items.length === 0;
  optimizationEmpty.hidden = trabalhos.length > 0;
  optimizationEmpty.textContent =
    trabalhos.length === 0
      ? "Cadastre propostas para calcular sua agenda ideal."
      : "";
}

function updateDashboard() {
  const count = trabalhos.length;
  const totalPayment = trabalhos.reduce(
    (total, trabalho) => total + trabalho.pagamento,
    0,
  );

  summaryWorkCount.textContent = String(count);
  summaryPaymentTotal.textContent = currencyFormatter.format(totalPayment);
  workCount.textContent = `${count} ${count === 1 ? "proposta" : "propostas"}`;
  emptyState.hidden = count > 0;
  workList.hidden = count === 0;
  renderWorkList();
  renderOptimizationResult();
}

workNameInput.addEventListener("input", validateWorkName);
workStartInput.addEventListener("input", validateWorkInterval);
workEndInput.addEventListener("input", validateWorkInterval);

workForm.addEventListener("submit", (event) => {
  event.preventDefault();
  validateWorkName();
  validateWorkInterval();

  if (!workForm.reportValidity()) {
    return;
  }

  const formData = new FormData(workForm);
  const trabalho = {
    nome: workNameInput.value.trim(),
    inicio: Number(formData.get("inicio")),
    fim: Number(formData.get("fim")),
    pagamento: Number(formData.get("pagamento")),
  };

  let feedbackMessage;
  if (editingWorkId === null) {
    trabalho.id = nextWorkId;
    nextWorkId += 1;
    trabalhos.push(trabalho);
    feedbackMessage = `"${trabalho.nome}" foi cadastrado nesta sessão.`;
  } else {
    const workIndex = trabalhos.findIndex(
      (item) => item.id === editingWorkId,
    );

    if (workIndex === -1) {
      resetWorkForm();
      showFeedback("Este trabalho não está mais disponível para edição.");
      return;
    }

    trabalho.id = editingWorkId;
    trabalhos[workIndex] = trabalho;
    feedbackMessage = `"${trabalho.nome}" foi atualizado.`;
  }

  const saved = persistWorks();
  updateDashboard();
  resetWorkForm();
  showSaveResult(feedbackMessage, saved);
});

cancelEditButton.addEventListener("click", () => {
  resetWorkForm();
  showFeedback("Edição cancelada.");
});

updateDashboard();
