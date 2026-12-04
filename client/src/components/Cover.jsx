export default function Cover({ track, size = 44 }) {
  return (
    <div className={`cover m-${track?.mood || 'default'}`} style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {track?.coverUrl ? <img src={track.coverUrl} alt="" /> : <span>{(track?.title || '♪').charAt(0)}</span>}
    </div>
  );
}
