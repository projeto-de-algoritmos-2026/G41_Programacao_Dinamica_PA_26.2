"use strict";

const workForm = document.querySelector("#work-form");
const workNameInput = document.querySelector("#work-name");
const workStartInput = document.querySelector("#work-start");
const workEndInput = document.querySelector("#work-end");
const formFeedback = document.querySelector("#form-feedback");
const summaryWorkCount = document.querySelector("#summary-work-count");
const summaryPaymentTotal = document.querySelector("#summary-payment-total");
const workCount = document.querySelector("#work-count");
const emptyState = document.querySelector(".empty-state");
const workList = document.querySelector("#work-list");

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
    row.append(details, payment);

    return row;
  });

  workList.replaceChildren(...rows);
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
