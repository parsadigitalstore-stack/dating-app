import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.tsx';
import type { Gender, Preference } from '../lib/types.ts';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    birthDate: '',
    gender: 'female' as Gender,
    interestedIn: 'everyone' as Preference,
    city: '',
    bio: '',
    photoUrl: '',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-heart">❤</span>
          <h1>Spark</h1>
        </div>
        <p className="muted">Create your profile and start matching.</p>
        <form onSubmit={onSubmit} className="form">
          <input
            placeholder="Display name"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password (min 6 chars)"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
          />
          <label className="field-label">Birth date</label>
          <input
            type="date"
            value={form.birthDate}
            onChange={(e) => update('birthDate', e.target.value)}
            required
          />
          <div className="row">
            <select
              value={form.gender}
              onChange={(e) => update('gender', e.target.value as Gender)}
            >
              <option value="female">I am a woman</option>
              <option value="male">I am a man</option>
              <option value="other">Other</option>
            </select>
            <select
              value={form.interestedIn}
              onChange={(e) => update('interestedIn', e.target.value as Preference)}
            >
              <option value="everyone">Interested in everyone</option>
              <option value="female">Interested in women</option>
              <option value="male">Interested in men</option>
            </select>
          </div>
          <input
            placeholder="City"
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
          />
          <input
            placeholder="Photo URL (optional)"
            value={form.photoUrl}
            onChange={(e) => update('photoUrl', e.target.value)}
          />
          <textarea
            placeholder="Short bio"
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
            rows={3}
          />
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn primary" disabled={busy}>
            {busy ? 'Creating…' : 'Create account'}
          </button>
        </form>
        <p className="muted center">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
