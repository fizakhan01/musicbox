const mongoose = require('mongoose');

const playlistSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Playlist name is required'], trim: true, maxlength: 60 },
  description: { type: String, trim: true, maxlength: 200, default: '' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tracks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Track' }],
}, { timestamps: true });

playlistSchema.index({ owner: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Playlist', playlistSchema);
