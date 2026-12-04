import { useAuth } from '../context/AuthContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import Cover from './Cover.jsx';
import AddToPlaylist from './AddToPlaylist.jsx';
import { cap } from '../hooks.js';

export default function TrackRow({ track, queue, rank, onRemove, onLikeChange }) {
  const { isLiked, toggleLike } = useAuth();
  const { current, playing, playTrack } = usePlayer();
  const active = current?._id === track._id;
  const liked = isLiked(track._id);

  const like = async (e) => { e.stopPropagation(); await toggleLike(track._id); onLikeChange?.(); };

  return (
    <div className={`row ${active ? 'active' : ''}`} onClick={() => playTrack(track, queue)}>
      <span className="rank">
        {active && playing ? <span className="eq"><i /><i /><i /><i /></span> : <b>{rank ?? '▶'}</b>}
      </span>
      <Cover track={track} />
      <div className="meta"><strong>{track.title}</strong><small>{track.artist}</small></div>
      <span className="chip">{track.genre}</span>
      <span className={`chip mood m-${track.mood}`}>{cap(track.mood)}</span>
      {track.plays && <span className="plays">{track.plays} plays</span>}
      <div className="actions" onClick={(e) => e.stopPropagation()}>
        <button className={`icon heart ${liked ? 'on' : ''}`} onClick={like} aria-label={liked ? 'Unlike' : 'Like'}>{liked ? '♥' : '♡'}</button>
        <AddToPlaylist trackId={track._id} />
        {onRemove && <button className="icon" onClick={() => onRemove(track)} aria-label="Remove" title="Remove">✕</button>}
      </div>
    </div>
  );
}
