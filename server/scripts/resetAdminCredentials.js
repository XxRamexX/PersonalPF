import 'dotenv/config';
import bcrypt from 'bcrypt';
import sequelize from '../src/config/database.js';
import Admin from '../src/models/Admin.js';

const username = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;

const resetAdminCredentials = async () => {
  if (!username || !password) {
    throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env or the hosting environment.');
  }

  await sequelize.authenticate();
  const adminCount = await Admin.count();

  if (adminCount > 1) {
    throw new Error('Multiple admin accounts exist; refusing to choose one automatically.');
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  await sequelize.transaction(async (transaction) => {
    const admin = await Admin.findOne({ order: [['id', 'ASC']], transaction });
    if (admin) {
      await admin.update({ username, password: hashedPassword }, { transaction });
    } else {
      await Admin.create({ username, password: hashedPassword }, { transaction });
    }
  });
};

try {
  await resetAdminCredentials();
  console.log('Admin credentials synchronized.');
} catch (error) {
  console.error('Unable to synchronize admin credentials:', error.message);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
