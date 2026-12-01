"use strict";

const workForm = document.querySelector("#work-form");
const workNameInput = document.querySelector("#work-name");
const workStartInput = document.querySelector("#work-start");
const workEndInput = document.querySelector("#work-end");
const formFeedback = document.querySelector("#form-feedback");
const summaryWorkCount = document.querySelector("#summary-work-count");
const summaryPaymentTotal = document.querySelector("#summary-payment-total");
const workCount = document.querySelector("#work-count");
const emptyStateTitle = document.querySelector("#empty-state-title");
const emptyStateDescription = document.querySelector("#empty-state-description");

const trabalhos = [];
let nextWorkId = 1;

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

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

function updateDashboard() {
  const count = trabalhos.length;
  const totalPayment = trabalhos.reduce(
    (total, trabalho) => total + trabalho.pagamento,
    0,
  );

  summaryWorkCount.textContent = String(count);
  summaryPaymentTotal.textContent = currencyFormatter.format(totalPayment);
  workCount.textContent = `${count} ${count === 1 ? "proposta" : "propostas"}`;

  if (count === 0) {
    emptyStateTitle.textContent = "Nenhum trabalho por enquanto";
    emptyStateDescription.textContent =
      "Quando suas propostas estiverem aqui, você poderá comparar horários e pagamentos em um só lugar.";
    return;
  }

  emptyStateTitle.textContent = "Trabalhos cadastrados";
  emptyStateDescription.textContent =
    `${count} ${count === 1 ? "trabalho foi cadastrado" : "trabalhos foram cadastrados"} nesta sessão. ` +
    "A lista detalhada será exibida nesta área.";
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
    id: nextWorkId,
    nome: workNameInput.value.trim(),
    inicio: Number(formData.get("inicio")),
    fim: Number(formData.get("fim")),
    pagamento: Number(formData.get("pagamento")),
  };

  nextWorkId += 1;
  trabalhos.push(trabalho);
  updateDashboard();

  formFeedback.textContent = `"${trabalho.nome}" foi cadastrado nesta sessão.`;
  formFeedback.hidden = false;
  workForm.reset();
  validateWorkName();
  validateWorkInterval();
});
