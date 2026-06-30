import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api.ts';
import type { Profile } from '../lib/types.ts';

function initials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function Discover() {
  const navigate = useNavigate();
  const [deck, setDeck] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [matched, setMatched] = useState<{ matchId: number; profile: Profile } | null>(
    null,
  );
  const [leaving, setLeaving] = useState<'like' | 'nope' | null>(null);

  const load = useCallback(() => {
    setLoading(true);
    api<{ profiles: Profile[] }>('/users/discover')
      .then((data) => setDeck(data.profiles))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const current = deck[0];

  async function swipe(liked: boolean) {
    if (!current) return;
    setLeaving(liked ? 'like' : 'nope');
    const target = current;
    try {
      const res = await api<{ match: { id: number; profile: Profile } | null }>(
        '/swipes',
        { method: 'POST', body: { targetId: target.id, liked } },
      );
      if (res.match) {
        setMatched({ matchId: res.match.id, profile: res.match.profile });
      }
    } catch {
      /* ignore swipe errors, advance anyway */
    } finally {
      setTimeout(() => {
        setDeck((d) => d.slice(1));
        setLeaving(null);
      }, 250);
    }
  }

  if (loading) return <div className="center muted page">Loading profiles…</div>;
  if (error) return <div className="center error page">{error}</div>;

  return (
    <div className="page discover">
      <header className="topbar">
        <span className="brand-heart">❤</span>
        <h2>Spark</h2>
      </header>

      <div className="deck">
        {!current && (
          <div className="empty-deck">
            <p>No more people nearby right now.</p>
            <button className="btn" onClick={load}>
              Refresh
            </button>
          </div>
        )}
        {deck
          .slice(0, 2)
          .reverse()
          .map((p) => {
            const isTop = p.id === current?.id;
            return (
              <div
                key={p.id}
                className={`card${isTop && leaving ? ` leaving-${leaving}` : ''}`}
              >
                {p.photoUrl ? (
                  <img className="card-photo" src={p.photoUrl} alt={p.name} />
                ) : (
                  <div className="card-photo placeholder">{initials(p.name)}</div>
                )}
                <div className="card-info">
                  <h3>
                    {p.name}, <span>{p.age}</span>
                  </h3>
                  {p.city && <p className="card-city">📍 {p.city}</p>}
                  {p.bio && <p className="card-bio">{p.bio}</p>}
                </div>
              </div>
            );
          })}
      </div>

      {current && (
        <div className="swipe-actions">
          <button className="circle nope" onClick={() => swipe(false)} aria-label="Nope">
            ✕
          </button>
          <button className="circle like" onClick={() => swipe(true)} aria-label="Like">
            ❤
          </button>
        </div>
      )}

      {matched && (
        <div className="modal-backdrop" onClick={() => setMatched(null)}>
          <div className="match-modal" onClick={(e) => e.stopPropagation()}>
            <h2>It's a match! 🎉</h2>
            <p>You and {matched.profile.name} liked each other.</p>
            <div className="match-actions">
              <button
                className="btn primary"
                onClick={() => navigate(`/chat/${matched.matchId}`)}
              >
                Send a message
              </button>
              <button className="btn ghost" onClick={() => setMatched(null)}>
                Keep swiping
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
