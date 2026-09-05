const accountsService = require('./accounts.service');

async function list(req, res) {
  const accounts = await accountsService.list(req.user.id);
  res.json({ accounts });
}

async function create(req, res) {
  const account = await accountsService.create(req.user.id, req.body);
  res.status(201).json({ account });
}

async function update(req, res) {
  const account = await accountsService.update(req.user.id, req.params.id, req.body);
  res.json({ account });
}

async function remove(req, res) {
  await accountsService.remove(req.user.id, req.params.id);
  res.status(204).send();
}

module.exports = { list, create, update, remove };
