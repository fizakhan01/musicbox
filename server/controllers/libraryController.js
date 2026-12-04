const Track = require('../models/Track');
const User = require('../models/User');
const PlayHistory = require('../models/PlayHistory');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.getLikes = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate('likedTracks');
  res.json({ tracks: user.likedTracks });
});

exports.toggleLike = asyncHandler(async (req, res) => {
  const track = await Track.findById(req.params.trackId);
  if (!track) throw new AppError('Track not found', 404);
  const liked = req.user.likedTracks.some((id) => id.equals(track._id));
  await User.updateOne({ _id: req.user._id }, liked ? { $pull: { likedTracks: track._id } } : { $addToSet: { likedTracks: track._id } });
  res.json({ liked: !liked });
});

exports.addPlay = asyncHandler(async (req, res) => {
  const track = await Track.findById(req.params.trackId);
  if (!track) throw new AppError('Track not found', 404);
  await PlayHistory.create({ user: req.user._id, track: track._id });
  res.status(201).json({ message: 'Play recorded' });
});

// Recently played: latest play per track (aggregation)
exports.getRecent = asyncHandler(async (req, res) => {
  const tracks = await PlayHistory.aggregate([
    { $match: { user: req.user._id } },
    { $sort: { playedAt: -1 } },
    { $group: { _id: '$track', lastPlayed: { $first: '$playedAt' } } },
    { $sort: { lastPlayed: -1 } },
    { $limit: 20 },
    { $lookup: { from: 'tracks', localField: '_id', foreignField: '_id', as: 'track' } },
    { $unwind: '$track' },
    { $replaceRoot: { newRoot: { $mergeObjects: ['$track', { lastPlayed: '$lastPlayed' }] } } },
  ]);
  res.json({ tracks });
});
