import TrackRow from './TrackRow.jsx';

export default function TrackList({ tracks, ranked, onRemove, onLikeChange, empty = 'Nothing here yet.' }) {
  if (!tracks?.length) return <p className="empty">{empty}</p>;
  return (
    <div className="list">
      {tracks.map((t, i) => (
        <TrackRow key={t._id} track={t} queue={tracks} rank={ranked ? i + 1 : undefined} onRemove={onRemove} onLikeChange={onLikeChange} />
      ))}
    </div>
  );
}
