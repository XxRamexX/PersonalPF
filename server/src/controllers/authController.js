import Admin from '../models/Admin.js';
import bcrypt from 'bcrypt';
import { generateToken } from '../middlewares/auth.js';
import { ADMIN_USERNAME, ADMIN_PASSWORD } from '../config/constants.js';
import { seedDatabase } from '../utils/seedDatabase.js';

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password required' });
    }

    let admin = await Admin.findOne({ where: { username } });

    if (!admin) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const passwordMatch = await bcrypt.compare(password, admin.password);

    if (!passwordMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(admin.id);

    res.json({
      message: 'Login successful',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
        email: admin.email,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const initializeAdmin = async (req, res) => {
  try {
    if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
      return res.status(503).json({ message: 'Admin credentials are not configured' });
    }

    const existingAdmin = await Admin.findOne({ where: { username: ADMIN_USERNAME } });

    if (existingAdmin) {
      return res.status(400).json({ message: 'Admin already exists' });
    }

    const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, 10);

    const admin = await Admin.create({
      username: ADMIN_USERNAME,
      password: hashedPassword,
      email: 'admin@portfolio.com',
    });

    const token = generateToken(admin.id);

    res.status(201).json({
      message: 'Admin created successfully',
      token,
      admin: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyToken = (req, res) => {
  res.json({
    message: 'Token is valid',
    admin: req.admin,
  });
};

export const seedData = async (req, res) => {
  try {
    const adminId = req.admin?.adminId || 1;
    const result = await seedDatabase(adminId);
    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
