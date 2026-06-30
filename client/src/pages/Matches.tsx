import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api.ts';
import type { MatchSummary } from '../lib/types.ts';

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function Matches() {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api<{ matches: MatchSummary[] }>('/matches')
      .then((data) => setMatches(data.matches))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="center muted page">در حال بارگذاری…</div>;

  return (
    <div className="page list-page">
      <header className="topbar">
        <h2>مَچ‌ها</h2>
      </header>
      {matches.length === 0 ? (
        <div className="center muted">
          <p>هنوز مچی نداری. برای پیدا کردن جرقه‌ات به کاوش ادامه بده!</p>
        </div>
      ) : (
        <ul className="match-list">
          {matches.map((m) => (
            <li key={m.id}>
              <Link to={`/chat/${m.id}`} className="match-row">
                {m.profile.photoUrl ? (
                  <img className="avatar" src={m.profile.photoUrl} alt={m.profile.name} />
                ) : (
                  <div className="avatar placeholder">{initials(m.profile.name)}</div>
                )}
                <div className="match-text">
                  <span className="match-name">
                    {m.profile.name}، {m.profile.age}
                  </span>
                  <span className="match-preview">
                    {m.lastMessage ?? 'سلام کن 👋'}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
