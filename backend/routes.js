const express = require('express');
const router = express.Router();
const {
  signup,
  login,
  getFreeAgents,
  createTeam,
  getAllTeams,
  getTeamById,
  createRequest,
  getTeamRequests,
  resolveRequest
} = require('./controller');

router.post('/auth/login', login);
router.post('/auth/signup', signup);

router.get('/agents', getFreeAgents);

router.post('/teams', createTeam);
router.get('/teams', getAllTeams);
router.get('/teams/:id', getTeamById);

router.post('/requests', createRequest);
router.get('/teams/:teamId/requests', getTeamRequests);
router.post('/requests/:id/resolve', resolveRequest);

module.exports = router;