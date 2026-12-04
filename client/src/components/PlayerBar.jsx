import { usePlayer } from '../context/PlayerContext.jsx';
import { fmtTime } from '../hooks.js';

export default function PlayerBar() {
  const { current, playing, time, duration, volume, toggle, next, prev, seek, setVolume } = usePlayer();
  const pct = duration ? (time / duration) * 100 : 0;

  return (
    <footer className="player">
      <div className="now">
        <div className={`vinyl ${playing ? 'spin' : ''} m-${current?.mood || 'default'}`}><i /></div>
        <div className="meta">
          <strong>{current ? current.title : 'Nothing playing'}</strong>
          <small>{current ? current.artist : 'Pick a song and the record starts to spin'}</small>
        </div>
      </div>
      <div className="deck">
        <div className="buttons">
          <button className="icon" onClick={prev} disabled={!current} aria-label="Previous">⏮</button>
          <button className="play" onClick={toggle} disabled={!current} aria-label={playing ? 'Pause' : 'Play'}>{playing ? '❚❚' : '▶'}</button>
          <button className="icon" onClick={next} disabled={!current} aria-label="Next">⏭</button>
        </div>
        <div className="seek">
          <small>{fmtTime(time)}</small>
          <input type="range" min="0" max={duration || 0} step="0.1" value={time} style={{ '--pct': `${pct}%` }}
            onChange={(e) => seek(Number(e.target.value))} disabled={!current} aria-label="Seek" />
          <small>{fmtTime(duration)}</small>
        </div>
      </div>
      <div className="vol">
        <span aria-hidden>🔈</span>
        <input type="range" min="0" max="1" step="0.01" value={volume} style={{ '--pct': `${volume * 100}%` }}
          onChange={(e) => setVolume(Number(e.target.value))} aria-label="Volume" />
      </div>
    </footer>
  );
}
