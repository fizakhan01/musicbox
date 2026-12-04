const mongoose = require('mongoose');
const MOODS = ['happy', 'chill', 'sad', 'energetic', 'focus', 'romantic'];

const trackSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 100 },
  artist: { type: String, required: [true, 'Artist is required'], trim: true, maxlength: 100 },
  album: { type: String, trim: true, default: 'Single' },
  genre: { type: String, required: [true, 'Genre is required'], trim: true },
  mood: { type: String, required: [true, 'Mood is required'], enum: { values: MOODS, message: 'Mood must be one of: ' + MOODS.join(', ') } },
  audioUrl: { type: String, required: [true, 'Audio URL is required'], match: [/^https?:\/\/.+/, 'Audio URL must start with http(s)://'] },
  coverUrl: { type: String, default: '' },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

trackSchema.index({ mood: 1, genre: 1 });                      // fast mood/genre filters
trackSchema.index({ title: 1, artist: 1 }, { unique: true });  // no duplicate songs
trackSchema.statics.MOODS = MOODS;

module.exports = mongoose.model('Track', trackSchema);
