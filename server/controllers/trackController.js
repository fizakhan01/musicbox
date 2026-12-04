const Track = require('../models/Track');
const User = require('../models/User');
const Playlist = require('../models/Playlist');
const PlayHistory = require('../models/PlayHistory');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// GET /api/tracks?search=&genre=&mood=&page=&limit=
exports.getTracks = asyncHandler(async (req, res) => {
  const { search, genre, mood } = req.query;
  const page = Math.max(parseInt(req.query.page) || 1, 1);
  const limit = Math.min(parseInt(req.query.limit) || 20, 100);
  const filter = {};
  if (genre) filter.genre = genre;
  if (mood) filter.mood = mood;
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { artist: rx }, { album: rx }];
  }
  const [tracks, total] = await Promise.all([
    Track.find(filter).sort({ createdAt: -1, title: 1 }).skip((page - 1) * limit).limit(limit),
    Track.countDocuments(filter),
  ]);
  res.json({ tracks, total, page, pages: Math.ceil(total / limit) });
});

exports.getMeta = asyncHandler(async (req, res) => {
  const [genres, moods] = await Promise.all([Track.distinct('genre'), Track.distinct('mood')]);
  res.json({ genres: genres.sort(), moods: moods.sort() });
});

// Auto-built mood playlists: group the catalogue by mood (aggregation)
exports.getMoodPlaylists = asyncHandler(async (req, res) => {
  const moods = await Track.aggregate([
    { $group: { _id: '$mood', count: { $sum: 1 }, tracks: { $push: '$$ROOT' } } },
    { $project: { _id: 0, mood: '$_id', count: 1, tracks: { $slice: ['$tracks', 20] } } },
    { $sort: { mood: 1 } },
  ]);
  res.json({ moods });
});

// "Top 10 this week": most plays in the last 7 days (aggregation + $lookup)
exports.getTopTracks = asyncHandler(async (req, res) => {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const tracks = await PlayHistory.aggregate([
    { $match: { playedAt: { $gte: since } } },
    { $group: { _id: '$track', plays: { $sum: 1 } } },
    { $sort: { plays: -1, _id: 1 } },
    { $limit: 10 },
    { $lookup: { from: 'tracks', localField: '_id', foreignField: '_id', as: 'track' } },
    { $unwind: '$track' },
    { $replaceRoot: { newRoot: { $mergeObjects: ['$track', { plays: '$plays' }] } } },
  ]);
  res.json({ tracks });
});

exports.getTrack = asyncHandler(async (req, res) => {
  const track = await Track.findById(req.params.id);
  if (!track) throw new AppError('Track not found', 404);
  res.json({ track });
});

// Admin only (see routes)
exports.createTrack = asyncHandler(async (req, res) => {
  const { title, artist, album, genre, mood, audioUrl, coverUrl } = req.body;
  const track = await Track.create({ title, artist, album, genre, mood, audioUrl, coverUrl, addedBy: req.user._id });
  res.status(201).json({ track });
});

exports.updateTrack = asyncHandler(async (req, res) => {
  const allowed = ['title', 'artist', 'album', 'genre', 'mood', 'audioUrl', 'coverUrl'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([k]) => allowed.includes(k)));
  const track = await Track.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
  if (!track) throw new AppError('Track not found', 404);
  res.json({ track });
});

exports.deleteTrack = asyncHandler(async (req, res) => {
  const track = await Track.findByIdAndDelete(req.params.id);
  if (!track) throw new AppError('Track not found', 404);
  await Promise.all([
    PlayHistory.deleteMany({ track: track._id }),
    Playlist.updateMany({}, { $pull: { tracks: track._id } }),
    User.updateMany({}, { $pull: { likedTracks: track._id } }),
  ]);
  res.json({ message: 'Track deleted' });
});

exports.getStats = asyncHandler(async (req, res) => {
  const [users, tracks, plays, byGenre] = await Promise.all([
    User.countDocuments(), Track.countDocuments(), PlayHistory.countDocuments(),
    Track.aggregate([{ $group: { _id: '$genre', count: { $sum: 1 } } }, { $sort: { count: -1 } }]),
  ]);
  res.json({ users, tracks, plays, byGenre: byGenre.map((g) => ({ genre: g._id, count: g.count })) });
});
