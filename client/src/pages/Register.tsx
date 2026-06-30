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
      setError(err instanceof Error ? err.message : 'ثبت‌نام ناموفق بود');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-screen">
      <div className="auth-card">
        <div className="brand">
          <span className="brand-heart">❤</span>
          <h1>اسپارک</h1>
        </div>
        <p className="muted">پروفایلت رو بساز و شروع کن به مچ شدن.</p>
        <form onSubmit={onSubmit} className="form">
          <input
            placeholder="نام نمایشی"
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="ایمیل"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="رمز عبور (حداقل ۶ کاراکتر)"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
          />
          <label className="field-label">تاریخ تولد</label>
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
              <option value="female">خانم هستم</option>
              <option value="male">آقا هستم</option>
              <option value="other">دیگر</option>
            </select>
            <select
              value={form.interestedIn}
              onChange={(e) => update('interestedIn', e.target.value as Preference)}
            >
              <option value="everyone">علاقه‌مند به همه</option>
              <option value="female">علاقه‌مند به خانم‌ها</option>
              <option value="male">علاقه‌مند به آقایان</option>
            </select>
          </div>
          <input
            placeholder="شهر"
            value={form.city}
            onChange={(e) => update('city', e.target.value)}
          />
          <input
            placeholder="لینک عکس (اختیاری)"
            value={form.photoUrl}
            onChange={(e) => update('photoUrl', e.target.value)}
          />
          <textarea
            placeholder="بیوی کوتاه"
            value={form.bio}
            onChange={(e) => update('bio', e.target.value)}
            rows={3}
          />
          {error && <div className="error">{error}</div>}
          <button type="submit" className="btn primary" disabled={busy}>
            {busy ? 'در حال ساخت…' : 'ساخت حساب'}
          </button>
        </form>
        <p className="muted center">
          قبلاً حساب ساختی؟ <Link to="/login">ورود</Link>
        </p>
      </div>
    </div>
  );
}
