import { useState } from 'react';
import { api } from '../api.js';
import { useApi, cap } from '../hooks.js';

const MOODS = ['happy', 'chill', 'sad', 'energetic', 'focus', 'romantic'];
const blank = { title: '', artist: '', album: '', genre: '', mood: 'happy', audioUrl: '', coverUrl: '' };

export default function Admin() {
  const stats = useApi('/admin/stats');
  const tracks = useApi('/tracks?limit=100');
  const [form, setForm] = useState(blank);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    try {
      await api('/tracks', { method: 'POST', body: form });
      setForm(blank); setMsg({ type: 'ok', text: 'Track added to the catalogue.' });
      tracks.reload(); stats.reload();
    } catch (err) { setMsg({ type: 'error', text: err.message }); }
  };
  const del = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    await api(`/tracks/${t._id}`, { method: 'DELETE' });
    tracks.reload(); stats.reload();
  };

  const s = stats.data;
  const max = Math.max(1, ...(s?.byGenre.map((g) => g.count) || [1]));

  return (
    <>
      <h1>Admin</h1>
      {s && (
        <div className="stats">
          {[['Listeners', s.users], ['Tracks', s.tracks], ['Total plays', s.plays]].map(([label, n]) => (
            <div className="card stat" key={label}><strong>{n}</strong><small>{label}</small></div>
          ))}
          <div className="card bars">
            {s.byGenre.map((g, i) => (
              <div className="bar" key={g.genre}><small>{g.genre}</small><span style={{ '--w': `${(g.count / max) * 100}%`, '--d': `${i * 80}ms` }} /><b>{g.count}</b></div>
            ))}
          </div>
        </div>
      )}

      <h2>Add a track</h2>
      <form className="card grid-form" onSubmit={add}>
        <input placeholder="Title" value={form.title} onChange={set('title')} required />
        <input placeholder="Artist" value={form.artist} onChange={set('artist')} required />
        <input placeholder="Album (optional)" value={form.album} onChange={set('album')} />
        <input placeholder="Genre" value={form.genre} onChange={set('genre')} required />
        <select value={form.mood} onChange={set('mood')}>{MOODS.map((m) => <option key={m} value={m}>{cap(m)}</option>)}</select>
        <input placeholder="Audio URL (https://…mp3)" value={form.audioUrl} onChange={set('audioUrl')} required />
        <input placeholder="Cover image URL (optional)" value={form.coverUrl} onChange={set('coverUrl')} />
        <button className="primary">Add track</button>
        {msg.text && <p className={msg.type === 'ok' ? 'ok' : 'error'} role="alert">{msg.text}</p>}
      </form>

      <h2>Catalogue</h2>
      <div className="list">
        {tracks.data?.tracks.map((t) => (
          <div className="row static" key={t._id}>
            <div className="meta"><strong>{t.title}</strong><small>{t.artist}</small></div>
            <span className="chip">{t.genre}</span>
            <span className={`chip mood m-${t.mood}`}>{cap(t.mood)}</span>
            <button className="ghost" onClick={() => del(t)}>Delete</button>
          </div>
        ))}
      </div>
    </>
  );
}
