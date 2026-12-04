import { useParams } from 'react-router-dom';
import { useApi, cap } from '../hooks.js';
import { usePlayer } from '../context/PlayerContext.jsx';
import TrackList from '../components/TrackList.jsx';

export default function MoodPage() {
  const { mood } = useParams();
  const { data, error } = useApi(`/tracks?mood=${encodeURIComponent(mood)}&limit=50`);
  const { playTrack } = usePlayer();
  const tracks = data?.tracks || [];

  return (
    <>
      <section className={`banner m-${mood}`}>
        <h1>{cap(mood)} mix</h1>
        <p>Built automatically from every {mood} song in the catalogue.</p>
        {tracks.length > 0 && <button className="primary" onClick={() => playTrack(tracks[0], tracks)}>Play mix</button>}
      </section>
      {error && <p className="error">{error}</p>}
      <TrackList tracks={tracks} empty="No songs for this mood yet." />
    </>
  );
}
