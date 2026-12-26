
import { useEffect, useMemo, useState } from "react";
import "./App.css";

type Transaction = {
  id: number;
  merchant: string;
  category: string;
  amount: number;
  date: string;
};

const initialTransactions: Transaction[] = [
  { id: 1, merchant: "Swiggy", category: "Food", amount: 450, date: "Today" },
  { id: 2, merchant: "Amazon", category: "Shopping", amount: 1299, date: "Today" },
  { id: 3, merchant: "Uber", category: "Transport", amount: 280, date: "Yesterday" },
  { id: 4, merchant: "Netflix", category: "Entertainment", amount: 649, date: "Yesterday" },
];

const navItems = [
  ["⌂", "Dashboard"],
  ["▤", "Plan"],
  ["↗", "Finances"],
  ["◷", "Transactions"],
  ["◎", "Goals"],
  ["▥", "Insights"],
  ["▧", "Documents"],
];

const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

function App() {
  const [page, setPage] = useState("Dashboard");
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
  try {
    const savedTransactions = localStorage.getItem("finora_transactions");

    return savedTransactions
      ? JSON.parse(savedTransactions)
      : initialTransactions;
  } catch {
    return initialTransactions;
  }
});
  const [showForm, setShowForm] = useState(false);
  const [merchant, setMerchant] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiConfidence, setAiConfidence] = useState<number | null>(null);
  const [budget, setBudget] = useState(() => {
  const savedBudget = localStorage.getItem("finora_budget");
  return savedBudget ? Number(savedBudget) : 15000;
});
  const [showBudget, setShowBudget] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(10);
  
useEffect(() => {
  localStorage.setItem(
    "finora_transactions",
    JSON.stringify(transactions)
  );
}, [transactions]);
useEffect(() => {
  localStorage.setItem("finora_budget", String(budget));
}, [budget]);
  const totalSpent = useMemo(
    () => transactions.reduce((sum, item) => sum + item.amount, 0),
    [transactions]
  );

  const remaining = budget - totalSpent;
  const percent = Math.min((totalSpent / budget) * 100, 100);
  async function suggestCategory() {
  if (!merchant.trim()) {
    setAiMessage("Please enter a merchant name first.");
    return;
  }

  setAiLoading(true);
  setAiMessage("");
  setAiConfidence(null);

  try {
    const response = await fetch(
      "/predict",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          description: merchant,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("AI prediction request failed.");
    }

    const result = await response.json();

    setCategory(result.predicted_category);
    setAiConfidence(result.confidence);
    setAiMessage(
      `AI suggests: ${result.predicted_category}`
    );
  } catch (error) {
    console.error(error);
    setAiMessage("AI prediction unavailable. Please try again.");
  } finally {
    setAiLoading(false);
  }
}


  function addTransaction(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!merchant.trim() || Number(amount) <= 0) return;

    setTransactions((old) => [
      {
        id: Date.now(),
        merchant,
        category,
        amount: Number(amount),
        date: "Today",
      },
      ...old,
    ]);
    setMerchant("");
    setAmount("");
    setShowForm(false);
  }

  const calendarDays = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div className="finora">
      <aside className="sidebar">
        <div className="brand-mark">
          <span>F</span>
          <small>✧</small>
        </div>

        <nav>
          {navItems.map(([symbol, label]) => (
            <button
              key={label}
              className={`nav-button ${page === label ? "selected" : ""}`}
              onClick={() => setPage(label)}
              title={label}
            >
              <span className="nav-symbol">{symbol}</span>
              <small>{label}</small>
            </button>
          ))}
        </nav>

        <button className="side-settings" onClick={() => setPage("Settings")}>
          ⚙
        </button>
      </aside>

      <main className="workspace">
        <header className="topline">
          <div className="top-brand">FINORA <span>✧</span></div>
          <div className="greeting">✧ &nbsp; GOOD MORNING, LET'S PLAN YOUR MONEY</div>
          <div className="top-right">
            <span>27 NOVEMBER, 2026</span>
            <button className="profile-button" onClick={() => setPage("Settings")}>S</button>
          </div>
        </header>

        {page === "Dashboard" ? (
          <>
            <section className="hero-grid">
              <div className="hero-copy">
                <p className="eyebrow">YOUR PERSONAL FINANCE SPACE</p>
                <h1>Financial<br />Clarity.</h1>
                <p className="hero-subtitle">A calmer way to understand your money, build better habits and plan what comes next.</p>
                <button className="outline-button" onClick={() => setPage("Plan")}>EXPLORE YOUR PLAN ↗</button>
              </div>

              <div className="net-worth-card">
                <div className="card-topline">
                  <span>MONTHLY FINANCIAL OVERVIEW</span>
                  <span>✧</span>
                </div>
                <p className="net-label">TOTAL SPENDING</p>
                <h2>{money(totalSpent)}</h2>
                <p className="net-caption">Tracked expenses this month</p>

                <div className="chart-area">
                  <svg viewBox="0 0 600 180" preserveAspectRatio="none" role="img" aria-label="Illustrative monthly spending trend">
                    <path d="M0 145 C65 135 70 100 130 115 S210 135 260 85 S340 95 390 70 S470 88 510 30 S560 45 600 12 L600 180 L0 180 Z" className="chart-fill" />
                    <path d="M0 145 C65 135 70 100 130 115 S210 135 260 85 S340 95 390 70 S470 88 510 30 S560 45 600 12" className="chart-line" />
                    <circle cx="510" cy="30" r="5" className="chart-point" />
                  </svg>
                </div>

                <div className="chart-periods">
                  {["1W", "1M", "3M", "6M", "1Y", "ALL"].map((item, i) => (
                    <button className={i === 1 ? "period-active" : ""} key={item}>{item}</button>
                  ))}
                </div>
              </div>
            </section>

            <section className="section-heading">
              <div>
                <p className="eyebrow">A SNAPSHOT OF YOUR MONEY</p>
                <h2>Financial overview</h2>
              </div>
              <span>THIS MONTH &nbsp;⌄</span>
            </section>

            <section className="summary-grid">
              <article className="summary-card">
                <div className="summary-top"><span>MONTHLY BUDGET</span><b>◉</b></div>
                <strong>{money(budget)}</strong>
                <small>Your planned spending limit</small>
              </article>
              <article className="summary-card">
                <div className="summary-top"><span>TOTAL EXPENSES</span><b>↗</b></div>
                <strong>{money(totalSpent)}</strong>
                <small>Based on recorded transactions</small>
              </article>
              <article className="summary-card">
                <div className="summary-top"><span>REMAINING</span><b>◈</b></div>
                <strong>{money(remaining)}</strong>
                <small>{remaining >= 0 ? "Available budget" : "Above your budget"}</small>
              </article>
              <article className="summary-card">
                <div className="summary-top"><span>TRANSACTIONS</span><b>⌁</b></div>
                <strong>{transactions.length}</strong>
                <small>Recorded this month</small>
              </article>
            </section>

            <section className="middle-grid">
              <article className="panel priorities-panel">
                <div className="panel-title">
                  <div><p className="eyebrow">YOUR FINANCIAL ROUTINE</p><h3>Monthly priorities</h3></div>
                  <button onClick={() => setPage("Plan")}>VIEW PLAN ↗</button>
                </div>
                <div className="priority-item">
                  <span className="priority-number">01</span>
                  <div><strong>Stay within your budget</strong><small>Keep monthly expenses below {money(budget)}</small></div>
                  <span className="priority-mark">✧</span>
                </div>
                <div className="priority-item">
                  <span className="priority-number">02</span>
                  <div><strong>Review your spending</strong><small>Understand where your money goes</small></div>
                  <span className="priority-mark">✧</span>
                </div>
                <div className="priority-item">
                  <span className="priority-number">03</span>
                  <div><strong>Build a savings habit</strong><small>Set aside money for future goals</small></div>
                  <span className="priority-mark">✧</span>
                </div>
              </article>

              <article className="panel calendar-panel">
                <div className="panel-title">
                  <div><p className="eyebrow">YOUR MONTH AT A GLANCE</p><h3>Monthly calendar</h3></div>
                  <div className="calendar-controls">
                    <button onClick={() => setSelectedMonth((m) => (m + 11) % 12)}>‹</button>
                    <button onClick={() => setSelectedMonth((m) => (m + 1) % 12)}>›</button>
                  </div>
                </div>
                <div className="calendar-month">{["JANUARY","FEBRUARY","MARCH","APRIL","MAY","JUNE","JULY","AUGUST","SEPTEMBER","OCTOBER","NOVEMBER","DECEMBER"][selectedMonth]} 2026</div>
                <div className="calendar-grid">
                  {["S","M","T","W","T","F","S"].map((d, i) => <span className="weekday" key={i}>{d}</span>)}
                  {calendarDays.map((day) => (
                    <button key={day} className={day === 27 && selectedMonth === 10 ? "today" : ""}>{day}</button>
                  ))}
                </div>
              </article>
            </section>

            <section className="quick-actions">
              <span className="eyebrow">QUICK ACTIONS</span>
              <button onClick={() => setShowForm(true)}><b>＋</b> Add expense <span>→</span></button>
              <button onClick={() => setShowBudget(true)}><b>◫</b> Set budget <span>→</span></button>
              <button onClick={() => setPage("Transactions")}><b>⇄</b> View transactions <span>→</span></button>
              <button onClick={() => setPage("Documents")}><b>▧</b> Upload receipt <span>→</span></button>
            </section>

            <section className="panel recent-panel">
              <div className="panel-title">
                <div><p className="eyebrow">YOUR RECENT ACTIVITY</p><h3>Recent transactions</h3></div>
                <button onClick={() => setPage("Transactions")}>VIEW ALL ↗</button>
              </div>
              {transactions.slice(0, 4).map((item) => (
                <div className="transaction-row" key={item.id}>
                  <div className="transaction-icon">✧</div>
                  <div className="transaction-name"><strong>{item.merchant}</strong><small>{item.category} · {item.date}</small></div>
                  <strong className="transaction-amount">− {money(item.amount)}</strong>
                </div>
              ))}
            </section>
          </>
        ) : page === "Transactions" ? (
          <section className="page-content panel">
            <p className="eyebrow">YOUR MONEY, IN ONE PLACE</p>
            <h1>Transactions.</h1>
            <p className="page-description">Review the expenses recorded in your Finora account.</p>
            <button className="solid-button" onClick={() => setShowForm(true)}>＋ ADD EXPENSE</button>
            {transactions.map((item) => (
              <div className="transaction-row" key={item.id}>
                <div className="transaction-icon">✧</div>
                <div className="transaction-name"><strong>{item.merchant}</strong><small>{item.category} · {item.date}</small></div>
                <strong className="transaction-amount">− {money(item.amount)}</strong>
              </div>
            ))}
          </section>
        ) : (
          <section className="page-content panel">
            <p className="eyebrow">FINORA PERSONAL FINANCE</p>
            <h1>{page}.</h1>
            <p className="page-description">This section is part of the Finora prototype. Explore your financial dashboard or use the quick actions to manage your money.</p>
            {page === "Plan" && <button className="solid-button" onClick={() => setShowBudget(true)}>SET MONTHLY BUDGET</button>}
            {page === "Documents" && <label className="upload-button">UPLOAD A RECEIPT<input type="file" accept="image/*,.pdf" hidden /></label>}
            <button className="outline-button" onClick={() => setPage("Dashboard")}>BACK TO DASHBOARD</button>
          </section>
        )}

        <footer>FINORA &nbsp; ✧ &nbsp; SMARTER MONEY. BETTER DECISIONS.</footer>
      </main>

      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <form className="modal" onSubmit={addTransaction} onClick={(e) => e.stopPropagation()}>
            <p className="eyebrow">RECORD YOUR SPENDING</p>
            <h2>Add an expense</h2>
            <label>
  Merchant
  <input
    value={merchant}
    onChange={(e) => {
      setMerchant(e.target.value);
      setAiMessage("");
      setAiConfidence(null);
    }}
    placeholder="e.g. Swiggy"
    required
  />
</label>

<button
  type="button"
  className="outline-button"
  onClick={suggestCategory}
  disabled={aiLoading}
>
  {aiLoading ? "ANALYSING..." : "✧ SUGGEST CATEGORY WITH AI"}
</button>

{aiMessage && (
  <p style={{ color: "#977961", fontSize: "13px" }}>
    {aiMessage}
    {aiConfidence !== null && (
      <> · Confidence: {aiConfidence}%</>
    )}
  </p>
)}
            <label>Amount in rupees<input type="number" min="1" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 500" required /></label>
            <label>Category<select value={category} onChange={(e) => setCategory(e.target.value)}>{["Food","Shopping","Transport","Entertainment","Bills","Healthcare","Other"].map((c) => <option key={c}>{c}</option>)}</select></label>
            <button className="solid-button" type="submit">SAVE EXPENSE</button>
            <button className="cancel-button" type="button" onClick={() => setShowForm(false)}>CANCEL</button>
          </form>
        </div>
      )}

      {showBudget && (
        <div className="modal-backdrop" onClick={() => setShowBudget(false)}>
          <form className="modal" onSubmit={(e) => { e.preventDefault(); setShowBudget(false); }} onClick={(e) => e.stopPropagation()}>
            <p className="eyebrow">PLAN WITH INTENTION</p>
            <h2>Monthly budget</h2>
            <label>Budget amount in rupees<input type="number" min="1" value={budget} onChange={(e) => setBudget(Number(e.target.value))} /></label>
            <button className="solid-button" type="submit">SAVE BUDGET</button>
            <button className="cancel-button" type="button" onClick={() => setShowBudget(false)}>CANCEL</button>
          </form>
        </div>
      )}
    </div>
  );
}

export default App;
