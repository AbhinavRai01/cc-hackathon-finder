const { User, Team, Request } = require('./models');

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found. Please sign up.' });

    if (password !== user.password) return res.status(400).json({ error: 'Invalid credentials.' });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const signup = async (req, res) => {
  try {
    const { email, password, name, branch, gradYear, skills } = req.body;
    if (!email.endsWith('@iitg.ac.in')) {
      return res.status(400).json({ error: 'Only @iitg.ac.in emails are allowed.' });
    }
    
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'User already exists.' });

    const user = await User.create({ email, password, name, branch, gradYear, skills });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getFreeAgents = async (req, res) => {
  try {
    const agents = await User.find({ isLookingForTeam: true, teamId: null });
    res.json(agents);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createTeam = async (req, res) => {
  try {
    const { name, hackathonName, leaderId, maxSize, requiredSkills } = req.body;
    const team = await Team.create({ name, hackathonName, leaderId, maxSize, requiredSkills });
    
    await User.findByIdAndUpdate(leaderId, { 
      teamId: team._id, 
      isLookingForTeam: false 
    });
    
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find().populate('leaderId', 'name email');
    res.json(teams);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTeamById = async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate('leaderId', 'name');
    const members = await User.find({ teamId: team._id });
    res.json({ team, members });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const createRequest = async (req, res) => {
  try {
    const { type, initiatorId, targetTeamId } = req.body;
    
    const existingReq = await Request.findOne({ 
      type, initiatorId, targetTeamId, status: 'PENDING' 
    });
    if (existingReq) {
      return res.status(400).json({ error: 'Request already exists' });
    }

    const request = await Request.create({ type, initiatorId, targetTeamId });
    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getTeamRequests = async (req, res) => {
  try {
    const { teamId } = req.params;
    const requests = await Request.find({ targetTeamId: teamId, status: 'PENDING' });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const resolveRequest = async (req, res) => {
  try {
    const { action } = req.body; 
    const request = await Request.findById(req.params.id);

    if (!request || request.status !== 'PENDING') {
      return res.status(400).json({ error: 'Invalid request' });
    }

    if (action === 'REJECT') {
      request.status = 'REJECTED';
      await request.save();
      return res.json({ success: true });
    }

    const targetTeam = await Team.findById(request.targetTeamId);
    const targetMembersCount = await User.countDocuments({ teamId: targetTeam._id });

    if (request.type === 'JOIN') {
      if (targetMembersCount >= targetTeam.maxSize) {
        return res.status(400).json({ error: 'Target team is full' });
      }
      await User.findByIdAndUpdate(request.initiatorId, { 
        teamId: targetTeam._id, 
        isLookingForTeam: false 
      });
      
    } else if (request.type === 'MERGE') {
      const initiatorTeam = await Team.findById(request.initiatorId);
      const initiatorMembersCount = await User.countDocuments({ teamId: initiatorTeam._id });
      
      if (targetMembersCount + initiatorMembersCount > targetTeam.maxSize) {
        return res.status(400).json({ error: 'Combined team exceeds max size' });
      }
      
      await User.updateMany({ teamId: initiatorTeam._id }, { teamId: targetTeam._id });
      await Team.findByIdAndDelete(initiatorTeam._id);
      await Request.deleteMany({ targetTeamId: initiatorTeam._id });
    }

    request.status = 'ACCEPTED';
    await request.save();
    res.json({ success: true });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  signup,
    login,
  getFreeAgents,
  createTeam,
  getAllTeams,
  getTeamById,
  createRequest,
  getTeamRequests,
  resolveRequest
};