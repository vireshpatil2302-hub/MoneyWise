import { useState } from 'react';
import { BadgeCheck, Download, Save, ShieldCheck, UserRound, Upload } from 'lucide-react';

type ProfileProps = {
  balance: number;
  transactionCount: number;
  goalName: string;
};

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);

const STORAGE_KEYS = [
  'moneywise-v1',
  'moneywise-goal',
  'moneywise-budget',
  'moneywise-goals',
  'moneywise-recurring',
  'moneywise-dark',
  'moneywise-profile-name',
] as const;

export default function Profile({ balance, transactionCount, goalName }: ProfileProps) {
  const [name, setName] = useState(() => {
    try {
      return localStorage.getItem('moneywise-profile-name') || 'Student';
    } catch {
      return 'Student';
    }
  });
  const [saved, setSaved] = useState(false);
  const [message, setMessage] = useState('');

  const initials = name.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map(part => part[0]?.toUpperCase()).join('') || 'S';

  const saveName = () => {
    const cleanName = name.trim();
    if (!cleanName) {
      setMessage('Enter a display name before saving.');
      return;
    }
    localStorage.setItem('moneywise-profile-name', cleanName);
    window.dispatchEvent(new Event('moneywise-local-change'));
    setName(cleanName);
    setSaved(true);
    setMessage('Profile saved on this device.');
  };

  const downloadBackup = () => {
    const data = Object.fromEntries(STORAGE_KEYS.map(key => [key, localStorage.getItem(key)]));
    const backup = {
      app: 'MoneyWise',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      data,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'moneywise-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
    setMessage('JSON backup downloaded. Keep it somewhere safe.');
  };

  const restoreBackup = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed?.app !== 'MoneyWise' || parsed?.schemaVersion !== 1 ||
            !parsed.data || typeof parsed.data !== 'object' || Array.isArray(parsed.data)) {
          throw new Error('This is not a supported MoneyWise backup.');
        }
        const allowed = new Set<string>(STORAGE_KEYS);
        for (const [key, value] of Object.entries(parsed.data)) {
          if (!allowed.has(key) || (value !== null && typeof value !== 'string')) {
            throw new Error('The backup contains an unsupported field.');
          }
        }
        if (!window.confirm('Restore this backup? Current data on this device will be replaced.')) return;
        STORAGE_KEYS.forEach(key => {
          const value = parsed.data[key];
          if (value === null || value === undefined) localStorage.removeItem(key);
          else localStorage.setItem(key, value);
        });
        window.location.reload();
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Could not restore this backup.');
      }
    };
    reader.onerror = () => setMessage('Could not read the selected backup file.');
    reader.readAsText(file);
  };

  return (
    <section className="mw-profile">
      <div className="mw-profile-hero">
        <div className="mw-profile-avatar">{initials}</div>
        <div>
          <div className="eyebrow">YOUR MONEYWISE PROFILE</div>
          <h2>{name || 'Student'}</h2>
          <p>Local profile · No account required</p>
        </div>
      </div>

      <div className="mw-profile-grid">
        <article className="mw-profile-card">
          <h3><UserRound size={16} /> Personal details</h3>
          <div className="mw-profile-field">
            <label htmlFor="mw-display-name">Display name</label>
            <input id="mw-display-name" maxLength={40} value={name}
              onChange={event => { setName(event.target.value); setSaved(false); }}
              placeholder="Enter a display name" />
          </div>
          <button className="primary" disabled={!name.trim()} onClick={saveName}>
            <Save size={15} /> {saved ? 'Saved' : 'Save profile'}
          </button>
          {message && <p className="mw-profile-error" role="status">{message}</p>}
          <p className="mw-profile-note">Your display name is stored only in this browser on this device.</p>
        </article>

        <article className="mw-profile-card">
          <h3><ShieldCheck size={16} /> Privacy & storage</h3>
          <div className="mw-profile-meta"><span>Sign-in required</span><b>No</b></div>
          <div className="mw-profile-meta"><span>Storage</span><b>Browser local storage</b></div>
          <div className="mw-profile-meta"><span>Backend account</span><b>Not used</b></div>
          <p className="mw-profile-note">Your entries stay in this browser. Clearing browser data or changing devices can remove or separate your records, so download a backup regularly.</p>
        </article>

        <article className="mw-profile-card">
          <h3><BadgeCheck size={16} /> Money overview</h3>
          <div className="mw-profile-meta"><span>Current balance</span><b>{money(balance)}</b></div>
          <div className="mw-profile-meta"><span>Transactions tracked</span><b>{transactionCount}</b></div>
          <div className="mw-profile-meta"><span>Active savings goal</span><b>{goalName}</b></div>
          <p className="mw-profile-note">Figures are calculated from the records saved in this browser.</p>
        </article>

        <article className="mw-profile-card">
          <h3><Download size={16} /> Data backup & restore</h3>
          <p className="mw-profile-note">Export your transactions, goals, budgets, recurring entries, theme and profile to a JSON file. Restoring replaces the data currently stored on this device.</p>
          <div className="mw-profile-actions">
            <button className="outline-btn" onClick={downloadBackup}><Download size={14} /> Download JSON backup</button>
            <label className="outline-btn" style={{ cursor: 'pointer' }}>
              <Upload size={14} /> Restore JSON
              <input type="file" accept="application/json,.json" hidden
                onChange={event => { restoreBackup(event.target.files?.[0]); event.currentTarget.value = ''; }} />
            </label>
          </div>
          <p className="mw-profile-note">Do not store bank passwords, card details or other sensitive financial credentials here.</p>
        </article>
      </div>
    </section>
  );
}
