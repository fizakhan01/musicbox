const mongoose = require('mongoose');

const playHistorySchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  track: { type: mongoose.Schema.Types.ObjectId, ref: 'Track', required: true },
  playedAt: { type: Date, default: Date.now },
});
playHistorySchema.index({ user: 1, playedAt: -1 });   // recently played
playHistorySchema.index({ playedAt: -1, track: 1 });  // weekly chart

module.exports = mongoose.model('PlayHistory', playHistorySchema);
