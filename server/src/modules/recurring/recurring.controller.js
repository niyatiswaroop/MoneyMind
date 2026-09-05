const recurringService = require('./recurring.service');

async function list(req, res) {
  const recurringTemplates = await recurringService.list(req.user.id);
  res.json({ recurringTemplates });
}

async function create(req, res) {
  const recurringTemplate = await recurringService.create(req.user.id, req.body);
  res.status(201).json({ recurringTemplate });
}

async function update(req, res) {
  const recurringTemplate = await recurringService.update(req.user.id, req.params.id, req.body);
  res.json({ recurringTemplate });
}

async function remove(req, res) {
  await recurringService.remove(req.user.id, req.params.id);
  res.status(204).send();
}

module.exports = { list, create, update, remove };
