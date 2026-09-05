const prisma = require('../../db/prisma');
const { ApiError } = require('../../middleware/errorHandler');

const VALID_TYPES = ['INCOME', 'EXPENSE'];

function validate({ name, type }) {
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Category name is required');
  }
  if (!VALID_TYPES.includes(type)) {
    throw new ApiError(400, `Category type must be one of: ${VALID_TYPES.join(', ')}`);
  }
}

async function list(userId) {
  return prisma.category.findMany({ where: { userId }, orderBy: { createdAt: 'asc' } });
}

async function getOwned(userId, id) {
  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) {
    throw new ApiError(404, 'Category not found');
  }
  return category;
}

async function create(userId, data) {
  validate(data);
  return prisma.category.create({
    data: { userId, name: data.name.trim(), type: data.type },
  });
}

async function update(userId, id, data) {
  await getOwned(userId, id);
  validate(data);
  return prisma.category.update({
    where: { id },
    data: { name: data.name.trim(), type: data.type },
  });
}

async function remove(userId, id) {
  await getOwned(userId, id);
  await prisma.category.delete({ where: { id } });
}

module.exports = { list, getOwned, create, update, remove };
