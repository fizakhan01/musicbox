require('dotenv').config();
require('dns').setServers(['8.8.8.8', '1.1.1.1']);
const mongoose = require('mongoose');
const User = require('./models/User');
const Track = require('./models/Track');
const Playlist = require('./models/Playlist');
const PlayHistory = require('./models/PlayHistory');

const audio = (n) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`; // free demo audio
const songs = [
  ['Golden Hour Drive', 'Sunbeam Club', 'Pop', 'happy'], ['Neon Pulse', 'Voltage Kids', 'Electronic', 'energetic'],
  ['Slow Rain on Glass', 'Mira Vale', 'Lo-fi', 'chill'], ['Paper Boats', 'The Quiet Orchard', 'Acoustic', 'sad'],
  ['Midnight Study Loop', 'Kettle & Keys', 'Lo-fi', 'focus'], ['Last Train Home', 'Harbor Lights', 'Rock', 'sad'],
  ['Sugar Rush', 'Pixel Parade', 'Pop', 'happy'], ['Velvet Hours', 'Noor & The Strings', 'Jazz', 'romantic'],
  ['Overdrive', 'Ironbell', 'Rock', 'energetic'], ['Cloud Atlas', 'Aster Moon', 'Electronic', 'chill'],
  ['Letters Never Sent', 'Elan Rivers', 'Acoustic', 'romantic'], ['Deep Work', 'Monolith Radio', 'Electronic', 'focus'],
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([User.deleteMany(), Track.deleteMany(), Playlist.deleteMany(), PlayHistory.deleteMany()]);
  const admin = await User.create({ name: 'Admin', email: 'admin@musicbox.dev', password: 'Admin@123', role: 'admin' });
  const listener = await User.create({ name: 'Demo Listener', email: 'listener@musicbox.dev', password: 'Listen@123' });
  const tracks = await Track.insertMany(songs.map(([title, artist, genre, mood], i) => ({
    title, artist, genre, mood, album: 'MusicBox Sessions', audioUrl: audio(i + 1), addedBy: admin._id,
  })));
  const plays = Array.from({ length: 80 }, () => ({
    user: listener._id,
    track: tracks[Math.floor(Math.pow(Math.random(), 1.8) * tracks.length)]._id, // some tracks get more plays
    playedAt: new Date(Date.now() - Math.random() * 7 * 24 * 3600 * 1000),
  }));
  await PlayHistory.insertMany(plays);
  await Playlist.create({ name: 'Late Night Coding', description: 'Headphones on, world off.', owner: listener._id, tracks: tracks.filter((t) => t.mood === 'focus').map((t) => t._id) });
  console.log('Seeded.\n  admin:    admin@musicbox.dev / Admin@123\n  listener: listener@musicbox.dev / Listen@123');
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
