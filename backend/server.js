import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import connectDB from './config/db.js';

// Get directory path for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables FIRST with explicit path
const envResult = dotenv.config({ path: path.join(__dirname, '.env') });
if (envResult.error) {
  console.error('❌ Error loading .env file:', envResult.error);
  console.error('📁 Looking for .env in:', path.join(__dirname, '.env'));
} else {
  console.log('✅ Environment variables loaded from .env');
  console.log(
    '📋 JWT_SECRET:',
    process.env.JWT_SECRET
      ? `✅ Set (length: ${process.env.JWT_SECRET.length})`
      : '❌ Missing'
  );
  console.log(
    '📋 ADMIN_SECRET:',
    process.env.ADMIN_SECRET
      ? `✅ Set (length: ${process.env.ADMIN_SECRET.length})`
      : '❌ Missing'
  );
  console.log('📋 MONGO_URI:', process.env.MONGO_URI ? '✅ Set' : '❌ Missing');
}

// Import routes
import authRoutes from './routes/authRoutes.js';
import teamRoutes from './routes/teamRoutes.js';
import evaluatorRoutes from './routes/evaluatorRoutes.js';
import evaluationRoutes from './routes/evaluationRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import leaderboardRoutes from './routes/leaderboardRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

// Connect to database
connectDB();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check route
app.get('/health', (req, res) => {
  res
    .status(200)
    .json({
      message: 'Server is running',
      timestamp: new Date().toISOString(),
    });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/teams', teamRoutes);
app.use('/api/evaluators', evaluatorRoutes);
app.use('/api/evaluations', evaluationRoutes);
app.use('/api/chats', chatRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});
