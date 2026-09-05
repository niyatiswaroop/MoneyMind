const prisma = require('../../db/prisma');
const { ApiError } = require('../../middleware/errorHandler');

const VALID_TYPES = ['CREDIT', 'DEBIT', 'CASH', 'OTHER'];

function validate({ name, type }) {
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Account name is required');
  }
  if (!VALID_TYPES.includes(type)) {
    throw new ApiError(400, `Account type must be one of: ${VALID_TYPES.join(', ')}`);
  }
}

async function list(userId) {
  return prisma.account.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
}

async function getOwned(userId, id) {
  const account = await prisma.account.findFirst({ where: { id, userId } });
  if (!account) {
    throw new ApiError(404, 'Account not found');
  }
  return account;
}

async function create(userId, data) {
  validate(data);
  return prisma.account.create({
    data: { userId, name: data.name.trim(), type: data.type },
  });
}

async function update(userId, id, data) {
  await getOwned(userId, id);
  validate(data);
  return prisma.account.update({
    where: { id },
    data: { name: data.name.trim(), type: data.type },
  });
}

async function remove(userId, id) {
  await getOwned(userId, id);
  await prisma.account.delete({ where: { id } });
}

module.exports = { list, getOwned, create, update, remove };
