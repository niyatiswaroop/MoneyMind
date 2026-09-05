const prisma = require('../../db/prisma');
const { ApiError } = require('../../middleware/errorHandler');
const categoriesService = require('../categories/categories.service');

const VALID_TYPES = ['INCOME', 'EXPENSE'];
const VALID_FREQUENCIES = ['DAILY', 'WEEKLY', 'MONTHLY', 'YEARLY'];
const VALID_PAYMENT_METHODS = ['CASH', 'CREDIT_CARD', 'DEBIT_CARD', 'BANK_TRANSFER'];
const MAX_GENERATED_PER_TEMPLATE = 500;

function stepDate(date, frequency) {
  const next = new Date(date);
  switch (frequency) {
    case 'DAILY':
      next.setDate(next.getDate() + 1);
      break;
    case 'WEEKLY':
      next.setDate(next.getDate() + 7);
      break;
    case 'MONTHLY':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'YEARLY':
      next.setFullYear(next.getFullYear() + 1);
      break;
  }
  return next;
}

async function validate(userId, { categoryId, amount, type, frequency, startDate, endDate, paymentMethod }) {
  if (!categoryId) throw new ApiError(400, 'categoryId is required');
  if (amount === undefined || amount === null || Number.isNaN(Number(amount)) || Number(amount) <= 0) {
    throw new ApiError(400, 'amount must be a positive number');
  }
  if (!VALID_TYPES.includes(type)) {
    throw new ApiError(400, `type must be one of: ${VALID_TYPES.join(', ')}`);
  }
  if (!VALID_PAYMENT_METHODS.includes(paymentMethod)) {
    throw new ApiError(400, `paymentMethod must be one of: ${VALID_PAYMENT_METHODS.join(', ')}`);
  }
  if (!VALID_FREQUENCIES.includes(frequency)) {
    throw new ApiError(400, `frequency must be one of: ${VALID_FREQUENCIES.join(', ')}`);
  }
  if (!startDate || Number.isNaN(Date.parse(startDate))) {
    throw new ApiError(400, 'startDate must be a valid date');
  }
  if (endDate && Number.isNaN(Date.parse(endDate))) {
    throw new ApiError(400, 'endDate must be a valid date');
  }

  await categoriesService.getOwned(userId, categoryId);
}

async function generateForTemplate(template, today) {
  let cursor = template.lastGeneratedDate
    ? stepDate(template.lastGeneratedDate, template.frequency)
    : new Date(template.startDate);

  const occurrences = [];
  while (
    cursor <= today &&
    (!template.endDate || cursor <= template.endDate) &&
    occurrences.length < MAX_GENERATED_PER_TEMPLATE
  ) {
    occurrences.push(new Date(cursor));
    cursor = stepDate(cursor, template.frequency);
  }

  if (occurrences.length === 0) return;

  await prisma.$transaction([
    prisma.transaction.createMany({
      data: occurrences.map((date) => ({
        userId: template.userId,
        categoryId: template.categoryId,
        amount: template.amount,
        type: template.type,
        paymentMethod: template.paymentMethod,
        date,
        note: template.note,
        recurringTemplateId: template.id,
      })),
    }),
    prisma.recurringTemplate.update({
      where: { id: template.id },
      data: { lastGeneratedDate: occurrences[occurrences.length - 1] },
    }),
  ]);
}

async function ensureGenerated(userId) {
  const today = new Date();
  const templates = await prisma.recurringTemplate.findMany({
    where: { userId, startDate: { lte: today } },
  });

  for (const template of templates) {
    await generateForTemplate(template, today);
  }
}

async function list(userId) {
  await ensureGenerated(userId);
  return prisma.recurringTemplate.findMany({
    where: { userId },
    include: { category: true },
    orderBy: { createdAt: 'asc' },
  });
}

async function getOwned(userId, id) {
  const template = await prisma.recurringTemplate.findFirst({ where: { id, userId } });
  if (!template) {
    throw new ApiError(404, 'Recurring template not found');
  }
  return template;
}

async function create(userId, data) {
  await validate(userId, data);
  return prisma.recurringTemplate.create({
    data: {
      userId,
      categoryId: data.categoryId,
      amount: data.amount,
      type: data.type,
      paymentMethod: data.paymentMethod,
      frequency: data.frequency,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      note: data.note?.trim() || null,
    },
    include: { category: true },
  });
}

async function update(userId, id, data) {
  await getOwned(userId, id);
  await validate(userId, data);
  return prisma.recurringTemplate.update({
    where: { id },
    data: {
      categoryId: data.categoryId,
      amount: data.amount,
      type: data.type,
      paymentMethod: data.paymentMethod,
      frequency: data.frequency,
      startDate: new Date(data.startDate),
      endDate: data.endDate ? new Date(data.endDate) : null,
      note: data.note?.trim() || null,
    },
    include: { category: true },
  });
}

async function remove(userId, id) {
  await getOwned(userId, id);
  await prisma.recurringTemplate.delete({ where: { id } });
}

module.exports = { list, create, update, remove, ensureGenerated };
