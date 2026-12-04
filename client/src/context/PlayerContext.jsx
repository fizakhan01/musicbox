import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../api.js';
import { useAuth } from './AuthContext.jsx';

const PlayerContext = createContext(null);
export const usePlayer = () => useContext(PlayerContext);

export function PlayerProvider({ children }) {
  const { user } = useAuth();
  const audioRef = useRef(null);
  if (!audioRef.current) audioRef.current = new Audio();
  const queueRef = useRef([]);
  const indexRef = useRef(-1);
  const nextRef = useRef(() => {});

  const [queue, setQueue] = useState([]);
  const [index, setIndex] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const current = queue[index] || null;

  useEffect(() => {
    const a = audioRef.current;
    a.volume = 0.8;
    const on = {
      timeupdate: () => setTime(a.currentTime),
      loadedmetadata: () => setDuration(a.duration || 0),
      play: () => setPlaying(true),
      pause: () => setPlaying(false),
      ended: () => nextRef.current(),
    };
    Object.entries(on).forEach(([e, fn]) => a.addEventListener(e, fn));
    return () => Object.entries(on).forEach(([e, fn]) => a.removeEventListener(e, fn));
  }, []);

  // the whole app takes on the colour of the current track's mood
  useEffect(() => { document.documentElement.dataset.mood = current?.mood || 'default'; }, [current]);

  useEffect(() => { // logged out -> stop music
    if (!user) { audioRef.current.pause(); queueRef.current = []; indexRef.current = -1; setQueue([]); setIndex(-1); }
  }, [user]);

  const playAt = (i, q = queueRef.current) => {
    const track = q[i];
    if (!track) return;
    queueRef.current = q; indexRef.current = i;
    setQueue(q); setIndex(i);
    const a = audioRef.current;
    a.src = track.audioUrl;
    a.play().catch(() => setPlaying(false));
    api(`/library/recent/${track._id}`, { method: 'POST' }).catch(() => {});
  };

  const playTrack = (track, list) => {
    if (current && current._id === track._id) return toggle();
    const q = list && list.length ? list : [track];
    playAt(Math.max(q.findIndex((t) => t._id === track._id), 0), q);
  };
  const toggle = () => { const a = audioRef.current; if (!a.src) return; a.paused ? a.play() : a.pause(); };
  const next = () => {
    const n = indexRef.current + 1;
    if (n < queueRef.current.length) playAt(n); else audioRef.current.pause();
  };
  nextRef.current = next;
  const prev = () => {
    const a = audioRef.current;
    if (a.currentTime > 3) a.currentTime = 0; else playAt(Math.max(indexRef.current - 1, 0));
  };
  const seek = (v) => { audioRef.current.currentTime = v; setTime(v); };
  const setVolume = (v) => { audioRef.current.volume = v; setVolumeState(v); };

  return (
    <PlayerContext.Provider value={{ current, playing, time, duration, volume, playTrack, toggle, next, prev, seek, setVolume }}>
      {children}
    </PlayerContext.Provider>
  );
}
