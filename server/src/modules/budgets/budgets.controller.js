const budgetsService = require('./budgets.service');

async function list(req, res) {
  const budgets = await budgetsService.list(req.user.id, req.query.period);
  res.json({ budgets, period: req.query.period || budgetsService.currentPeriod() });
}

async function create(req, res) {
  const budget = await budgetsService.create(req.user.id, req.body);
  res.status(201).json({ budget });
}

async function update(req, res) {
  const budget = await budgetsService.update(req.user.id, req.params.id, req.body);
  res.json({ budget });
}

async function remove(req, res) {
  await budgetsService.remove(req.user.id, req.params.id);
  res.status(204).send();
}

module.exports = { list, create, update, remove };
