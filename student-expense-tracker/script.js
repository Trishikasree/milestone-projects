// PennyTrack: a small income and expense tracker using vanilla JavaScript.

const STORAGE_KEY = "pennyTrackTransactions";
let transactions = loadTransactions();

const form = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");
const searchInput = document.getElementById("searchInput");

const money = (value) => new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 2
}).format(value);

function loadTransactions() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function todayAsInputValue() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric"
  });
}

function clearErrors() {
  ["description", "amount", "category", "date"].forEach((name) => {
    document.getElementById(`${name}Error`).textContent = "";
  });
}

function validateForm() {
  clearErrors();
  let valid = true;

  if (!descriptionInput.value.trim()) {
    document.getElementById("descriptionError").textContent = "Please enter a description.";
    valid = false;
  }
  const amount = Number(amountInput.value);
  if (amountInput.value.trim() === "" || !Number.isFinite(amount) || amount <= 0) {
    document.getElementById("amountError").textContent = "Enter an amount greater than 0.";
    valid = false;
  }
  if (!categoryInput.value) {
    document.getElementById("categoryError").textContent = "Please choose a category.";
    valid = false;
  }
  if (!dateInput.value) {
    document.getElementById("dateError").textContent = "Please select a date.";
    valid = false;
  }
  return valid;
}

function updateSummary() {
  const income = transactions
    .filter((item) => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);
  const expenses = transactions
    .filter((item) => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);
  const balance = income - expenses;

  document.getElementById("totalIncome").textContent = money(income);
  document.getElementById("totalExpenses").textContent = money(expenses);
  document.getElementById("balance").textContent = money(balance);
  document.getElementById("balanceCaption").textContent =
    balance < 0 ? "You have spent more than your income" : "Your available balance";
  document.getElementById("transactionCount").textContent =
    `${transactions.length} ${transactions.length === 1 ? "entry" : "entries"}`;
  updateCategorySummary();
  updateUsdBalance(balance);
}

function renderTransactions() {
  const selectedType = filterType.value;
  const searchTerm = searchInput.value.trim().toLowerCase();
  const filtered = transactions
    .filter((item) => selectedType === "all" || item.type === selectedType)
    .filter((item) => `${item.description} ${item.category}`.toLowerCase().includes(searchTerm))
    .sort((a, b) => b.createdAt - a.createdAt);

  transactionList.innerHTML = "";
  if (filtered.length === 0) {
    const message = transactions.length === 0
      ? ["🧾", "No transactions yet", "Add your first income or expense to see it here."]
      : ["🔎", "No matching transactions", "Try changing your filter or search term."];
    const empty = document.createElement("div");
    empty.className = "empty-state";
    empty.innerHTML = `<div class="empty-illustration">${message[0]}</div><h3>${message[1]}</h3><p>${message[2]}</p>`;
    transactionList.appendChild(empty);
    return;
  }

  filtered.forEach((item) => {
    const row = document.createElement("article");
    row.className = "transaction-item";

    const symbol = document.createElement("div");
    symbol.className = `transaction-symbol ${item.type}`;
    symbol.textContent = item.type === "income" ? "↗" : "↘";

    const info = document.createElement("div");
    info.className = "transaction-info";
    const title = document.createElement("strong");
    title.textContent = item.description;
    const meta = document.createElement("small");
    meta.textContent = `${item.category} · ${formatDate(item.date)}`;
    info.append(title, meta);

    const right = document.createElement("div");
    right.className = "transaction-right";
    const amount = document.createElement("span");
    amount.className = `transaction-amount ${item.type}`;
    amount.textContent = `${item.type === "income" ? "+" : "−"}${money(item.amount)}`;
    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.type = "button";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${item.description}`);
    remove.addEventListener("click", () => deleteTransaction(item.id));
    right.append(amount, remove);

    row.append(symbol, info, right);
    transactionList.appendChild(row);
  });
}

function updateCategorySummary() {
  const target = document.getElementById("categorySummary");
  const totals = {};
  transactions.filter((item) => item.type === "expense").forEach((item) => {
    totals[item.category] = (totals[item.category] || 0) + item.amount;
  });
  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  target.innerHTML = "";

  if (entries.length === 0) {
    const message = document.createElement("p");
    message.className = "muted";
    message.textContent = "Your category breakdown will appear when you add expenses.";
    target.appendChild(message);
    return;
  }

  const largest = entries[0][1];
  entries.forEach(([category, total]) => {
    const row = document.createElement("div");
    row.className = "category-row";
    const label = document.createElement("div");
    label.className = "category-label";
    const name = document.createElement("strong");
    name.textContent = category;
    const value = document.createElement("span");
    value.textContent = money(total);
    label.append(name, value);
    const track = document.createElement("div");
    track.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = `${(total / largest) * 100}%`;
    track.appendChild(fill);
    row.append(label, track);
    target.appendChild(row);
  });
}

function addTransaction(event) {
  event.preventDefault();
  document.getElementById("formFeedback").textContent = "";
  if (!validateForm()) return;

  const newTransaction = {
    id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    description: descriptionInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
    createdAt: Date.now()
  };

  transactions.push(newTransaction);
  saveTransactions();
  form.reset();
  dateInput.value = todayAsInputValue();
  clearErrors();
  renderAll();
  document.getElementById("formFeedback").textContent = "Transaction added successfully!";
}

function deleteTransaction(id) {
  transactions = transactions.filter((item) => item.id !== id);
  saveTransactions();
  renderAll();
}

function renderAll() {
  updateSummary();
  renderTransactions();
}

function exportCSV() {
  if (transactions.length === 0) {
    alert("There are no transactions to export yet.");
    return;
  }
  const columns = ["Description", "Amount", "Type", "Category", "Date"];
  const rows = transactions.map((item) => [
    item.description, item.amount, item.type, item.category, item.date
  ]);
  const csvCell = (value) => `"${String(value).replaceAll('"', '""')}"`;
  const csv = [columns, ...rows].map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "pennytrack-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
}

async function updateUsdBalance(balanceInRupees) {
  const output = document.getElementById("usdBalance");
  const status = document.getElementById("exchangeStatus");
  try {
    const response = await fetch("https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD");
    if (!response.ok) throw new Error("Exchange rate unavailable");
    const data = await response.json();
    const rate = data.rates.USD;
    output.textContent = `$${(balanceInRupees * rate).toFixed(2)} USD`;
    status.textContent = `Approximate balance · 1 INR = ${rate.toFixed(4)} USD`;
  } catch {
    output.textContent = "Unavailable";
    status.textContent = "Live exchange rate could not be loaded. Your INR balance is unaffected.";
  }
}

function setTheme(isDark) {
  document.body.classList.toggle("dark", isDark);
  document.getElementById("themeToggle").textContent = isDark ? "☀️" : "🌙";
  localStorage.setItem("pennyTrackDarkMode", String(isDark));
}

form.addEventListener("submit", addTransaction);
filterType.addEventListener("change", renderTransactions);
searchInput.addEventListener("input", renderTransactions);
document.getElementById("exportBtn").addEventListener("click", exportCSV);
document.getElementById("themeToggle").addEventListener("click", () => {
  setTheme(!document.body.classList.contains("dark"));
});

dateInput.value = todayAsInputValue();
document.getElementById("todayLabel").textContent = new Date().toLocaleDateString("en-IN", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
});
setTheme(localStorage.getItem("pennyTrackDarkMode") === "true");
renderAll();
