const authService = require('./auth.service');

async function register(req, res) {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

async function login(req, res) {
  const result = await authService.login(req.body);
  res.json(result);
}

async function me(req, res) {
  const user = await authService.getById(req.user.id);
  res.json({ user });
}

async function updateMe(req, res) {
  const user = await authService.updateProfile(req.user.id, req.body);
  res.json({ user });
}

async function changePassword(req, res) {
  await authService.changePassword(req.user.id, req.body);
  res.status(204).send();
}

async function deleteAccount(req, res) {
  await authService.deleteAccount(req.user.id, req.body);
  res.status(204).send();
}

module.exports = { register, login, me, updateMe, changePassword, deleteAccount };
