import { useState } from 'react';
import { api } from '../api.js';

export default function AddToPlaylist({ trackId }) {
  const [open, setOpen] = useState(false);
  const [lists, setLists] = useState(null);
  const [msg, setMsg] = useState('');

  const toggle = async () => {
    setMsg('');
    if (!open && !lists) {
      try { setLists((await api('/playlists')).playlists); } catch (e) { setMsg(e.message); }
    }
    setOpen(!open);
  };
  const add = async (id) => {
    try { setMsg((await api(`/playlists/${id}/tracks`, { method: 'POST', body: { trackId } })).message); }
    catch (e) { setMsg(e.message); }
  };

  return (
    <div className="addpl">
      <button className="icon" onClick={toggle} aria-label="Add to playlist" title="Add to playlist">＋</button>
      {open && (
        <div className="pop">
          {msg && <p className="pop-msg">{msg}</p>}
          {lists?.length === 0 && <p className="pop-msg">Create a playlist first.</p>}
          {lists?.map((l) => <button key={l._id} onClick={() => add(l._id)}>{l.name}</button>)}
        </div>
      )}
    </div>
  );
}
