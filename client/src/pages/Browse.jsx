import { useEffect, useState } from 'react';
import { useApi, cap } from '../hooks.js';
import TrackList from '../components/TrackList.jsx';

export default function Browse() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [genre, setGenre] = useState('');
  const [mood, setMood] = useState('');
  const [page, setPage] = useState(1);
  const meta = useApi('/tracks/meta');

  useEffect(() => { const t = setTimeout(() => { setQ(search); setPage(1); }, 300); return () => clearTimeout(t); }, [search]);

  const params = new URLSearchParams({ page, limit: 12, ...(q && { search: q }), ...(genre && { genre }), ...(mood && { mood }) });
  const { data, loading, error } = useApi(`/tracks?${params}`);

  const pick = (setter, value) => (current) => { setter(current === value ? '' : value); setPage(1); };

  return (
    <>
      <h1>Browse</h1>
      <input className="search" placeholder="Search by song, artist or album" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="chips">
        {meta.data?.genres.map((g) => <button key={g} className={`chip pick ${genre === g ? 'on' : ''}`} onClick={() => pick(setGenre, g)(genre)}>{g}</button>)}
      </div>
      <div className="chips">
        {meta.data?.moods.map((m) => <button key={m} className={`chip pick m-${m} ${mood === m ? 'on' : ''}`} onClick={() => pick(setMood, m)(mood)}>{cap(m)}</button>)}
      </div>
      {error && <p className="error">{error}</p>}
      {loading && !data ? <p className="empty">Loading…</p> : <TrackList tracks={data?.tracks} empty="No songs match. Try fewer filters." />}
      {data?.pages > 1 && (
        <div className="pager">
          <button className="ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
          <span>Page {data.page} of {data.pages}</span>
          <button className="ghost" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
        </div>
      )}
    </>
  );
}
