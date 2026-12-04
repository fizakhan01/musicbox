import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { usePlayer } from '../context/PlayerContext.jsx';
import { useApi, cap } from '../hooks.js';
import TrackList from '../components/TrackList.jsx';

const greeting = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };

export default function Home() {
  const { user } = useAuth();
  const { playTrack } = usePlayer();
  const top = useApi('/tracks/top');
  const moods = useApi('/tracks/mood-playlists');
  const recent = useApi('/library/recent');
  const topTracks = top.data?.tracks || [];

  return (
    <>
      <section className="hero">
        <div className="wave" aria-hidden>{Array.from({ length: 56 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
        <h1>{greeting()}, {user.name.split(' ')[0]}.</h1>
        <p>Pick a mood and the whole app changes colour with it.</p>
        {topTracks.length > 0 && <button className="primary" onClick={() => playTrack(topTracks[0], topTracks)}>Play this week’s top 10</button>}
      </section>

      <h2>Pick a mood</h2>
      {moods.error && <p className="error">{moods.error}</p>}
      <div className="moods">
        {moods.data?.moods.map((m) => (
          <Link key={m.mood} to={`/mood/${m.mood}`} className={`tile m-${m.mood}`}>
            <strong>{cap(m.mood)}</strong><small>{m.count} songs</small>
          </Link>
        ))}
      </div>

      <h2>Top 10 this week</h2>
      {top.error && <p className="error">{top.error}</p>}
      <TrackList tracks={topTracks} ranked empty="No plays this week yet. Start listening to build the chart." />

      <h2>Recently played</h2>
      <TrackList tracks={recent.data?.tracks?.slice(0, 5)} empty="Songs you play will appear here." />
    </>
  );
}
