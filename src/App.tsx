import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet,
  Target,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Sparkles,
  TrendingUp,
  PiggyBank,
  ChevronDown,
} from 'lucide-react';
import Features from './Features';
import Profile from './Profile';

type Tx = {
  id: string;
  date: string;
  type: 'in' | 'out';
  category: string;
  amount: number;
  note: string;
};
const categories = [
  'Pocket money',
  'Food & snacks',
  'Travel',
  'Books',
  'Entertainment',
  'Shopping',
  'Gifts',
  'Other',
];
const today = () => {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
};
const isValidDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return parsed.getFullYear() === year && parsed.getMonth() === month - 1 && parsed.getDate() === day;
};
const money = (n: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(n);
const seed: Tx[] = [
  {
    id: 's1',
    date: today(),
    type: 'in',
    category: 'Pocket money',
    amount: 500,
    note: 'Weekly allowance',
  },
  {
    id: 's2',
    date: today(),
    type: 'out',
    category: 'Food & snacks',
    amount: 80,
    note: 'After-school snacks',
  },
  {
    id: 's3',
    date: today(),
    type: 'out',
    category: 'Travel',
    amount: 50,
    note: 'Bus fare',
  },
  {
    id: 's4',
    date: today(),
    type: 'out',
    category: 'Books',
    amount: 120,
    note: 'Notebook',
  },
  {
    id: 's5',
    date: today(),
    type: 'in',
    category: 'Gifts',
    amount: 300,
    note: 'Birthday gift',
  },
];
const blank = {
  date: today(),
  type: 'out' as 'in' | 'out',
  category: 'Food & snacks',
  amount: '',
  note: '',
};
function App() {
  const [items, setItems] = useState<Tx[]>(() => {
    try {
      const v = localStorage.getItem('moneywise-v1');
      return v ? JSON.parse(v) : seed;
    } catch {
      return seed;
    }
  });
  const [goal, setGoal] = useState(() => {
    try {
      return (
        JSON.parse(localStorage.getItem('moneywise-goal') || 'null') || {
          name: 'New headphones',
          target: 2000,
          date: '2027-01-31',
        }
      );
    } catch {
      return { name: 'New headphones', target: 2000, date: '2027-01-31' };
    }
  });
  const [budget, setBudget] = useState(1000);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showGoal, setShowGoal] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [selectedDate, setSelectedDate] = useState('ALL');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'overview' | 'transactions' | 'goals' | 'profile'>('overview');
  useEffect(() => {
    localStorage.setItem('moneywise-v1', JSON.stringify(items));
    window.dispatchEvent(new Event('moneywise-local-change'));
  }, [items]);
  useEffect(() => {
    localStorage.setItem('moneywise-goal', JSON.stringify(goal));
    window.dispatchEvent(new Event('moneywise-local-change'));
  }, [goal]);
  const received = items
    .filter(x => x.type === 'in')
    .reduce((a, x) => a + x.amount, 0);
  const spent = items
    .filter(x => x.type === 'out')
    .reduce((a, x) => a + x.amount, 0);
  const balance = received - spent;
  const goalProgress = Math.min(
    100,
    Math.max(0, (balance / Number(goal.target || 1)) * 100)
  );
  const remaining = Math.max(0, Number(goal.target) - Math.max(0, balance));
  const days = Math.max(
    0,
    Math.ceil(
      (new Date(goal.date + 'T23:59:59').getTime() -
        new Date(today() + 'T00:00:00').getTime()) /
        86400000
    )
  );
  const daily = days ? remaining / days : remaining;
  const expenses = items.filter(x => x.type === 'out');
  const categoriesSpent = categories
    .map(category => ({
      category,
      amount: expenses
        .filter(x => x.category === category)
        .reduce((a, x) => a + x.amount, 0),
    }))
    .filter(x => x.amount > 0)
    .sort((a, b) => b.amount - a.amount);
  const filtered = [...items]
    .filter(
      x =>
        (filter === 'All' || x.category === filter) &&
        (selectedDate === 'ALL' || x.date === selectedDate) &&
        (x.note.toLowerCase().includes(query.toLowerCase()) ||
          x.category.toLowerCase().includes(query.toLowerCase()))
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  const largest = categoriesSpent[0];
  const add = () => {
    const amount = Number(form.amount);
    if (
      !isValidDate(form.date) ||
      form.date > today() ||
      !form.category ||
      !form.amount ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      setError('Enter a valid date, category and amount greater than ₹0.');
      return;
    }
    const tx: Tx = {
      id: editing || crypto.randomUUID(),
      date: form.date,
      type: form.type,
      category: form.category,
      amount,
      note: form.note.trim(),
    };
    setItems(old =>
      editing ? old.map(x => (x.id === editing ? tx : x)) : [tx, ...old]
    );
    setShowForm(false);
    setEditing(null);
    setForm(blank);
    setError('');
  };
  const edit = (x: Tx) => {
    setEditing(x.id);
    setForm({
      date: x.date,
      type: x.type,
      category: x.category,
      amount: String(x.amount),
      note: x.note,
    });
    setShowForm(true);
  };
  const openNew = () => {
    setEditing(null);
    setForm(blank);
    setError('');
    setShowForm(true);
  };
  const reset = () => {
    if (
      confirm(
        'Restore fictional sample transactions? Your current entries will be replaced.'
      )
    ) {
      setItems(seed);
      setGoal({ name: 'New headphones', target: 2000, date: '2027-01-31' });
    }
  };
  const maxCat = Math.max(1, ...categoriesSpent.map(x => x.amount));
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">
            <Wallet size={21} />
          </span>
          <span>
            moneywise<span className="dot">.</span>
            <small>STUDENT FINANCE</small>
          </span>
        </div>
        <div className="side-label">WORKSPACE</div>
        <button className={'nav ' + (activeTab === 'overview' ? 'active' : '')} onClick={() => setActiveTab('overview')}>
          <span>▦</span> Overview
        </button>
        <button className={'nav ' + (activeTab === 'transactions' ? 'active' : '')} onClick={() => setActiveTab('transactions')}>
          <span>↕</span> Transactions
        </button>
        <button className={'nav ' + (activeTab === 'goals' ? 'active' : '')} onClick={() => setActiveTab('goals')}>
          <span>◎</span> Savings goals
        </button>
        <button className={'nav ' + (activeTab === 'profile' ? 'active' : '')} onClick={() => setActiveTab('profile')}>
          <span>◉</span> Profile
        </button>
        <div className="side-bottom">
          <div className="side-tip">
            <Sparkles size={17} />
            <b>Small steps add up.</b>
            <p>Every rupee you track is a rupee you understand.</p>
          </div>
          <div className="profile">
            <div className="avatar">K</div>
            <div>
              <b>Student account</b>
              <small>Personal workspace</small>
            </div>
          </div>
        </div>
      </aside>
      <main className="main">
        <header className="topbar">
          <div>
            <div className="eyebrow">YOUR MONEY, IN FOCUS</div>
            <h1>
              Good day. <span>Let’s make it count.</span>
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button className="primary" onClick={openNew}>
              <Plus size={17} /> Add transaction
            </button>
          </div>
        </header>
        <nav className="mw-tabs" aria-label="Main sections">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => setActiveTab('overview')}><Wallet size={15} /> Overview</button>
          <button className={activeTab === 'transactions' ? 'active' : ''} onClick={() => setActiveTab('transactions')}><ArrowUpRight size={15} /> Transactions</button>
          <button className={activeTab === 'goals' ? 'active' : ''} onClick={() => setActiveTab('goals')}><Target size={15} /> Savings goals</button>
          <button className={activeTab === 'profile' ? 'active' : ''} onClick={() => setActiveTab('profile')}><span>◉</span> Profile</button>
        </nav>
        {activeTab !== 'profile' ? (
        <>
        {activeTab === 'overview' && <section className="welcome">
          <div>
            <span className="pill">
              <span className="live-dot" /> YOUR FINANCIAL SNAPSHOT
            </span>
            <h2>
              Know where it goes.
              <br />
              <em>Choose where it grows.</em>
            </h2>
            <p>A clearer picture of your pocket money starts here.</p>
          </div>
          <div className="welcome-art">
            <div className="orbit orbit1" />
            <div className="orbit orbit2" />
            <div className="coin">₹</div>
            <div className="spark s1">✦</div>
            <div className="spark s2">✧</div>
          </div>
          <div className="welcome-date">
            <CalendarDays size={15} />
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </div>
        </section>}
        {activeTab === 'overview' && <section className="stats">
          <article className="stat">
            <div className="stat-top">
              <span>Total received</span>
              <span className="stat-icon green">
                <ArrowDownLeft size={18} />
              </span>
            </div>
            <strong>{money(received)}</strong>
            <small>Money coming in</small>
          </article>
          <article className="stat">
            <div className="stat-top">
              <span>Total spent</span>
              <span className="stat-icon coral">
                <ArrowUpRight size={18} />
              </span>
            </div>
            <strong>{money(spent)}</strong>
            <small>Money going out</small>
          </article>
          <article className="stat balance-card">
            <div className="stat-top">
              <span>Available balance</span>
              <span className="stat-icon dark">
                <Wallet size={18} />
              </span>
            </div>
            <strong>{money(balance)}</strong>
            <small>
              {balance >= 0
                ? 'You’re in positive territory'
                : 'Spending is above income'}
            </small>
          </article>
        </section>}
        {(activeTab === 'overview' || activeTab === 'goals') && <section className="grid-two">
          {activeTab === 'goals' && <article className="panel goal-panel" id="goals">
            <div className="panel-head">
              <div>
                <div className="eyebrow">YOUR NEXT MILESTONE</div>
                <h3>
                  <Target size={19} /> Savings goal
                </h3>
              </div>
              <button className="text-btn" onClick={() => setShowGoal(true)}>
                Edit goal <Pencil size={13} />
              </button>
            </div>
            <div className="goal-body">
              <div>
                <span className="muted">Saving for</span>
                <h2>{goal.name}</h2>
                <div className="goal-numbers">
                  <b>{money(Math.max(0, balance))}</b>
                  <span>of {money(Number(goal.target))}</span>
                </div>
              </div>
              <div
                className="goal-ring"
                style={
                  { '--progress': goalProgress + '%' } as React.CSSProperties
                }
              >
                <div>
                  <b>
                    {Math.round(goalProgress)}
                    <small>%</small>
                  </b>
                  <span>completed</span>
                </div>
              </div>
            </div>
            <div className="progress-track">
              <div style={{ width: goalProgress + '%' }} />
            </div>
            <div className="goal-foot">
              <span>
                <CalendarDays size={14} /> Target:{' '}
                {new Date(goal.date + 'T00:00:00').toLocaleDateString('en-IN', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                })}
              </span>
              <span>{money(remaining)} to go</span>
            </div>
          </article>}
          {activeTab === 'overview' && <article className="panel">
            <div className="panel-head">
              <div>
                <div className="eyebrow">WHERE IT GOES</div>
                <h3>
                  <TrendingUp size={19} /> Spending breakdown
                </h3>
              </div>
              <span className="tiny-tag">ALL TIME</span>
            </div>
            {categoriesSpent.length ? (
              <div className="category-chart">
                {categoriesSpent.slice(0, 5).map((c, i) => (
                  <div className="bar-row" key={c.category}>
                    <div className="bar-label">
                      <span>{c.category}</span>
                      <b>{money(c.amount)}</b>
                    </div>
                    <div className="bar-track">
                      <div
                        className={'bar-fill c' + i}
                        style={{ width: (c.amount / maxCat) * 100 + '%' }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-chart">
                Add an expense to see your spending breakdown.
              </div>
            )}
            <div className="chart-foot">
              <span>{money(spent)} total spending</span>
              <span>{expenses.length} expenses</span>
            </div>
          </article>}
        </section>}
        {activeTab === 'overview' && <section className="insights">
          <div className="insight-title">
            <Sparkles size={17} />
            <b>Smart insights</b>
            <span>LIVE FROM YOUR ACTIVITY</span>
          </div>
          <div className="insight-grid">
            <div className="insight">
              <span className="insight-icon mint">
                <PiggyBank size={18} />
              </span>
              <div>
                <b>
                  {days > 0 ? 'Your daily savings pace' : 'Your savings target'}
                </b>
                <p>
                  {remaining === 0
                    ? 'You have reached your savings target based on your current balance.'
                    : days > 0
                      ? 'Save ' +
                        money(daily) +
                        ' a day to reach your goal in ' +
                        days +
                        ' days.'
                      : 'Your target date has passed. Update your goal date to see a daily savings plan.'}
                </p>
              </div>
            </div>
            <div className="insight">
              <span className="insight-icon peach">
                <TrendingUp size={18} />
              </span>
              <div>
                <b>
                  {largest
                    ? largest.category + ' is your top expense'
                    : 'Your spending pattern'}
                </b>
                <p>
                  {largest && spent > 0
                    ? largest.category +
                      ' are ' +
                      Math.round((largest.amount / spent) * 100) +
                      '% of your spending.'
                    : 'Record expenses to discover which categories take the biggest share.'}
                </p>
              </div>
            </div>
          </div>
        </section>}
        {activeTab === 'overview' && <Features items={items} setItems={setItems} section="overview" />}
        {activeTab === 'goals' && <Features items={items} setItems={setItems} section="goals" />}
        {activeTab === 'transactions' && <section className="panel transactions" id="transactions">
          <div className="panel-head transaction-head">
            <div>
              <div className="eyebrow">YOUR MONEY JOURNAL</div>
              <h3>Recent transactions</h3>
            </div>
            <button className="outline-btn" onClick={openNew}>
              <Plus size={15} /> Add entry
            </button>
          </div>
          <div className="filters">
            <div className="search">
              <Search size={16} />
              <input
                placeholder="Search notes or categories..."
                value={query}
                onChange={e => setQuery(e.target.value)}
              />
            </div>
            <select value={filter} onChange={e => setFilter(e.target.value)}>
              <option value="All">Categories</option>
              {categories.map(c => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              aria-label="Filter by date"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
            >
              <option value="ALL">Date</option>
              {[...new Set(items.map(x => x.date))].sort((a, b) => b.localeCompare(a)).map(date => (
                <option key={date} value={date}>
                  {new Date(date + 'T00:00:00').toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                </option>
              ))}
            </select>
            <button
              className="clear-btn"
              onClick={() => {
                setQuery('');
                setFilter('All');
                setSelectedDate('ALL');
              }}
            >
              Clear
            </button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>TRANSACTION</th>
                  <th>CATEGORY</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(x => (
                  <tr key={x.id}>
                    <td>
                      <div className="tx-name">
                        <span
                          className={
                            'tx-symbol ' + (x.type === 'in' ? 'in' : 'out')
                          }
                        >
                          {x.type === 'in' ? (
                            <ArrowDownLeft size={16} />
                          ) : (
                            <ArrowUpRight size={16} />
                          )}
                        </span>
                        <span>
                          <b>{x.note || x.category}</b>
                          <small>
                            {x.type === 'in' ? 'Money received' : 'Money spent'}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="category-pill">{x.category}</span>
                    </td>
                    <td className="date-cell">
                      {new Date(x.date + 'T00:00:00').toLocaleDateString(
                        'en-IN',
                        { day: '2-digit', month: 'short', year: 'numeric' }
                      )}
                    </td>
                    <td
                      className={
                        'amount ' + (x.type === 'in' ? 'positive' : 'negative')
                      }
                    >
                      {x.type === 'in' ? '+' : '−'}
                      {money(x.amount)}
                    </td>
                    <td>
                      <div className="actions">
                        <button
                          aria-label="Edit transaction"
                          onClick={() => edit(x)}
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          aria-label="Delete transaction"
                          onClick={() => {
                            if (confirm('Delete this transaction?'))
                              setItems(old => old.filter(t => t.id !== x.id));
                          }}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!filtered.length && (
              <div className="no-results">
                No transactions found. Try changing your filters or add a new
                entry.
              </div>
            )}
          </div>
          <div className="table-footer">
            <span>
              Showing {filtered.length} of {items.length} entries
            </span>
            <button onClick={reset}>Restore sample data</button>
          </div>
        </section>}
        {activeTab !== 'profile' && <footer>
          MoneyWise <span>·</span> Your money. Your choices.{' '}
          <span className="foot-right">
            Sample data only · Saved on this device
          </span>
        </footer>}
        </>
        ) : (
          <Profile balance={balance} transactionCount={items.length} goalName={goal.name} />
        )}
      </main>
      {showForm && (
        <div
          className="modal-backdrop"
          onMouseDown={e => {
            if (e.target === e.currentTarget) setShowForm(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <div className="eyebrow">
                  {editing ? 'UPDATE RECORD' : 'NEW RECORD'}
                </div>
                <h3>{editing ? 'Edit transaction' : 'Add transaction'}</h3>
              </div>
              <button className="close" onClick={() => setShowForm(false)}>
                <X />
              </button>
            </div>
            <div className="type-toggle">
              <button
                className={form.type === 'in' ? 'selected income' : 'income'}
                onClick={() =>
                  setForm({ ...form, type: 'in', category: 'Pocket money' })
                }
              >
                <ArrowDownLeft size={16} /> Money in
              </button>
              <button
                className={form.type === 'out' ? 'selected expense' : 'expense'}
                onClick={() =>
                  setForm({ ...form, type: 'out', category: 'Food & snacks' })
                }
              >
                <ArrowUpRight size={16} /> Money out
              </button>
            </div>
            <label>
              Date
              <input
                type="date"
                max={today()}
                value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })}
              />
            </label>
            <label>
              Category
              <select
                value={form.category}
                onChange={e => setForm({ ...form, category: e.target.value })}
              >
                {categories
                  .filter(c =>
                    form.type === 'in'
                      ? ['Pocket money', 'Gifts', 'Other'].includes(c)
                      : c !== 'Pocket money'
                  )
                  .map(c => (
                    <option key={c}>{c}</option>
                  ))}
              </select>
            </label>
            <label>
              Amount (₹)
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 150"
                value={form.amount}
                onChange={e => setForm({ ...form, amount: e.target.value })}
              />
            </label>
            <label>
              Note <span className="optional">OPTIONAL</span>
              <input
                maxLength={80}
                placeholder="What was it for?"
                value={form.note}
                onChange={e => setForm({ ...form, note: e.target.value })}
              />
            </label>
            {error && <div className="error">{error}</div>}
            <button className="primary save-btn" onClick={add}>
              {editing ? 'Save changes' : 'Add transaction'}
            </button>
          </div>
        </div>
      )}
      {showGoal && (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-head">
              <div>
                <div className="eyebrow">PLAN AHEAD</div>
                <h3>Set your savings goal</h3>
              </div>
              <button className="close" onClick={() => setShowGoal(false)}>
                <X />
              </button>
            </div>
            <label>
              What are you saving for?
              <input
                value={goal.name}
                maxLength={40}
                onChange={e => setGoal({ ...goal, name: e.target.value })}
              />
            </label>
            <label>
              Target amount (₹)
              <input
                type="number"
                min="1"
                value={goal.target}
                onChange={e =>
                  setGoal({ ...goal, target: Number(e.target.value) })
                }
              />
            </label>
            <label>
              Target date
              <input
                type="date"
                min={today()}
                value={goal.date}
                onChange={e => setGoal({ ...goal, date: e.target.value })}
              />
            </label>
            <button
              className="primary save-btn"
              onClick={() => {
                if (
                  !goal.name.trim() ||
                  goal.target <= 0 ||
                  !goal.date ||
                  goal.date < today()
                )
                  return;
                setShowGoal(false);
              }}
            >
              Save goal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
export default App;
