import fs from 'fs';
import path from 'path';
import sequelize from '../../src/config/database.js';
import { Sequelize } from 'sequelize';

const migrationsDir = path.join(process.cwd(), 'server', 'migrations');

const run = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connected for migrations');

    const files = fs.existsSync(migrationsDir)
      ? fs.readdirSync(migrationsDir).filter((f) => f.endsWith('.js'))
      : [];

    files.sort();

    const queryInterface = sequelize.getQueryInterface();

    for (const file of files) {
      const migrationPath = path.join(migrationsDir, file);
      console.log('-> Running migration:', file);
      const mod = await import(`file://${migrationPath}`);
      if (mod && typeof mod.up === 'function') {
        await mod.up(queryInterface, Sequelize);
        console.log('   ✔ OK');
      } else {
        console.log('   - skipped (no up)');
      }
    }

    console.log('All migrations processed');
    process.exit(0);
  } catch (err) {
    console.error('Migration runner error:', err);
    process.exit(1);
  }
};

run();
