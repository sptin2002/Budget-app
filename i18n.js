// Simple i18n module
(function (global) {
  const translations = {
    en: {
      appTitle: "BudgetApp",
      balance: "Balance",
      income: "Income",
      outcome: "Expenses",
      dashboard: "Dashboard",
      tabExpenses: "Expenses",
      tabIncome: "Income",
      tabAll: "All",
      placeholderTitle: "title",
      placeholderAmount: "$0",
      entryTemplate: "{title} : {currency}{amount}",
      langLabel: "Language",
      addExpense: "Add expense",
      addIncome: "Add income",
      labelExpenseTitle: "Expense title",
      labelExpenseAmount: "Expense amount",
      labelIncomeTitle: "Income title",
      labelIncomeAmount: "Income amount",
      editEntry: "Edit entry",
      deleteEntry: "Delete entry",
      privacy: "Privacy",
      privacyTitle: "Privacy Policy",
      back: "Back",
      lastUpdated: "Last updated",
    },
    zh: {
      appTitle: "记账应用",
      balance: "余额",
      income: "收入",
      outcome: "支出",
      dashboard: "仪表板",
      tabExpenses: "支出",
      tabIncome: "收入",
      tabAll: "全部",
      placeholderTitle: "标题",
      placeholderAmount: "¥0",
      entryTemplate: "{title} : {currency}{amount}",
      langLabel: "语言",
      addExpense: "添加支出",
      addIncome: "添加收入",
      labelExpenseTitle: "支出标题",
      labelExpenseAmount: "支出金额",
      labelIncomeTitle: "收入标题",
      labelIncomeAmount: "收入金额",
      editEntry: "编辑条目",
      deleteEntry: "删除条目",
      privacy: "隐私",
      privacyTitle: "隐私政策",
      back: "返回",
      lastUpdated: "最后更新",
    },
  };

  let current = localStorage.getItem("lang") || "en";

  function t(key) {
    const dict = translations[current] || translations.en;
    return dict[key] || key;
  }

  function setLanguage(lang) {
    if (!translations[lang]) return;
    current = lang;
    localStorage.setItem("lang", lang);
    translatePage();
  }

  function translatePage() {
    document.documentElement.lang = current;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      el.textContent = t(key);
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      el.setAttribute("placeholder", t(key));
    });
    document.querySelectorAll("[data-i18n-aria-label]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria-label");
      el.setAttribute("aria-label", t(key));
    });
    document.querySelectorAll("[data-i18n-currency]").forEach((el) => {
      el.textContent = t("currency");
    });
    const sel = document.getElementById("language-select");
    if (sel) sel.value = current;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const sel = document.getElementById("language-select");
    if (sel) {
      sel.value = current;
      sel.addEventListener("change", (e) => setLanguage(e.target.value));
    }
    translatePage();
  });

  global.i18n = { t, setLanguage, translatePage };
  global.t = t;
})(window);
