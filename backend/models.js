const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, match: /@iitg\.ac\.in$/ },
  password: { type: String, required: true },
  name: { type: String, required: true },
  branch: { type: String, required: true },
  gradYear: { type: Number, required: true },
  skills: [{ type: String }],
  isLookingForTeam: { type: Boolean, default: true },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null }
});

const TeamSchema = new mongoose.Schema({
  name: { type: String, required: true },
  hackathonName: { type: String, required: true },
  leaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  maxSize: { type: Number, required: true },
  requiredSkills: [{ type: String }]
});

const RequestSchema = new mongoose.Schema({
  type: { type: String, enum: ['JOIN', 'MERGE'], required: true },
  status: { type: String, enum: ['PENDING', 'ACCEPTED', 'REJECTED'], default: 'PENDING' },
  initiatorId: { type: mongoose.Schema.Types.ObjectId, required: true },
  targetTeamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true }
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Team: mongoose.model('Team', TeamSchema),
  Request: mongoose.model('Request', RequestSchema)
};