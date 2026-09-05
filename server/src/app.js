const express = require('express');
const cors = require('cors');
const { notFoundHandler, errorHandler } = require('./middleware/errorHandler');

const authRoutes = require('./modules/auth/auth.routes');
const accountsRoutes = require('./modules/accounts/accounts.routes');
const categoriesRoutes = require('./modules/categories/categories.routes');
const transactionsRoutes = require('./modules/transactions/transactions.routes');
const recurringRoutes = require('./modules/recurring/recurring.routes');
const budgetsRoutes = require('./modules/budgets/budgets.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const exportRoutes = require('./modules/export/export.routes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/accounts', accountsRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/transactions', transactionsRoutes);
app.use('/api/recurring', recurringRoutes);
app.use('/api/budgets', budgetsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/export', exportRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
