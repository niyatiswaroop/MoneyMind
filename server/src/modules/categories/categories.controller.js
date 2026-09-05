const categoriesService = require('./categories.service');

async function list(req, res) {
  const categories = await categoriesService.list(req.user.id);
  res.json({ categories });
}

async function create(req, res) {
  const category = await categoriesService.create(req.user.id, req.body);
  res.status(201).json({ category });
}

async function update(req, res) {
  const category = await categoriesService.update(req.user.id, req.params.id, req.body);
  res.json({ category });
}

async function remove(req, res) {
  await categoriesService.remove(req.user.id, req.params.id);
  res.status(204).send();
}

module.exports = { list, create, update, remove };
