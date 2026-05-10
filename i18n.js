// Simple i18n module
(function (global) {
  const translations = {
    en: {
      appTitle: 'BudgetApp',
      balance: 'Balance',
      income: 'Income',
      outcome: 'Outcome',
      dashboard: 'Dashboard',
      tabExpenses: 'Expenses',
      tabIncome: 'Income',
      tabAll: 'All',
      placeholderTitle: 'title',
      placeholderAmount: '$0',
      entryTemplate: '{title} : {currency}{amount}',
      langLabel: 'Language',
      privacy: 'Privacy',
      privacyTitle: 'Privacy Policy',
      back: 'Back',
      lastUpdated: 'Last updated',
    },
    zh: {
      appTitle: '记账应用',
      balance: '余额',
      income: '收入',
      outcome: '支出',
      dashboard: '仪表板',
      tabExpenses: '支出',
      tabIncome: '收入',
      tabAll: '全部',
      placeholderTitle: '标题',
      placeholderAmount: '¥0',
      entryTemplate: '{title} : {currency}{amount}',
      langLabel: '语言',
      privacy: '隐私',
      privacyTitle: '隐私政策',
      back: '返回',
      lastUpdated: '最后更新',
    },
  };

  let current = localStorage.getItem('lang') || 'en';

  function t(key) {
    const dict = translations[current] || translations.en;
    return dict[key] || key;
  }

  function setLanguage(lang) {
    if (!translations[lang]) return;
    current = lang;
    localStorage.setItem('lang', lang);
    translatePage();
  }

  function translatePage() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });
    // update currency smalls
    document.querySelectorAll('[data-i18n-currency]').forEach((el) => {
      el.textContent = t('currency');
    });
    // sync language select
    const sel = document.getElementById('language-select');
    if (sel) sel.value = current;
  }

  // attach select listener
  document.addEventListener('DOMContentLoaded', () => {
    const sel = document.getElementById('language-select');
    if (sel) {
      sel.value = current;
      sel.addEventListener('change', (e) => setLanguage(e.target.value));
    }
    translatePage();
  });

  global.i18n = { t, setLanguage, translatePage };
  // expose short alias
  global.t = t;
})(window);
