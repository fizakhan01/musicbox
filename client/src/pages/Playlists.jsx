import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks.js';

export default function Playlists() {
  const { data, error, reload } = useApi('/playlists');
  const [form, setForm] = useState({ name: '', description: '' });
  const [formError, setFormError] = useState('');

  const create = async (e) => {
    e.preventDefault();
    setFormError('');
    try { await api('/playlists', { method: 'POST', body: form }); setForm({ name: '', description: '' }); reload(); }
    catch (err) { setFormError(err.message); }
  };

  return (
    <>
      <h1>Your playlists</h1>
      <form className="card inline-form" onSubmit={create}>
        <input placeholder="Playlist name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
        <input placeholder="Description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="primary">Create playlist</button>
        {formError && <p className="error" role="alert">{formError}</p>}
      </form>
      {error && <p className="error">{error}</p>}
      {data?.playlists.length === 0 && <p className="empty">No playlists yet. Name one above to get started.</p>}
      <div className="moods">
        {data?.playlists.map((p) => (
          <Link key={p._id} to={`/playlists/${p._id}`} className={`tile m-${p.tracks[0]?.mood || 'default'}`}>
            <strong>{p.name}</strong><small>{p.tracks.length} songs</small>
          </Link>
        ))}
      </div>
    </>
  );
}
