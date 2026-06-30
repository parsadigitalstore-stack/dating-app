import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api.ts';
import { getSocket } from '../lib/socket.ts';
import { useAuth } from '../lib/auth.tsx';
import type { ChatMessage } from '../lib/types.ts';

export default function Chat() {
  const { matchId } = useParams();
  const { profile } = useAuth();
  const myId = profile?.id;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchId) return;
    api<{ messages: ChatMessage[] }>(`/matches/${matchId}/messages`)
      .then((data) => setMessages(data.messages))
      .finally(() => setLoading(false));
  }, [matchId]);

  useEffect(() => {
    const socket = getSocket();
    function onNew(msg: ChatMessage) {
      if (String(msg.matchId) === String(matchId)) {
        setMessages((prev) =>
          prev.some((m) => m.id === msg.id) ? prev : [...prev, msg],
        );
      }
    }
    socket.on('message:new', onNew);
    return () => {
      socket.off('message:new', onNew);
    };
  }, [matchId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  function send(e: FormEvent) {
    e.preventDefault();
    const body = draft.trim();
    if (!body || !matchId) return;
    const socket = getSocket();
    socket.emit('message:send', { matchId: Number(matchId), body });
    setDraft('');
  }

  return (
    <div className="page chat-page">
      <header className="topbar chat-topbar">
        <Link to="/matches" className="back">
          ›
        </Link>
        <h2>گفتگو</h2>
      </header>
      <div className="messages">
        {loading ? (
          <div className="center muted">در حال بارگذاری…</div>
        ) : messages.length === 0 ? (
          <div className="center muted">هنوز پیامی نیست. سلام کن!</div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`bubble ${m.senderId === myId ? 'mine' : 'theirs'}`}
            >
              {m.body}
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>
      <form className="composer" onSubmit={send}>
        <input
          placeholder="پیامت رو بنویس…"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit" className="btn primary" disabled={!draft.trim()}>
          ارسال
        </button>
      </form>
    </div>
  );
}
