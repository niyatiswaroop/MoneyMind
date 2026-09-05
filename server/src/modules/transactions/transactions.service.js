const prisma = require('../../db/prisma');
const { ApiError } = require('../../middleware/errorHandler');
const categoriesService = require('../categories/categories.service');
const recurringService = require('../recurring/recurring.service');

const VALID_TYPES = ['INCOME', 'EXPENSE'];
const VALID_PAYMENT_METHODS = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER'];

async function validate(userId, { categoryId, amount, type, date, paymentMethod }) {
  if (!categoryId) {
    throw new ApiError(400, 'categoryId is required');
  }
  if (amount === undefined || amount === null || Number.isNaN(Number(amount)) || Number(amount) <= 0) {
    throw new ApiError(400, 'amount must be a positive number');
  }
  if (!VALID_TYPES.includes(type)) {
    throw new ApiError(400, `Transaction type must be one of: ${VALID_TYPES.join(', ')}`);
  }
  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new ApiError(400, `paymentMethod must be one of: ${VALID_PAYMENT_METHODS.join(', ')}`);
  }
  if (!date || Number.isNaN(Date.parse(date))) {
    throw new ApiError(400, 'date must be a valid date');
  }

  await categoriesService.getOwned(userId, categoryId);
}

function buildWhere(userId, query) {
  const where = { userId };

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }
  if (query.paymentMethod) {
    where.paymentMethod = query.paymentMethod;
  }
  if (query.from || query.to) {
    where.date = {};
    if (query.from && !Number.isNaN(Date.parse(query.from))) {
      where.date.gte = new Date(query.from);
    }
    if (query.to && !Number.isNaN(Date.parse(query.to))) {
      where.date.lte = new Date(query.to);
    }
  }
  if (query.minAmount || query.maxAmount) {
    where.amount = {};
    if (query.minAmount && !Number.isNaN(Number(query.minAmount))) {
      where.amount.gte = Number(query.minAmount);
    }
    if (query.maxAmount && !Number.isNaN(Number(query.maxAmount))) {
      where.amount.lte = Number(query.maxAmount);
    }
  }
  if (query.keyword) {
    where.note = { contains: query.keyword, mode: 'insensitive' };
  }

  return where;
}

async function list(userId, query) {
  await recurringService.ensureGenerated(userId);
  return prisma.transaction.findMany({
    where: buildWhere(userId, query),
    include: { category: true },
    orderBy: { date: 'desc' },
  });
}

async function getOwned(userId, id) {
  const transaction = await prisma.transaction.findFirst({
    where: { id, userId },
    include: { category: true },
  });
  if (!transaction) {
    throw new ApiError(404, 'Transaction not found');
  }
  return transaction;
}

async function create(userId, data) {
  await validate(userId, data);
  return prisma.transaction.create({
    data: {
      userId,
      categoryId: data.categoryId,
      amount: data.amount,
      type: data.type,
      paymentMethod: data.paymentMethod,
      date: new Date(data.date),
      note: data.note?.trim() || null,
    },
    include: { category: true },
  });
}

async function update(userId, id, data) {
  await getOwned(userId, id);
  await validate(userId, data);
  return prisma.transaction.update({
    where: { id },
    data: {
      categoryId: data.categoryId,
      amount: data.amount,
      type: data.type,
      paymentMethod: data.paymentMethod,
      date: new Date(data.date),
      note: data.note?.trim() || null,
    },
    include: { category: true },
  });
}

async function remove(userId, id) {
  await getOwned(userId, id);
  await prisma.transaction.delete({ where: { id } });
}

module.exports = { list, getOwned, create, update, remove };
