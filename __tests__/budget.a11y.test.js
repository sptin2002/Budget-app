function setBudgetAppDom() {
  document.body.innerHTML = `
    <div class="budget-container">
      <header>
        <h1 class="app-title"></h1>
        <div class="budget-header">
          <div class="balance"><div class="value"></div></div>
          <div class="income-total"></div>
          <div class="outcome-total"></div>
          <div class="chart"></div>
        </div>
      </header>
      <main class="budget-dashboard">
        <h2 class="dash-title"></h2>
        <div class="toggle" role="tablist">
          <button class="first-tab" type="button" role="tab" id="tab-expense" aria-selected="false" aria-controls="expense">Expenses</button>
          <button class="second-tab" type="button" role="tab" id="tab-income" aria-selected="false" aria-controls="income">Income</button>
          <button class="third-tab focus" type="button" role="tab" id="tab-all" aria-selected="true" aria-controls="all">All</button>
        </div>
        <div class="hide" id="expense" role="tabpanel" aria-labelledby="tab-expense">
          <ul class="list"></ul>
          <div class="input">
            <label class="sr-only" for="expense-title-input">Expense title</label>
            <input type="text" id="expense-title-input" />
            <label class="sr-only" for="expense-amount-input">Expense amount</label>
            <input type="number" id="expense-amount-input" />
            <button class="add-expense" type="button" aria-label="Add expense"></button>
          </div>
        </div>
        <div class="hide" id="income" role="tabpanel" aria-labelledby="tab-income">
          <ul class="list"></ul>
          <div class="input">
            <label class="sr-only" for="income-title-input">Income title</label>
            <input type="text" id="income-title-input" />
            <label class="sr-only" for="income-amount-input">Income amount</label>
            <input type="number" id="income-amount-input" />
            <button class="add-income" type="button" aria-label="Add income"></button>
          </div>
        </div>
        <div id="all" role="tabpanel" aria-labelledby="tab-all">
          <ul class="list"></ul>
        </div>
      </main>
    </div>
  `;
}

function click(element) {
  element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
}

describe("budget.js (a11y - F4)", () => {
  beforeEach(() => {
    jest.resetModules();
    localStorage.clear();
    setBudgetAppDom();
    global.updateChart = jest.fn();
    require("../budget.js");
  });

  // === Semantic structure ===

  test("tab controls are <button> elements with role='tab'", () => {
    [".first-tab", ".second-tab", ".third-tab"].forEach((sel) => {
      const el = document.querySelector(sel);
      expect(el.tagName).toBe("BUTTON");
      expect(el.getAttribute("role")).toBe("tab");
    });
  });

  test("tab buttons reference their panels via aria-controls", () => {
    expect(document.querySelector(".first-tab").getAttribute("aria-controls")).toBe("expense");
    expect(document.querySelector(".second-tab").getAttribute("aria-controls")).toBe("income");
    expect(document.querySelector(".third-tab").getAttribute("aria-controls")).toBe("all");
  });

  test("panels reference their tabs via aria-labelledby", () => {
    expect(document.getElementById("expense").getAttribute("aria-labelledby")).toBe("tab-expense");
    expect(document.getElementById("income").getAttribute("aria-labelledby")).toBe("tab-income");
    expect(document.getElementById("all").getAttribute("aria-labelledby")).toBe("tab-all");
  });

  test("add controls are <button> with descriptive aria-label", () => {
    const addExpense = document.querySelector(".add-expense");
    const addIncome = document.querySelector(".add-income");
    expect(addExpense.tagName).toBe("BUTTON");
    expect(addIncome.tagName).toBe("BUTTON");
    expect(addExpense.getAttribute("aria-label")).toBeTruthy();
    expect(addIncome.getAttribute("aria-label")).toBeTruthy();
  });

  test("each input has an associated <label>", () => {
    [
      "expense-title-input",
      "expense-amount-input",
      "income-title-input",
      "income-amount-input",
    ].forEach((id) => {
      const label = document.querySelector(`label[for="${id}"]`);
      expect(label).not.toBeNull();
      expect(label.textContent.trim()).toBeTruthy();
    });
  });

  // === ARIA state ===

  test("initial state: All tab is aria-selected=true, others false", () => {
    expect(document.querySelector(".first-tab").getAttribute("aria-selected")).toBe("false");
    expect(document.querySelector(".second-tab").getAttribute("aria-selected")).toBe("false");
    expect(document.querySelector(".third-tab").getAttribute("aria-selected")).toBe("true");
  });

  test("switching tabs flips aria-selected on all three buttons", () => {
    const firstTab = document.querySelector(".first-tab");
    const secondTab = document.querySelector(".second-tab");
    const thirdTab = document.querySelector(".third-tab");

    click(firstTab);
    expect(firstTab.getAttribute("aria-selected")).toBe("true");
    expect(secondTab.getAttribute("aria-selected")).toBe("false");
    expect(thirdTab.getAttribute("aria-selected")).toBe("false");

    click(secondTab);
    expect(firstTab.getAttribute("aria-selected")).toBe("false");
    expect(secondTab.getAttribute("aria-selected")).toBe("true");
    expect(thirdTab.getAttribute("aria-selected")).toBe("false");

    click(thirdTab);
    expect(firstTab.getAttribute("aria-selected")).toBe("false");
    expect(secondTab.getAttribute("aria-selected")).toBe("false");
    expect(thirdTab.getAttribute("aria-selected")).toBe("true");
  });

  // === Dynamic entry markup ===

  test("each entry row has a unique id and data-index", () => {
    const addEntry = (title, amount) => {
      document.getElementById("expense-title-input").value = title;
      document.getElementById("expense-amount-input").value = amount;
      click(document.querySelector(".add-expense"));
    };
    addEntry("A", "1");
    addEntry("B", "2");
    addEntry("C", "3");

    const items = document.querySelectorAll("#all .list li");
    expect(items).toHaveLength(3);

    const ids = Array.from(items).map((li) => li.id);
    expect(new Set(ids).size).toBe(3);
    expect(ids.every((id) => id.startsWith("entry-"))).toBe(true);

    items.forEach((li) => {
      expect(li.dataset.index).toBeTruthy();
    });
  });

  test("edit/delete are <button> with data-action and aria-label, no duplicate ids", () => {
    document.getElementById("income-title-input").value = "Salary";
    document.getElementById("income-amount-input").value = "100";
    click(document.querySelector(".add-income"));
    document.getElementById("income-title-input").value = "Bonus";
    document.getElementById("income-amount-input").value = "50";
    click(document.querySelector(".add-income"));

    const editButtons = document.querySelectorAll("#all .list .edit-btn");
    const deleteButtons = document.querySelectorAll("#all .list .delete-btn");
    expect(editButtons).toHaveLength(2);
    expect(deleteButtons).toHaveLength(2);

    editButtons.forEach((btn) => {
      expect(btn.tagName).toBe("BUTTON");
      expect(btn.dataset.action).toBe("edit");
      expect(btn.getAttribute("aria-label")).toBeTruthy();
    });
    deleteButtons.forEach((btn) => {
      expect(btn.tagName).toBe("BUTTON");
      expect(btn.dataset.action).toBe("delete");
      expect(btn.getAttribute("aria-label")).toBeTruthy();
    });

    expect(document.querySelectorAll('[id="edit"]')).toHaveLength(0);
    expect(document.querySelectorAll('[id="delete"]')).toHaveLength(0);
  });
});
