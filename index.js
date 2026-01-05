require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { initDatabase, createAdminUser } = require('./database/db');
const authRouter = require('./routes/auth');
const usersRouter = require('./routes/users');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRouter);
app.use('/users', usersRouter);

// Health check
app.get('/', (req, res) => {
  res.json({
    status: 'ok',
    message: 'RBAC API with SQLite Running',
    roles: ['admin', 'user']
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err);
  const status = err.status || 500;
  res.status(status).json({ error: err.message || 'Internal Server Error' });
});

// Start server
async function start() {
  try {
    await initDatabase();
    await createAdminUser();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
      console.log(`Default admin: username=admin, password=admin123`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
