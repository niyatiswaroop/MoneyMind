const dashboardService = require('./dashboard.service');

async function summary(req, res) {
  const data = await dashboardService.getSummary(req.user.id);
  res.json(data);
}

module.exports = { summary };
