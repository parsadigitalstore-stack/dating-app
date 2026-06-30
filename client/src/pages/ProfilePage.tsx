import { useState, type FormEvent } from 'react';
import { api } from '../lib/api.ts';
import { useAuth } from '../lib/auth.tsx';
import { disconnectSocket } from '../lib/socket.ts';
import type { Preference, Profile } from '../lib/types.ts';

export default function ProfilePage() {
  const { profile, setProfile, logout } = useAuth();
  const [form, setForm] = useState({
    name: profile?.name ?? '',
    city: profile?.city ?? '',
    bio: profile?.bio ?? '',
    photoUrl: profile?.photoUrl ?? '',
    interestedIn: 'everyone' as Preference,
  });
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);

  if (!profile) return null;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setStatus('');
    try {
      const data = await api<{ profile: Profile }>('/users/me', {
        method: 'PATCH',
        body: form,
      });
      setProfile(data.profile);
      setStatus('Saved!');
    } catch (err) {
      setStatus(err instanceof Error ? err.message : 'Failed to save');
    } finally {
      setBusy(false);
    }
  }

  function onLogout() {
    disconnectSocket();
    logout();
  }

  return (
    <div className="page profile-page">
      <header className="topbar">
        <h2>My Profile</h2>
      </header>
      <div className="profile-head">
        {profile.photoUrl ? (
          <img className="avatar big" src={profile.photoUrl} alt={profile.name} />
        ) : (
          <div className="avatar big placeholder">
            {profile.name.slice(0, 2).toUpperCase()}
          </div>
        )}
        <h3>
          {profile.name}, {profile.age}
        </h3>
      </div>
      <form onSubmit={onSubmit} className="form">
        <label className="field-label">Name</label>
        <input
          value={form.name}
          onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
        />
        <label className="field-label">City</label>
        <input
          value={form.city}
          onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
        />
        <label className="field-label">Photo URL</label>
        <input
          value={form.photoUrl}
          onChange={(e) => setForm((f) => ({ ...f, photoUrl: e.target.value }))}
        />
        <label className="field-label">Interested in</label>
        <select
          value={form.interestedIn}
          onChange={(e) =>
            setForm((f) => ({ ...f, interestedIn: e.target.value as Preference }))
          }
        >
          <option value="everyone">Everyone</option>
          <option value="female">Women</option>
          <option value="male">Men</option>
        </select>
        <label className="field-label">Bio</label>
        <textarea
          rows={3}
          value={form.bio}
          onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
        />
        {status && <div className="muted">{status}</div>}
        <button type="submit" className="btn primary" disabled={busy}>
          {busy ? 'Saving…' : 'Save changes'}
        </button>
      </form>
      <button className="btn ghost full" onClick={onLogout}>
        Log out
      </button>
    </div>
  );
}
