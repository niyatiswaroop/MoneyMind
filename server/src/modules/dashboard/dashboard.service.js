const prisma = require('../../db/prisma');
const recurringService = require('../recurring/recurring.service');

function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function monthLabel(date) {
  return date.toLocaleString('en-US', { month: 'short' });
}

function startOfMonth(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

async function getSummary(userId) {
  await recurringService.ensureGenerated(userId);
  const now = new Date();
  const currentMonthStart = startOfMonth(now);
  const nextMonthStart = new Date(now.getFullYear(), now.getMonth() + 1, 1);
  const sixMonthsAgoStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

  const [transactionsInWindow, recentTransactions, currentPeriodBudgets] = await Promise.all([
    prisma.transaction.findMany({
      where: { userId, date: { gte: sixMonthsAgoStart, lt: nextMonthStart } },
      select: { amount: true, type: true, date: true, categoryId: true },
    }),
    prisma.transaction.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: 5,
      include: { category: true },
    }),
    prisma.budget.findMany({ where: { userId, period: monthKey(now) } }),
  ]);

  const trendBuckets = [];
  for (let i = 5; i >= 0; i--) {
    const bucketDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    trendBuckets.push({ key: monthKey(bucketDate), label: monthLabel(bucketDate), income: 0, expenses: 0 });
  }
  const bucketByKey = Object.fromEntries(trendBuckets.map((bucket) => [bucket.key, bucket]));

  const budgetedCategoryIds = new Set(currentPeriodBudgets.map((budget) => budget.categoryId));

  let totalIncome = 0;
  let totalExpenses = 0;
  let budgetUsedAmount = 0;

  for (const tx of transactionsInWindow) {
    const amount = Number(tx.amount);
    const bucket = bucketByKey[monthKey(tx.date)];
    if (bucket) {
      if (tx.type === 'INCOME') bucket.income += amount;
      else bucket.expenses += amount;
    }

    const isCurrentMonth = tx.date >= currentMonthStart && tx.date < nextMonthStart;
    if (isCurrentMonth) {
      if (tx.type === 'INCOME') {
        totalIncome += amount;
      } else {
        totalExpenses += amount;
        if (budgetedCategoryIds.has(tx.categoryId)) {
          budgetUsedAmount += amount;
        }
      }
    }
  }

  const netSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (netSavings / totalIncome) * 100 : 0;
  const totalBudget = currentPeriodBudgets.reduce((sum, budget) => sum + Number(budget.amount), 0);

  return {
    totalIncome,
    totalExpenses,
    netSavings,
    savingsRate,
    budget: {
      used: budgetUsedAmount,
      total: totalBudget,
      percent: totalBudget > 0 ? (budgetUsedAmount / totalBudget) * 100 : 0,
    },
    monthlyTrend: trendBuckets.map(({ label, income, expenses }) => ({ label, income, expenses })),
    recentTransactions,
  };
}

module.exports = { getSummary };
