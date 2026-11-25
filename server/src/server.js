import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import sequelize from './config/database.js';
import { errorHandler } from './middlewares/errorHandler.js';

// Import models
import Admin from './models/Admin.js';
import Profile from './models/Profile.js';
import Skill from './models/Skill.js';
import Certificate from './models/Certificate.js';
import Project from './models/Project.js';
import ProjectComment from './models/ProjectComment.js';
import Testimonial from './models/Testimonial.js';

// Import routes
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import certificateRoutes from './routes/certificateRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import projectCommentRoutes from './routes/projectCommentRoutes.js';
import testimonialRoutes from './routes/testimonialRoutes.js';
import publicContentRoutes from './routes/publicContentRoutes.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// Serve uploaded files from the project's top-level `uploads` folder
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/comments', projectCommentRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/updates', publicContentRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ message: 'Server is running' });
});

// Error handler
app.use(errorHandler);

// Database sync and server start
console.log('== server.js loaded - PID:', process.pid);
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');

    // Run automatic schema synchronization
    // Using alter: false to avoid index conflicts. Tables will be created if they don't exist.
    console.log('ℹ️ Running sequelize.sync() to ensure tables exist');
    await sequelize.sync({ alter: false });
    console.log('✅ sequelize.sync complete');

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📍 API URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('❌ Server startup error:', error);
    process.exit(1);
  }
};

startServer();
