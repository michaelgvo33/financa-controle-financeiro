/* Finança — aplicação demonstrativa de controle financeiro pessoal.
   Dados armazenados apenas no navegador atual (localStorage). */
(() => {
  "use strict";

  const STORAGE_KEY = "financa-transactions-v2";
  const LEGACY_STORAGE_KEY = "financa-transactions-v1";
  const THEME_KEY = "financa-theme";
  const CATEGORIES = {
    income: ["Salário", "Freelance", "Investimentos", "Vendas", "Reembolso", "Outros"],
    expense: ["Moradia", "Alimentação", "Transporte", "Saúde", "Educação", "Lazer", "Contas", "Compras", "Assinaturas", "Outros"]
  };
  const CATEGORY_ICONS = {
    "Salário": "bi-briefcase", "Freelance": "bi-laptop", "Investimentos": "bi-graph-up-arrow", "Vendas": "bi-bag",
    "Reembolso": "bi-arrow-counterclockwise", "Moradia": "bi-house", "Alimentação": "bi-basket2", "Transporte": "bi-car-front",
    "Saúde": "bi-heart-pulse", "Educação": "bi-mortarboard", "Lazer": "bi-controller", "Contas": "bi-receipt",
    "Compras": "bi-cart3", "Assinaturas": "bi-repeat", "Outros": "bi-three-dots"
  };
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const form = $("#transactionForm");
  const transactionModalElement = $("#transactionModal");
  const transactionModal = bootstrap.Modal.getOrCreateInstance(transactionModalElement);
  const list = $("#transactionList");
  const monthFilter = $("#monthFilter");
  const searchInput = $("#searchTransactions");
  const typeFilter = $("#typeFilter");
  const categoryFilter = $("#categoryFilter");
  const categorySelect = $("#category");
  const feedback = $("#formMessage");
  const saveButton = $("#saveButton");
  const showAllButton = $("#showAllButton");
  const toastElement = $("#appToast");
  const toast = bootstrap.Toast.getOrCreateInstance(toastElement, { delay: 3200 });

  let transactions = loadTransactions();
  let showAll = false;
  let toastTimer = null;

  function localDateString(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function isValidDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T12:00:00`);
    return !Number.isNaN(parsed.getTime()) && localDateString(parsed) === value;
  }

  function normalizeTransaction(item) {
    if (!item || typeof item !== "object") return null;
    const type = item.type === "income" || item.type === "expense" ? item.type : null;
    const amount = Number(item.amount);
    const description = String(item.description ?? "").trim().slice(0, 70);
    const category = String(item.category ?? "").trim().slice(0, 40);
    const date = String(item.date ?? "");
    if (!type || !Number.isFinite(amount) || amount <= 0 || !description || !category || !isValidDate(date)) return null;
    return {
      id: String(item.id || createId()),
      type,
      amount: Math.round((amount + Number.EPSILON) * 100) / 100,
      description,
      category,
      date,
      notes: String(item.notes ?? "").trim().slice(0, 180),
      createdAt: Number.isFinite(Number(item.createdAt)) ? Number(item.createdAt) : Date.now()
    };
  }

  function loadTransactions() {
    try {
      const current = localStorage.getItem(STORAGE_KEY);
      const legacy = current === null ? localStorage.getItem(LEGACY_STORAGE_KEY) : null;
      const raw = current ?? legacy ?? "[]";
      const parsed = JSON.parse(raw);
      const normalized = Array.isArray(parsed) ? parsed.map(normalizeTransaction).filter(Boolean) : [];
      if (current === null && legacy !== null) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      }
      return normalized;
    } catch (error) {
      console.error("Não foi possível ler os dados salvos:", error);
      return [];
    }
  }

  function persistTransactions(nextTransactions = transactions) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextTransactions));
      return true;
    } catch (error) {
      console.error("Não foi possível salvar os dados:", error);
      showToast("Não foi possível salvar. Verifique o espaço disponível no navegador.", "warning");
      return false;
    }
  }

  function currency(value) {
    return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(value) || 0);
  }

  function dateLabel(value) {
    if (!isValidDate(value)) return "—";
    return new Date(`${value}T12:00:00`).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }).replace(" de ", " ").replace(".", "");
  }

  function createId() {
    return window.crypto?.randomUUID ? window.crypto.randomUUID() : `tx-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" })[char]);
  }

  function showToast(message, type = "success") {
    const messageElement = $("#toastMessage");
    const symbol = $(".toast-symbol i", toastElement);
    messageElement.textContent = message;
    symbol.className = type === "warning" ? "bi bi-exclamation-circle" : type === "danger" ? "bi bi-x-circle" : "bi bi-check2-circle";
    symbol.parentElement.style.color = type === "warning" ? "#d99a3c" : type === "danger" ? "#d66b60" : "var(--income)";
    window.clearTimeout(toastTimer);
    toast.show();
  }

  function currentPeriodTransactions() {
    const month = monthFilter.value;
    return transactions.filter(item => !month || item.date.startsWith(month));
  }

  function visibleTransactions() {
    const query = searchInput.value.trim().toLocaleLowerCase("pt-BR");
    const type = typeFilter.value;
    const category = categoryFilter.value;
    return currentPeriodTransactions()
      .filter(item => type === "all" || item.type === type)
      .filter(item => category === "all" || item.category === category)
      .filter(item => !query || `${item.description} ${item.category} ${item.notes}`.toLocaleLowerCase("pt-BR").includes(query))
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
  }

  function updateDashboard() {
    const current = currentPeriodTransactions();
    const income = current.filter(item => item.type === "income").reduce((sum, item) => sum + item.amount, 0);
    const expenses = current.filter(item => item.type === "expense").reduce((sum, item) => sum + item.amount, 0);
    const balance = income - expenses;
    const savings = income > 0 ? (balance / income) * 100 : null;

    $("#balanceValue").textContent = currency(balance);
    $("#incomeValue").textContent = currency(income);
    $("#expenseValue").textContent = currency(expenses);
    $("#balanceCaption").textContent = balance < 0 ? "As despesas superaram as receitas" : "Receitas menos despesas";
    $("#balanceStatus").textContent = balance < 0 ? "Saldo negativo" : balance > 0 ? "Saldo positivo" : "Equilibrado";
    $("#balanceStatus").classList.toggle("negative", balance < 0);
    $("#savingsValue").textContent = savings === null ? "—" : `${savings.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
    $("#savingsCaption").textContent = savings === null ? "Aguardando receitas" : savings >= 20 ? "Boa margem de economia" : savings >= 0 ? "Acompanhe seu resultado" : "Atenção ao orçamento";
    $("#transactionSubtitle").textContent = monthFilter.value ? `Movimentações de ${formatMonth(monthFilter.value)}` : "Todas as movimentações registradas";

    refreshCategoryFilter();
    renderTransactions(visibleTransactions());
    renderCategorySummary(current);
    renderFlowChart();
    $("#resultCount").textContent = `${visibleTransactions().length} ${visibleTransactions().length === 1 ? "transação" : "transações"}`;
    $("#allPeriodButton").classList.toggle("active-filter", !monthFilter.value);
    $("#sampleDataButton").hidden = transactions.length > 0;
  }

  function formatMonth(value) {
    const [year, month] = value.split("-").map(Number);
    return new Date(year, month - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }

  function refreshCategoryFilter() {
    const selected = categoryFilter.value;
    const categories = [...new Set(currentPeriodTransactions().map(item => item.category))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    categoryFilter.innerHTML = '<option value="all">Todas as categorias</option>' + categories.map(name => `<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join("");
    categoryFilter.value = categories.includes(selected) ? selected : "all";
  }

  function renderTransactions(items) {
    const visible = showAll ? items : items.slice(0, 7);
    showAllButton.hidden = items.length <= 7;
    showAllButton.innerHTML = showAll ? 'Mostrar menos <i class="bi bi-arrow-up-short"></i>' : 'Mostrar todas <i class="bi bi-arrow-down-short"></i>';
    if (!visible.length) {
      const hasAny = currentPeriodTransactions().length > 0;
      list.innerHTML = `<tr><td colspan="6" class="empty-cell"><i class="bi bi-inbox"></i>${hasAny ? "Nenhuma transação corresponde aos filtros aplicados." : "Nenhuma transação neste período. Clique em Nova transação para começar."}</td></tr>`;
      return;
    }
    list.innerHTML = visible.map(item => {
      const categoryIcon = CATEGORY_ICONS[item.category] || "bi-tag";
      const sign = item.type === "income" ? "+" : "−";
      const amountClass = item.type === "income" ? "amount-income" : "amount-expense";
      return `<tr>
        <td><span>${escapeHTML(item.description)}</span>${item.notes ? `<small class="transaction-note">${escapeHTML(item.notes)}</small>` : ""}</td>
        <td><span class="category-badge"><i class="bi ${categoryIcon}"></i>${escapeHTML(item.category)}</span></td>
        <td>${dateLabel(item.date)}</td>
        <td><span class="type-badge ${item.type}">${item.type === "income" ? "Receita" : "Despesa"}</span></td>
        <td class="text-end ${amountClass}">${sign} ${currency(item.amount)}</td>
        <td><div class="row-actions">
          <button type="button" data-action="edit" data-id="${escapeHTML(item.id)}" aria-label="Editar ${escapeHTML(item.description)}" title="Editar"><i class="bi bi-pencil"></i></button>
          <button type="button" class="delete-action" data-action="delete" data-id="${escapeHTML(item.id)}" aria-label="Excluir ${escapeHTML(item.description)}" title="Excluir"><i class="bi bi-trash3"></i></button>
        </div></td>
      </tr>`;
    }).join("");
  }

  function renderCategorySummary(items) {
    const container = $("#categorySummary");
    const expenses = items.filter(item => item.type === "expense");
    const totals = new Map();
    expenses.forEach(item => totals.set(item.category, (totals.get(item.category) || 0) + item.amount));
    const categories = [...totals.entries()].sort((a, b) => b[1] - a[1]);
    const total = categories.reduce((sum, [, value]) => sum + value, 0);
    if (!categories.length || total <= 0) {
      container.innerHTML = '<div class="empty-insight"><i class="bi bi-bar-chart-line"></i><p>Adicione despesas para visualizar a distribuição por categoria.</p></div>';
      return;
    }
    container.innerHTML = categories.slice(0, 5).map(([name, value]) => {
      const percent = (value / total) * 100;
      return `<div class="category-row"><div class="category-meta"><span class="category-name">${escapeHTML(name)}</span><span>${percent.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%</span></div><strong class="category-value">${currency(value)}</strong><div class="category-track"><div class="category-fill" style="width:${percent.toFixed(2)}%"></div></div></div>`;
    }).join("");
  }

  function renderFlowChart() {
    const chart = $("#flowChart");
    const months = [];
    const now = new Date();
    for (let offset = 5; offset >= 0; offset -= 1) {
      const date = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      months.push({ key, label: date.toLocaleDateString("pt-BR", { month: "short" }).replace(".", ""), income: 0, expense: 0 });
    }
    const lookup = new Map(months.map(month => [month.key, month]));
    transactions.forEach(item => {
      const bucket = lookup.get(item.date.slice(0, 7));
      if (bucket) bucket[item.type] += item.amount;
    });
    const max = Math.max(1, ...months.flatMap(month => [month.income, month.expense]));
    chart.innerHTML = months.map(month => {
      const incomeHeight = month.income > 0 ? Math.max(5, month.income / max * 130) : 3;
      const expenseHeight = month.expense > 0 ? Math.max(5, month.expense / max * 130) : 3;
      return `<div class="chart-group" aria-label="${month.label}: receitas ${currency(month.income)}, despesas ${currency(month.expense)}"><div class="bars"><div class="bar income" style="height:${incomeHeight.toFixed(1)}px" title="Receitas: ${currency(month.income)}"></div><div class="bar expense" style="height:${expenseHeight.toFixed(1)}px" title="Despesas: ${currency(month.expense)}"></div></div><span class="chart-label">${month.label}</span></div>`;
    }).join("");
  }

  function updateCategoryOptions(selected = "") {
    const type = $('input[name="type"]:checked').value;
    categorySelect.innerHTML = '<option value="">Selecione uma categoria</option>' + CATEGORIES[type].map(category => `<option value="${escapeHTML(category)}">${escapeHTML(category)}</option>`).join("");
    if (CATEGORIES[type].includes(selected)) categorySelect.value = selected;
  }

  function resetForm() {
    form.reset();
    $("#transactionId").value = "";
    $('input[name="type"][value="income"]').checked = true;
    $("#date").value = localDateString();
    $("#transactionModalTitle").textContent = "Nova transação";
    saveButton.innerHTML = '<i class="bi bi-check2"></i> Salvar transação';
    feedback.textContent = "";
    form.classList.remove("was-validated");
    updateCategoryOptions();
  }

  function openEditModal(item) {
    resetForm();
    $("#transactionId").value = item.id;
    $("#description").value = item.description;
    $("#amount").value = item.amount.toFixed(2);
    $("#date").value = item.date;
    $("#notes").value = item.notes || "";
    $(`input[name="type"][value="${item.type}"]`).checked = true;
    updateCategoryOptions(item.category);
    $("#transactionModalTitle").textContent = "Editar transação";
    saveButton.innerHTML = '<i class="bi bi-check2"></i> Salvar alterações';
    transactionModal.show();
    window.setTimeout(() => $("#description").focus(), 250);
  }

  function saveTransaction(event) {
    event.preventDefault();
    form.classList.add("was-validated");
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    const id = $("#transactionId").value;
    const type = $('input[name="type"]:checked').value;
    const amount = Number($("#amount").value);
    const description = $("#description").value.trim();
    const date = $("#date").value;
    const category = categorySelect.value;
    const notes = $("#notes").value.trim();
    if (!description || !Number.isFinite(amount) || amount <= 0 || !isValidDate(date) || !CATEGORIES[type].includes(category)) {
      showToast("Confira os campos e tente novamente.", "warning");
      return;
    }
    const existing = id ? transactions.find(item => item.id === id) : null;
    const transaction = normalizeTransaction({ id: id || createId(), type, amount, description, date, category, notes, createdAt: existing?.createdAt || Date.now() });
    if (!transaction) {
      showToast("Não foi possível validar essa transação.", "warning");
      return;
    }
    const next = id ? transactions.map(item => item.id === id ? transaction : item) : [...transactions, transaction];
    if (!persistTransactions(next)) return;
    transactions = next;
    transactionModal.hide();
    resetForm();
    updateDashboard();
    showToast(id ? "Transação atualizada com sucesso." : "Transação adicionada com sucesso.");
  }

  function handleTableAction(event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const item = transactions.find(transaction => transaction.id === button.dataset.id);
    if (!item) return;
    if (button.dataset.action === "edit") {
      openEditModal(item);
      return;
    }
    if (button.dataset.action === "delete") {
      if (!window.confirm(`Deseja excluir a transação “${item.description}”?`)) return;
      const next = transactions.filter(transaction => transaction.id !== item.id);
      if (!persistTransactions(next)) return;
      transactions = next;
      updateDashboard();
      showToast("Transação excluída.");
    }
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1200);
  }

  function exportCSV() {
    if (!transactions.length) {
      showToast("Ainda não há transações para exportar.", "warning");
      return;
    }
    const headers = ["ID", "Tipo", "Descrição", "Categoria", "Data", "Valor", "Observações"];
    const rows = transactions.slice().sort((a, b) => a.date.localeCompare(b.date)).map(item => [item.id, item.type === "income" ? "Receita" : "Despesa", item.description, item.category, item.date, item.amount.toFixed(2).replace(".", ","), item.notes || ""]);
    const safeCell = value => {
      const text = String(value);
      const protectedText = /^[=+\-@\t\r]/.test(text) ? `\'${text}` : text;
      return `"${protectedText.replace(/"/g, '""')}"`;
    };
    const csv = [headers, ...rows].map(row => row.map(safeCell).join(";")).join("\r\n");
    downloadFile(`financa-transacoes-${localDateString()}.csv`, `\uFEFF${csv}`, "text/csv;charset=utf-8");
    showToast("Arquivo CSV exportado.");
  }

  function exportBackup() {
    const backup = { app: "Finança", version: 2, exportedAt: new Date().toISOString(), transactions };
    downloadFile(`financa-backup-${localDateString()}.json`, JSON.stringify(backup, null, 2), "application/json;charset=utf-8");
    showToast("Backup preparado para download.");
  }

  async function restoreBackup(file) {
    try {
      const parsed = JSON.parse(await file.text());
      const source = Array.isArray(parsed) ? parsed : parsed?.transactions;
      if (!Array.isArray(source)) throw new Error("Formato de arquivo inválido.");
      const restored = source.map(normalizeTransaction).filter(Boolean);
      if (source.length > 0 && restored.length === 0) throw new Error("Nenhuma transação válida foi encontrada.");
      if (!window.confirm(`O backup contém ${restored.length} transações válidas. Deseja substituir os dados atuais?`)) return;
      if (!persistTransactions(restored)) return;
      transactions = restored;
      showAll = false;
      updateDashboard();
      showToast("Backup restaurado com sucesso.");
    } catch (error) {
      console.error(error);
      showToast("Não foi possível restaurar esse arquivo. Confira se é um backup válido.", "danger");
    } finally {
      $("#restoreFileInput").value = "";
    }
  }

  function loadDemoData() {
    if (transactions.length && !window.confirm("Já existem dados salvos. Deseja acrescentar transações de exemplo?")) return;
    const today = new Date();
    const day = (offset) => localDateString(new Date(today.getFullYear(), today.getMonth(), Math.max(1, today.getDate() - offset)));
    const samples = [
      { type: "income", description: "Salário", category: "Salário", amount: 3800, date: day(1), notes: "Exemplo demonstrativo" },
      { type: "income", description: "Projeto freelancer", category: "Freelance", amount: 650, date: day(5), notes: "Exemplo demonstrativo" },
      { type: "expense", description: "Aluguel", category: "Moradia", amount: 1250, date: day(2), notes: "Exemplo demonstrativo" },
      { type: "expense", description: "Mercado", category: "Alimentação", amount: 438.7, date: day(4), notes: "Exemplo demonstrativo" },
      { type: "expense", description: "Transporte", category: "Transporte", amount: 185.5, date: day(7), notes: "Exemplo demonstrativo" },
      { type: "expense", description: "Internet e telefone", category: "Contas", amount: 129.9, date: day(9), notes: "Exemplo demonstrativo" }
    ].map(item => normalizeTransaction({ ...item, id: createId(), createdAt: Date.now() + Math.random() }));
    const next = [...transactions, ...samples];
    if (!persistTransactions(next)) return;
    transactions = next;
    monthFilter.value = localDateString().slice(0, 7);
    updateDashboard();
    showToast("Transações de exemplo adicionadas. Você pode editá-las ou excluí-las.");
  }

  function clearAllData() {
    if (!transactions.length) {
      showToast("Não há dados para apagar.", "warning");
      return;
    }
    const confirmed = window.confirm("Isso excluirá todas as transações salvas neste navegador. Essa ação não pode ser desfeita. Deseja continuar?");
    if (!confirmed) return;
    if (!persistTransactions([])) return;
    transactions = [];
    showAll = false;
    searchInput.value = "";
    typeFilter.value = "all";
    categoryFilter.value = "all";
    updateDashboard();
    showToast("Todos os dados foram removidos deste navegador.");
  }

  function applyTheme(theme) {
    if (theme === "dark") {
      document.body.dataset.theme = "dark";
      $("#themeToggle").innerHTML = '<i class="bi bi-sun"></i>';
      $("#themeToggle").setAttribute("aria-label", "Ativar tema claro");
    } else {
      delete document.body.dataset.theme;
      $("#themeToggle").innerHTML = '<i class="bi bi-moon-stars"></i>';
      $("#themeToggle").setAttribute("aria-label", "Ativar tema escuro");
    }
    try { localStorage.setItem(THEME_KEY, theme); } catch (error) { console.warn("Tema não pôde ser salvo.", error); }
  }

  function init() {
    monthFilter.value = localDateString().slice(0, 7);
    $("#date").value = localDateString();
    $("#year").textContent = new Date().getFullYear();
    $("#todayLabel").textContent = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "long" }).format(new Date()).toLocaleUpperCase("pt-BR");
    updateCategoryOptions();
    try { applyTheme(localStorage.getItem(THEME_KEY) || "light"); } catch { applyTheme("light"); }
    updateDashboard();

    form.addEventListener("submit", saveTransaction);
    form.addEventListener("change", event => {
      if (event.target.name === "type") updateCategoryOptions();
    });
    transactionModalElement.addEventListener("hidden.bs.modal", resetForm);
    list.addEventListener("click", handleTableAction);
    monthFilter.addEventListener("change", () => { showAll = false; updateDashboard(); });
    $("#allPeriodButton").addEventListener("click", () => { monthFilter.value = ""; showAll = false; updateDashboard(); });
    [searchInput, typeFilter, categoryFilter].forEach(element => element.addEventListener(element === searchInput ? "input" : "change", () => {
      showAll = false;
      renderTransactions(visibleTransactions());
      $("#resultCount").textContent = `${visibleTransactions().length} ${visibleTransactions().length === 1 ? "transação" : "transações"}`;
    }));
    showAllButton.addEventListener("click", () => {
      showAll = !showAll;
      renderTransactions(visibleTransactions());
    });
    $("#exportCsvButton").addEventListener("click", exportCSV);
    $("#backupButton").addEventListener("click", exportBackup);
    $("#restoreButton").addEventListener("click", () => $("#restoreFileInput").click());
    $("#restoreFileInput").addEventListener("change", event => {
      const file = event.target.files?.[0];
      if (file) restoreBackup(file);
    });
    $("#clearDataButton").addEventListener("click", clearAllData);
    $("#themeToggle").addEventListener("click", () => applyTheme(document.body.dataset.theme === "dark" ? "light" : "dark"));
    $$("[data-bs-target='#transactionModal']").forEach(button => button.addEventListener("click", () => resetForm()));

    $("#sampleDataButton").addEventListener("click", loadDemoData);
  }

  init();
})();