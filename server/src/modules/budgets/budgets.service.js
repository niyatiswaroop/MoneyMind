const prisma = require('../../db/prisma');
const { ApiError } = require('../../middleware/errorHandler');
const categoriesService = require('../categories/categories.service');

const PERIOD_REGEX = /^\d{4}-\d{2}$/;

function currentPeriod() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function periodRange(period) {
  const [year, month] = period.split('-').map(Number);
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 1);
  return { start, end };
}

async function validate(userId, { categoryId, amount, period }) {
  if (!categoryId) throw new ApiError(400, 'categoryId is required');
  if (amount === undefined || amount === null || Number.isNaN(Number(amount)) || Number(amount) <= 0) {
    throw new ApiError(400, 'amount must be a positive number');
  }
  if (period && !PERIOD_REGEX.test(period)) {
    throw new ApiError(400, 'period must be in YYYY-MM format');
  }

  await categoriesService.getOwned(userId, categoryId);
}

async function withSpend(userId, budgets) {
  return Promise.all(
    budgets.map(async (budget) => {
      const { start, end } = periodRange(budget.period);
      const result = await prisma.transaction.aggregate({
        where: {
          userId,
          categoryId: budget.categoryId,
          type: 'EXPENSE',
          date: { gte: start, lt: end },
        },
        _sum: { amount: true },
      });
      const spent = Number(result._sum.amount || 0);
      const amount = Number(budget.amount);
      return {
        ...budget,
        spent,
        percent: amount > 0 ? (spent / amount) * 100 : 0,
      };
    })
  );
}

async function list(userId, period) {
  const targetPeriod = period && PERIOD_REGEX.test(period) ? period : currentPeriod();
  const budgets = await prisma.budget.findMany({
    where: { userId, period: targetPeriod },
    include: { category: true },
    orderBy: { createdAt: 'asc' },
  });
  return withSpend(userId, budgets);
}

async function getOwned(userId, id) {
  const budget = await prisma.budget.findFirst({ where: { id, userId } });
  if (!budget) {
    throw new ApiError(404, 'Budget not found');
  }
  return budget;
}

async function create(userId, data) {
  const period = data.period || currentPeriod();
  await validate(userId, { ...data, period });

  const existing = await prisma.budget.findUnique({
    where: { userId_categoryId_period: { userId, categoryId: data.categoryId, period } },
  });
  if (existing) {
    throw new ApiError(409, 'A budget for this category and period already exists');
  }

  const budget = await prisma.budget.create({
    data: { userId, categoryId: data.categoryId, amount: data.amount, period },
    include: { category: true },
  });
  const [withSpendData] = await withSpend(userId, [budget]);
  return withSpendData;
}

async function update(userId, id, data) {
  const existing = await getOwned(userId, id);
  await validate(userId, { categoryId: existing.categoryId, amount: data.amount, period: existing.period });

  const budget = await prisma.budget.update({
    where: { id },
    data: { amount: data.amount },
    include: { category: true },
  });
  const [withSpendData] = await withSpend(userId, [budget]);
  return withSpendData;
}

async function remove(userId, id) {
  await getOwned(userId, id);
  await prisma.budget.delete({ where: { id } });
}

module.exports = { list, create, update, remove, currentPeriod };
