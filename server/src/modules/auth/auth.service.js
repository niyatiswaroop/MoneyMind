const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const prisma = require('../../db/prisma');
const { jwtSecret } = require('../../config/env');
const { ApiError } = require('../../middleware/errorHandler');
const { DEFAULT_CATEGORIES } = require('../categories/defaultCategories');

const SALT_ROUNDS = 10;
const TOKEN_EXPIRY = '7d';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'INR', 'JPY', 'AUD', 'CAD'];

function issueToken(user) {
  return jwt.sign({ sub: user.id }, jwtSecret, { expiresIn: TOKEN_EXPIRY });
}

function toPublicUser(user) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    currency: user.currency,
    theme: user.theme,
  };
}

async function register({ email, password }) {
  if (!email || !EMAIL_REGEX.test(email)) {
    throw new ApiError(400, 'A valid email is required');
  }
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters');
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({ data: { email, passwordHash } });

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((category) => ({ ...category, userId: user.id })),
  });

  return { user: toPublicUser(user), token: issueToken(user) };
}

async function login({ email, password }) {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  return { user: toPublicUser(user), token: issueToken(user) };
}

async function getById(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return toPublicUser(user);
}

async function updateProfile(userId, { name, currency }) {
  const data = {};

  if (name !== undefined) {
    if (!name || !name.trim()) {
      throw new ApiError(400, 'Name is required');
    }
    if (name.trim().length > 60) {
      throw new ApiError(400, 'Name must be 60 characters or fewer');
    }
    data.name = name.trim();
  }

  if (currency !== undefined) {
    if (!SUPPORTED_CURRENCIES.includes(currency)) {
      throw new ApiError(400, `Currency must be one of: ${SUPPORTED_CURRENCIES.join(', ')}`);
    }
    data.currency = currency;
  }

  if (Object.keys(data).length === 0) {
    throw new ApiError(400, 'Nothing to update');
  }

  const user = await prisma.user.update({ where: { id: userId }, data });
  return toPublicUser(user);
}

async function changePassword(userId, { currentPassword, newPassword }) {
  if (!currentPassword || !newPassword) {
    throw new ApiError(400, 'Current and new password are required');
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, 'New password must be at least 8 characters');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
}

async function deleteAccount(userId, { password }) {
  if (!password) {
    throw new ApiError(400, 'Password is required to delete your account');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new ApiError(401, 'Password is incorrect');
  }

  await prisma.user.delete({ where: { id: userId } });
}

module.exports = {
  register,
  login,
  getById,
  updateProfile,
  changePassword,
  deleteAccount,
  SUPPORTED_CURRENCIES,
};
