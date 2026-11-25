import mysql from 'mysql2/promise.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const loadSeedData = async () => {
  const connection = await mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '123456789',
    database: 'portfolio_db',
    multipleStatements: true
  });

  try {
    const sqlScript = fs.readFileSync(path.join(__dirname, 'seed-data.sql'), 'utf8');
    
    console.log('🔄 Cargando datos de ejemplo...');
    await connection.query(sqlScript);
    console.log('✅ Datos de ejemplo cargados exitosamente');
    
  } catch (error) {
    console.error('❌ Error al cargar datos:', error.message);
  } finally {
    await connection.end();
  }
};

loadSeedData();
