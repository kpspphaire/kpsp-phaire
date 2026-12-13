import { useEffect, useState } from 'react';
import styles from './AccountSettings.module.css';

export default function AccountSettings({ call }) {
  const [email, setEmail] = useState('');
  const [retry, setRetry] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let active = true;
    call('/api/auth', 'GET').then(data => {
      if (active) setEmail(data.email);
    }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [call, retry]);

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setSaved(false);
    if (data.password !== data.confirmPassword) return setError('New passwords do not match.');
    setError('');
    setBusy(true);
    try {
      const result = await call('/api/auth', 'PUT', data);
      form.reset();
      form.elements.email.value = result.email;
      setEmail(result.email);
      setSaved(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return <section className={styles.panel}>
    <h2>Admin login details</h2>
    {!email ? (error ? <button className="btn" onClick={() => { setError(''); setRetry(retry + 1); }}>Retry</button> : <p>Loading account…</p>) :
      <form onSubmit={save} onChange={() => { setSaved(false); setError(''); }}>
        <label>Login ID (email)
          <input required type="email" name="email" autoComplete="username" defaultValue={email} maxLength={254} />
        </label>
        <label>Current password
          <input required type="password" name="currentPassword" autoComplete="current-password" />
        </label>
        <p>To change only your email, leave both fields below blank.</p>
        <div className={styles.row}>
          <label>New password
            <input type="password" name="password" autoComplete="new-password" minLength={8} placeholder="At least 8 characters" />
          </label>
          <label>Confirm new password
            <input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} />
          </label>
        </div>
        <p>Saving changes will sign you out on other devices.</p>
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</button>
      </form>}
    {error && <div role="alert" style={{ color: '#ac2636' }}>{error}</div>}
    {saved && <div role="status" style={{ color: '#08704a' }}>Login details updated. Use {email} next time you sign in.</div>}
  </section>;
}
