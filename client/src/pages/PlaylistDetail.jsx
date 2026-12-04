import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApi } from '../hooks.js';
import { usePlayer } from '../context/PlayerContext.jsx';
import TrackList from '../components/TrackList.jsx';

export default function PlaylistDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, error, reload } = useApi(`/playlists/${id}`);
  const { playTrack } = usePlayer();
  const playlist = data?.playlist;

  const removeTrack = async (t) => { await api(`/playlists/${id}/tracks/${t._id}`, { method: 'DELETE' }); reload(); };
  const deleteList = async () => {
    if (!window.confirm('Delete this playlist?')) return;
    await api(`/playlists/${id}`, { method: 'DELETE' });
    navigate('/playlists');
  };

  if (error) return <p className="error">{error}</p>;
  if (!playlist) return <p className="empty">Loading…</p>;
  return (
    <>
      <section className="banner m-default">
        <h1>{playlist.name}</h1>
        <p>{playlist.description || `${playlist.tracks.length} songs`}</p>
        <div className="banner-actions">
          {playlist.tracks.length > 0 && <button className="primary" onClick={() => playTrack(playlist.tracks[0], playlist.tracks)}>Play</button>}
          <button className="ghost" onClick={deleteList}>Delete playlist</button>
        </div>
      </section>
      <TrackList tracks={playlist.tracks} onRemove={removeTrack} empty="Empty for now. Use the ＋ button on any song to add it here." />
    </>
  );
}
