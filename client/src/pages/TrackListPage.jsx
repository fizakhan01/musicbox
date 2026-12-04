import { useApi } from '../hooks.js';
import { usePlayer } from '../context/PlayerContext.jsx';
import TrackList from '../components/TrackList.jsx';

export default function TrackListPage({ title, path, empty }) {
  const { data, error, reload } = useApi(path);
  const { playTrack } = usePlayer();
  const tracks = data?.tracks || [];
  return (
    <>
      <section className="banner m-default">
        <h1>{title}</h1>
        {tracks.length > 0 && <button className="primary" onClick={() => playTrack(tracks[0], tracks)}>Play all</button>}
      </section>
      {error && <p className="error">{error}</p>}
      <TrackList tracks={tracks} empty={empty} onLikeChange={reload} />
    </>
  );
}
