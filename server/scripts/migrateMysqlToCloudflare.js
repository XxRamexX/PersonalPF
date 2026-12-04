import { spawnSync } from 'node:child_process';
import { mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

const serverDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const uploadDirectory = path.join(serverDirectory, 'uploads');
const wranglerCli = path.join(serverDirectory, 'node_modules', 'wrangler', 'bin', 'wrangler.js');
const bucketName = 'theyammatos-assets';
const databaseName = 'personalpf';

dotenv.config({ path: path.join(serverDirectory, '.env') });

const tables = [
  {
    name: 'skills',
    columns: ['id', 'name', 'icon', 'category', 'sort_order', 'created_at', 'updated_at'],
    sourceOrder: '`order`',
  },
  {
    name: 'certificates',
    columns: [
      'id', 'title', 'issuer', 'issue_date', 'expiration_date', 'credential_id',
      'credential_url', 'certificate_file', 'certificate_image', 'description',
      'sort_order', 'created_at', 'updated_at',
    ],
    sourceOrder: '`order`',
  },
  {
    name: 'projects',
    columns: [
      'id', 'title', 'description', 'short_description', 'cover_image', 'technologies',
      'github_url', 'live_url', 'video_url', 'video_file', 'is_pentest',
      'sort_order', 'created_at', 'updated_at',
    ],
    sourceOrder: '`order`',
  },
  {
    name: 'project_comments',
    columns: [
      'id', 'project_id', 'author', 'email', 'comment', 'rating', 'is_approved',
      'created_at', 'updated_at',
    ],
  },
  {
    name: 'testimonials',
    columns: [
      'id', 'author_name', 'author_position', 'author_image', 'comment', 'rating',
      'sort_order', 'created_at', 'updated_at',
    ],
    sourceOrder: '`order`',
  },
  {
    name: 'profiles',
    columns: [
      'id', 'admin_id', 'full_name', 'age', 'profession', 'description', 'whatsapp',
      'email', 'github', 'linkedin', 'twitter', 'profile_picture', 'cv_file',
      'created_at', 'updated_at',
    ],
  },
];

function sqlValue(value) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : 'NULL';
  if (value instanceof Date) value = value.toISOString();
  if (typeof value === 'object') value = JSON.stringify(value);
  return `'${String(value).replace(/\0/g, '').replace(/'/g, "''")}'`;
}

function columnValue(row, column) {
  if (column === 'sort_order') return row.order ?? row.sort_order ?? 0;
  if (column === 'technologies') {
    const technologies = row.technologies;
    if (typeof technologies === 'string') {
      try {
        return JSON.stringify(JSON.parse(technologies));
      } catch {
        return '[]';
      }
    }
    return JSON.stringify(technologies || []);
  }
  if (column === 'admin_id') return null;
  return row[column];
}

function buildInsert(table, row) {
  const columns = table.columns;
  const values = columns.map((column) => {
    if (column === 'admin_id') return '(SELECT id FROM admins ORDER BY id LIMIT 1)';
    return sqlValue(columnValue(row, column));
  });
  return `INSERT INTO ${table.name} (${columns.join(', ')}) VALUES (${values.join(', ')});`;
}

function runWrangler(args) {
  const result = spawnSync(process.execPath, [
    wranglerCli,
    ...args,
    '--config',
    'wrangler.jsonc',
  ], {
    cwd: serverDirectory,
    stdio: 'inherit',
    windowsHide: true,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`Wrangler command failed with exit code ${result.status}`);
  }
}

function contentType(filename) {
  const extension = path.extname(filename).toLowerCase();
  return ({
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.pdf': 'application/pdf',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.mov': 'video/quicktime',
  })[extension] || 'application/octet-stream';
}

async function main() {
  if (!process.env.DB_NAME || !process.env.DB_USER || !process.env.DB_HOST) {
    throw new Error('Set DB_HOST, DB_NAME, DB_USER, and DB_PASSWORD in server/.env first.');
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD || '',
  });
  const temporaryDirectory = await mkdtemp(path.join(os.tmpdir(), 'personalpf-cloudflare-'));

  try {
    const sql = [
      '-- Generated locally by migrateMysqlToCloudflare.js. Do not commit this file.',
    ];
    for (const table of tables) {
      const orderBy = table.sourceOrder ? ` ORDER BY ${table.sourceOrder} ASC` : '';
      const [rows] = await connection.query(`SELECT * FROM \`${table.name}\`${orderBy}`);
      for (const row of rows) sql.push(buildInsert(table, row));
    }

    const files = await readdir(uploadDirectory, { withFileTypes: true });
    for (const entry of files) {
      if (!entry.isFile()) continue;
      const filename = entry.name;
      const sourcePath = path.join(uploadDirectory, filename);
      runWrangler([
        'r2',
        'object',
        'put',
        `${bucketName}/${filename}`,
        '--remote',
        '--file',
        sourcePath,
        '--content-type',
        contentType(filename),
      ]);
    }

    const sqlFile = path.join(temporaryDirectory, 'portfolio-data.sql');
    await writeFile(sqlFile, `${sql.join('\n')}\n`, 'utf8');
    runWrangler(['d1', 'execute', databaseName, '--remote', '--file', sqlFile]);
    console.log(`Migrated ${tables.length} content tables and ${files.filter((file) => file.isFile()).length} uploaded files.`);
  } finally {
    await connection.end();
    await rm(temporaryDirectory, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error('Cloudflare data migration failed:', error.message);
  process.exitCode = 1;
});
