const transactionsService = require('./transactions.service');

async function list(req, res) {
  const transactions = await transactionsService.list(req.user.id, req.query);
  res.json({ transactions });
}

async function create(req, res) {
  const transaction = await transactionsService.create(req.user.id, req.body);
  res.status(201).json({ transaction });
}

async function update(req, res) {
  const transaction = await transactionsService.update(req.user.id, req.params.id, req.body);
  res.json({ transaction });
}

async function remove(req, res) {
  await transactionsService.remove(req.user.id, req.params.id);
  res.status(204).send();
}

module.exports = { list, create, update, remove };
