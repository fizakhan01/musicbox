const Playlist = require('../models/Playlist');
const Track = require('../models/Track');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const getOwned = async (id, userId) => {
  const playlist = await Playlist.findById(id);
  if (!playlist) throw new AppError('Playlist not found', 404);
  if (!playlist.owner.equals(userId)) throw new AppError('This playlist belongs to someone else', 403);
  return playlist;
};

exports.list = asyncHandler(async (req, res) => {
  const playlists = await Playlist.find({ owner: req.user._id }).sort({ createdAt: -1 }).populate('tracks', 'mood');
  res.json({ playlists });
});

exports.create = asyncHandler(async (req, res) => {
  const playlist = await Playlist.create({ name: req.body.name, description: req.body.description, owner: req.user._id });
  res.status(201).json({ playlist });
});

exports.getOne = asyncHandler(async (req, res) => {
  const playlist = await getOwned(req.params.id, req.user._id);
  await playlist.populate('tracks');
  res.json({ playlist });
});

exports.update = asyncHandler(async (req, res) => {
  const playlist = await getOwned(req.params.id, req.user._id);
  if (req.body.name !== undefined) playlist.name = req.body.name;
  if (req.body.description !== undefined) playlist.description = req.body.description;
  await playlist.save();
  res.json({ playlist });
});

exports.remove = asyncHandler(async (req, res) => {
  const playlist = await getOwned(req.params.id, req.user._id);
  await playlist.deleteOne();
  res.json({ message: 'Playlist deleted' });
});

exports.addTrack = asyncHandler(async (req, res) => {
  const playlist = await getOwned(req.params.id, req.user._id);
  const track = await Track.findById(req.body.trackId);
  if (!track) throw new AppError('Track not found', 404);
  await Playlist.updateOne({ _id: playlist._id }, { $addToSet: { tracks: track._id } });
  res.json({ message: `Added "${track.title}" to ${playlist.name}` });
});

exports.removeTrack = asyncHandler(async (req, res) => {
  const playlist = await getOwned(req.params.id, req.user._id);
  await Playlist.updateOne({ _id: playlist._id }, { $pull: { tracks: req.params.trackId } });
  res.json({ message: 'Removed from playlist' });
});
