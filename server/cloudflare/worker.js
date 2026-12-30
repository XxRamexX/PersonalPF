import { DurableObject } from 'cloudflare:workers';

const encoder = new TextEncoder();
const passwordIterations = 120000;
const allowedImages = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);
const allowedFiles = new Set([...allowedImages, 'application/pdf']);
const fileExtensions = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function json(data, status = 200, headers = {}) {
  return Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', ...headers },
  });
}

function toBase64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

function mapRow(row) {
  if (!row) return row;
  const mapped = {};
  for (const [key, value] of Object.entries(row)) {
    const name = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    mapped[name] = value;
  }
  if (Object.hasOwn(mapped, 'sortOrder')) {
    mapped.order = mapped.sortOrder;
    delete mapped.sortOrder;
  }
  if (typeof mapped.technologies === 'string') {
    try {
      mapped.technologies = JSON.parse(mapped.technologies);
    } catch {
      mapped.technologies = [];
    }
  }
  if (Object.hasOwn(mapped, 'isPentest')) mapped.isPentest = Boolean(mapped.isPentest);
  if (Object.hasOwn(mapped, 'isApproved')) mapped.isApproved = Boolean(mapped.isApproved);
  return mapped;
}

async function first(env, sql, ...values) {
  return env.DB.prepare(sql).bind(...values).first();
}

async function all(env, sql, ...values) {
  const result = await env.DB.prepare(sql).bind(...values).all();
  return result.results || [];
}

async function insert(env, table, row) {
  const columns = Object.keys(row);
  const placeholders = columns.map(() => '?').join(', ');
  const result = await env.DB
    .prepare(`INSERT INTO ${table} (${columns.join(', ')}) VALUES (${placeholders})`)
    .bind(...columns.map((column) => row[column]))
    .run();
  return result.meta.last_row_id;
}

async function update(env, table, id, fields) {
  const columns = Object.keys(fields);
  if (!columns.length) return;
  const assignments = columns.map((column) => `${column} = ?`);
  assignments.push('updated_at = CURRENT_TIMESTAMP');
  await env.DB
    .prepare(`UPDATE ${table} SET ${assignments.join(', ')} WHERE id = ?`)
    .bind(...columns.map((column) => fields[column]), id)
    .run();
}

function asResponseRow(row) {
  return mapRow(row);
}

function sqlBoolean(value) {
  return value === true || value === 1 || value === '1' || value === 'true';
}

function parseArray(value, label) {
  if (Array.isArray(value)) return value;
  if (typeof value !== 'string') return [];
  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    throw new HttpError(400, `${label} must be a valid JSON array`);
  }
  throw new HttpError(400, `${label} must be a valid JSON array`);
}

function parseOptionalNumber(value) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) throw new HttpError(400, 'A numeric field has an invalid value');
  return parsed;
}

async function readInput(request) {
  const contentType = request.headers.get('content-type') || '';
  if (contentType.includes('multipart/form-data')) {
    const form = await request.formData();
    const body = {};
    const files = {};
    for (const [key, value] of form.entries()) {
      if (typeof value === 'string') body[key] = value;
      else files[key] = value;
    }
    return { body, files };
  }

  if (contentType.includes('application/json')) {
    try {
      return { body: await request.json(), files: {} };
    } catch {
      throw new HttpError(400, 'Request body must contain valid JSON');
    }
  }

  if (contentType.includes('application/x-www-form-urlencoded')) {
    const form = new URLSearchParams(await request.text());
    return { body: Object.fromEntries(form), files: {} };
  }

  return { body: {}, files: {} };
}

async function derivePassword(password, salt, iterations = passwordIterations) {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits']
  );
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt, iterations },
    key,
    256
  );
  return new Uint8Array(bits);
}

async function hashPassword(password) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derivePassword(password, salt);
  return `pbkdf2-sha256$${passwordIterations}$${toBase64Url(salt)}$${toBase64Url(hash)}`;
}

async function verifyPassword(password, storedHash) {
  const [algorithm, rawIterations, rawSalt, rawHash] = String(storedHash).split('$');
  if (algorithm !== 'pbkdf2-sha256') return false;
  const iterations = Number(rawIterations);
  if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 1000000) return false;
  const expected = fromBase64Url(rawHash);
  const actual = await derivePassword(password, fromBase64Url(rawSalt), iterations);
  if (actual.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < actual.length; index += 1) {
    difference |= actual[index] ^ expected[index];
  }
  return difference === 0;
}

async function signToken(adminId, env) {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    throw new HttpError(503, 'JWT_SECRET must be configured as a Worker secret');
  }
  const now = Math.floor(Date.now() / 1000);
  const header = toBase64Url(encoder.encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
  const payload = toBase64Url(encoder.encode(JSON.stringify({
    adminId,
    iat: now,
    exp: now + 7 * 24 * 60 * 60,
  })));
  const message = `${header}.${payload}`;
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(env.JWT_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, encoder.encode(message));
  return `${message}.${toBase64Url(new Uint8Array(signature))}`;
}

async function verifyToken(token, env) {
  const parts = token.split('.');
  if (parts.length !== 3 || !env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    throw new HttpError(401, 'Invalid or expired token');
  }
  try {
    const message = `${parts[0]}.${parts[1]}`;
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(env.JWT_SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      fromBase64Url(parts[2]),
      encoder.encode(message)
    );
    const claims = JSON.parse(new TextDecoder().decode(fromBase64Url(parts[1])));
    if (!valid || !claims.adminId || !claims.exp || claims.exp <= Date.now() / 1000) {
      throw new HttpError(401, 'Invalid or expired token');
    }
    return claims;
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(401, 'Invalid or expired token');
  }
}

async function requireAdmin(request, env) {
  const authorization = request.headers.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new HttpError(401, 'Access token required');
  return verifyToken(match[1], env);
}

async function broadcast(env, payload) {
  const id = env.REALTIME.idFromName('portfolio');
  const response = await env.REALTIME.get(id).fetch('https://realtime/broadcast', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!response.ok) throw new Error('Unable to broadcast the content update');
}

async function stream(env, type = '*') {
  const id = env.REALTIME.idFromName('portfolio');
  return env.REALTIME.get(id).fetch(`https://realtime/stream?type=${encodeURIComponent(type)}`);
}

function uploadKey(path) {
  if (!path || /^https?:\/\//i.test(path)) return null;
  const normalized = String(path).replace(/\\/g, '/');
  const filename = normalized.slice(normalized.lastIndexOf('/') + 1);
  return filename && filename !== '.' && filename !== '..' ? filename : null;
}

async function saveUpload(env, file, allowedTypes) {
  if (!file || !file.size) throw new HttpError(400, 'No file uploaded');
  if (file.size > Number(env.MAX_FILE_SIZE || 52428800)) {
    throw new HttpError(400, 'File size exceeds maximum limit');
  }
  if (!allowedTypes.has(file.type)) {
    throw new HttpError(400, `File type ${file.type || 'unknown'} not allowed`);
  }
  const key = `${Date.now()}-${crypto.randomUUID()}${fileExtensions[file.type]}`;
  await env.UPLOADS.put(key, file.stream(), {
    httpMetadata: { contentType: file.type },
  });
  return `/uploads/${key}`;
}

async function deleteUpload(env, path) {
  const key = uploadKey(path);
  if (key) await env.UPLOADS.delete(key);
}

function normalizedAssetPath(path) {
  if (!path) return path;
  if (path.startsWith('/uploads/')) return path;
  if (/^https?:\/\//i.test(path)) {
    try {
      const url = new URL(path);
      if (!['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return path;
      path = url.pathname;
    } catch {
      return path;
    }
  }
  return `/uploads/${uploadKey(path) || path}`;
}

async function getUpload(request, env, pathname) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    throw new HttpError(405, 'Method not allowed');
  }
  const rawKey = pathname.slice('/uploads/'.length);
  let key;
  try {
    key = decodeURIComponent(rawKey);
  } catch {
    throw new HttpError(400, 'Invalid file path');
  }
  if (!key || key.includes('/') || key === '.' || key === '..') {
    throw new HttpError(400, 'Invalid file path');
  }
  const object = await env.UPLOADS.get(key);
  if (!object) throw new HttpError(404, 'File not found');
  const headers = new Headers({
    'Cache-Control': 'public, max-age=31536000, immutable',
    'Content-Type': object.httpMetadata?.contentType || 'application/octet-stream',
    ETag: object.httpEtag,
    'X-Content-Type-Options': 'nosniff',
  });
  return new Response(request.method === 'HEAD' ? null : object.body, { headers });
}

async function getProfile(env, adminId = null) {
  if (!adminId) {
    const admin = await first(env, 'SELECT id FROM admins ORDER BY id LIMIT 1');
    adminId = admin?.id;
  }
  if (!adminId) throw new HttpError(404, 'Profile not found');
  const profile = await first(env, 'SELECT * FROM profiles WHERE admin_id = ? ORDER BY id LIMIT 1', adminId);
  if (!profile) throw new HttpError(404, 'Profile not found');
  const result = asResponseRow(profile);
  result.profilePicture = normalizedAssetPath(result.profilePicture);
  result.cvFile = normalizedAssetPath(result.cvFile);
  return result;
}

async function getProjects(env, id = null) {
  const projects = id
    ? await all(env, 'SELECT * FROM projects WHERE id = ?', id)
    : await all(env, 'SELECT * FROM projects ORDER BY sort_order ASC, id ASC');
  if (id && !projects.length) throw new HttpError(404, 'Project not found');
  if (!projects.length) return id ? null : [];

  const projectIds = projects.map((project) => project.id);
  const placeholders = projectIds.map(() => '?').join(', ');
  const comments = await all(
    env,
    `SELECT * FROM project_comments WHERE is_approved = 1 AND project_id IN (${placeholders}) ORDER BY created_at DESC`,
    ...projectIds
  );
  const commentsByProject = new Map();
  for (const comment of comments) {
    const mapped = asResponseRow(comment);
    const list = commentsByProject.get(mapped.projectId) || [];
    list.push(mapped);
    commentsByProject.set(mapped.projectId, list);
  }
  const result = projects.map((project) => {
    const mapped = asResponseRow(project);
    mapped.coverImage = normalizedAssetPath(mapped.coverImage);
    mapped.videoFile = normalizedAssetPath(mapped.videoFile);
    mapped.ProjectComments = commentsByProject.get(mapped.id) || [];
    return mapped;
  });
  return id ? result[0] : result;
}

async function createAdmin(request, env) {
  if (!env.ADMIN_SETUP_TOKEN || env.ADMIN_SETUP_TOKEN.length < 32) {
    throw new HttpError(503, 'ADMIN_SETUP_TOKEN must be configured as a Worker secret with at least 32 characters');
  }
  if (request.headers.get('x-admin-setup-token') !== env.ADMIN_SETUP_TOKEN) {
    throw new HttpError(401, 'Invalid admin setup token');
  }
  if (!env.ADMIN_USERNAME || !env.ADMIN_PASSWORD || !env.JWT_SECRET) {
    throw new HttpError(503, 'ADMIN_USERNAME, ADMIN_PASSWORD, and JWT_SECRET must be configured as Worker secrets');
  }
  if (env.JWT_SECRET.length < 32) throw new HttpError(503, 'JWT_SECRET must be at least 32 characters');
  if (env.ADMIN_PASSWORD.length < 12) throw new HttpError(400, 'ADMIN_PASSWORD must contain at least 12 characters');
  const existing = await first(env, 'SELECT id FROM admins LIMIT 1');
  if (existing) throw new HttpError(409, 'Admin already exists');

  const id = await insert(env, 'admins', {
    username: env.ADMIN_USERNAME,
    password: await hashPassword(env.ADMIN_PASSWORD),
    email: env.ADMIN_EMAIL || 'admin@portfolio.com',
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  const admin = await first(env, 'SELECT id, username, email FROM admins WHERE id = ?', id);
  return json({
    message: 'Admin created successfully',
    token: await signToken(id, env),
    admin,
  }, 201);
}

async function login(request, env) {
  const { body } = await readInput(request);
  if (!body.username || !body.password) {
    throw new HttpError(400, 'Username and password required');
  }
  const admin = await first(env, 'SELECT * FROM admins WHERE username = ?', body.username);
  if (!admin || !(await verifyPassword(body.password, admin.password))) {
    throw new HttpError(401, 'Invalid credentials');
  }
  return json({
    message: 'Login successful',
    token: await signToken(admin.id, env),
    admin: { id: admin.id, username: admin.username, email: admin.email },
  });
}

async function updateProfile(request, env, adminId) {
  const { body } = await readInput(request);
  const fieldMap = {
    fullName: 'full_name',
    age: 'age',
    profession: 'profession',
    description: 'description',
    whatsapp: 'whatsapp',
    email: 'email',
    github: 'github',
    linkedin: 'linkedin',
    twitter: 'twitter',
  };
  const fields = {};
  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.hasOwn(body, key)) {
      fields[column] = key === 'age' ? parseOptionalNumber(body[key]) : body[key];
    }
  }

  const existing = await first(env, 'SELECT * FROM profiles WHERE admin_id = ? ORDER BY id LIMIT 1', adminId);
  let profileId;
  if (existing) {
    await update(env, 'profiles', existing.id, fields);
    profileId = existing.id;
  } else {
    profileId = await insert(env, 'profiles', {
      admin_id: adminId,
      full_name: fields.full_name || 'Admin',
      profession: fields.profession || 'Full Stack Developer',
      ...fields,
    });
  }
  const profile = asResponseRow(await first(env, 'SELECT * FROM profiles WHERE id = ?', profileId));
  profile.profilePicture = normalizedAssetPath(profile.profilePicture);
  profile.cvFile = normalizedAssetPath(profile.cvFile);
  await broadcast(env, { type: 'profile' });
  return json({ message: 'Profile updated successfully', profile });
}

async function uploadProfileFile(request, env, adminId, field, allowedTypes, column, message) {
  const { files } = await readInput(request);
  const storedPath = await saveUpload(env, files[field], allowedTypes);
  let profile = await first(env, 'SELECT * FROM profiles WHERE admin_id = ? ORDER BY id LIMIT 1', adminId);
  if (!profile) {
    const id = await insert(env, 'profiles', {
      admin_id: adminId,
      full_name: 'Admin',
      profession: 'Full Stack Developer',
      [column]: storedPath,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    profile = await first(env, 'SELECT * FROM profiles WHERE id = ?', id);
  } else {
    await update(env, 'profiles', profile.id, { [column]: storedPath });
    profile = await first(env, 'SELECT * FROM profiles WHERE id = ?', profile.id);
  }
  const result = asResponseRow(profile);
  result.profilePicture = normalizedAssetPath(result.profilePicture);
  result.cvFile = normalizedAssetPath(result.cvFile);
  await broadcast(env, { type: 'profile' });
  return json({ message, profile: result });
}

async function createSkill(request, env) {
  const { body } = await readInput(request);
  const name = String(body.name || '').trim();
  if (!name) throw new HttpError(400, 'Skill name is required');
  try {
    const id = await insert(env, 'skills', {
      name,
      icon: body.icon || null,
      category: body.category || 'other',
      sort_order: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    const skill = asResponseRow(await first(env, 'SELECT * FROM skills WHERE id = ?', id));
    await broadcast(env, { type: 'skills', action: 'created', skill });
    return json({ message: 'Skill created', skill }, 201);
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      throw new HttpError(409, 'A skill with this name already exists');
    }
    throw error;
  }
}

async function updateSkill(request, env, id) {
  const { body } = await readInput(request);
  const existing = await first(env, 'SELECT * FROM skills WHERE id = ?', id);
  if (!existing) throw new HttpError(404, 'Skill not found');
  const fieldMap = { name: 'name', icon: 'icon', category: 'category', order: 'sort_order' };
  const fields = {};
  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.hasOwn(body, key)) fields[column] = body[key] === '' && key === 'icon' ? null : body[key];
  }
  if (Object.hasOwn(fields, 'name')) fields.name = String(fields.name).trim();
  await update(env, 'skills', id, fields);
  const skill = asResponseRow(await first(env, 'SELECT * FROM skills WHERE id = ?', id));
  await broadcast(env, { type: 'skills', action: 'updated', skill });
  return json({ message: 'Skill updated', skill });
}

async function deleteSkill(env, id) {
  const existing = await first(env, 'SELECT id FROM skills WHERE id = ?', id);
  if (!existing) throw new HttpError(404, 'Skill not found');
  await env.DB.prepare('DELETE FROM skills WHERE id = ?').bind(id).run();
  await broadcast(env, { type: 'skills', action: 'deleted', id });
  return json({ message: 'Skill deleted' });
}

async function createCertificate(request, env) {
  const { body, files } = await readInput(request);
  const title = String(body.title || '').trim();
  const issuer = String(body.issuer || '').trim();
  if (!title || !issuer) throw new HttpError(400, 'Title and issuer are required');
  const certificateFile = await saveUpload(env, files.pdf, new Set(['application/pdf']));
  const id = await insert(env, 'certificates', {
    title,
    issuer,
    issue_date: body.issueDate || null,
    expiration_date: body.expirationDate || null,
    credential_id: body.credentialId || null,
    credential_url: body.credentialUrl || null,
    certificate_file: certificateFile,
    certificate_image: null,
    description: body.description || null,
    sort_order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  const certificate = asResponseRow(await first(env, 'SELECT * FROM certificates WHERE id = ?', id));
  certificate.certificateFile = normalizedAssetPath(certificate.certificateFile);
  await broadcast(env, { type: 'certificates', action: 'created', certificate });
  return json({ message: 'Certificate created', certificate }, 201);
}

async function updateCertificate(request, env, id) {
  const { body, files } = await readInput(request);
  const existing = await first(env, 'SELECT * FROM certificates WHERE id = ?', id);
  if (!existing) throw new HttpError(404, 'Certificate not found');
  const fieldMap = {
    title: 'title',
    issuer: 'issuer',
    issueDate: 'issue_date',
    expirationDate: 'expiration_date',
    credentialId: 'credential_id',
    credentialUrl: 'credential_url',
    description: 'description',
    order: 'sort_order',
  };
  const fields = {};
  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.hasOwn(body, key)) {
      const value = body[key];
      fields[column] = ['issueDate', 'expirationDate', 'credentialId', 'credentialUrl', 'description'].includes(key) && value === ''
        ? null
        : value;
    }
  }
  let replacement = null;
  if (files.pdf) {
    replacement = await saveUpload(env, files.pdf, new Set(['application/pdf']));
    fields.certificate_file = replacement;
  }
  await update(env, 'certificates', id, fields);
  if (replacement) await deleteUpload(env, existing.certificate_file);
  const certificate = asResponseRow(await first(env, 'SELECT * FROM certificates WHERE id = ?', id));
  certificate.certificateFile = normalizedAssetPath(certificate.certificateFile);
  await broadcast(env, { type: 'certificates', action: 'updated', certificate });
  return json({ message: 'Certificate updated', certificate });
}

async function deleteCertificate(env, id) {
  const certificate = await first(env, 'SELECT * FROM certificates WHERE id = ?', id);
  if (!certificate) throw new HttpError(404, 'Certificate not found');
  await env.DB.prepare('DELETE FROM certificates WHERE id = ?').bind(id).run();
  await deleteUpload(env, certificate.certificate_file);
  await broadcast(env, { type: 'certificates', action: 'deleted', id });
  return json({ message: 'Certificate deleted' });
}

async function createProject(request, env) {
  const { body, files } = await readInput(request);
  const title = String(body.title || '').trim();
  const description = String(body.description || '').trim();
  if (!title || !description) throw new HttpError(400, 'Title and description are required');
  const coverImage = files.image ? await saveUpload(env, files.image, allowedImages) : null;
  const id = await insert(env, 'projects', {
    title,
    description,
    short_description: body.shortDescription || null,
    cover_image: coverImage,
    technologies: JSON.stringify(parseArray(body.technologies, 'Technologies')),
    github_url: body.githubUrl || null,
    live_url: body.liveUrl || null,
    video_url: body.videoUrl || null,
    video_file: null,
    is_pentest: sqlBoolean(body.isPentest) ? 1 : 0,
    sort_order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  const project = await getProjects(env, id);
  await broadcast(env, { type: 'projects' });
  return json({ message: 'Project created', project }, 201);
}

async function updateProject(request, env, id) {
  const { body, files } = await readInput(request);
  const existing = await first(env, 'SELECT * FROM projects WHERE id = ?', id);
  if (!existing) throw new HttpError(404, 'Project not found');
  const fieldMap = {
    title: 'title',
    description: 'description',
    shortDescription: 'short_description',
    githubUrl: 'github_url',
    liveUrl: 'live_url',
    videoUrl: 'video_url',
    order: 'sort_order',
  };
  const fields = {};
  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.hasOwn(body, key)) fields[column] = body[key] === '' ? null : body[key];
  }
  if (Object.hasOwn(body, 'technologies')) {
    fields.technologies = JSON.stringify(parseArray(body.technologies, 'Technologies'));
  }
  if (Object.hasOwn(body, 'isPentest')) fields.is_pentest = sqlBoolean(body.isPentest) ? 1 : 0;
  let replacement = null;
  if (files.image) {
    replacement = await saveUpload(env, files.image, allowedImages);
    fields.cover_image = replacement;
  }
  await update(env, 'projects', id, fields);
  if (replacement) await deleteUpload(env, existing.cover_image);
  const project = await getProjects(env, id);
  await broadcast(env, { type: 'projects' });
  return json({ message: 'Project updated', project });
}

async function deleteProject(env, id) {
  const project = await first(env, 'SELECT * FROM projects WHERE id = ?', id);
  if (!project) throw new HttpError(404, 'Project not found');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM project_comments WHERE project_id = ?').bind(id),
    env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(id),
  ]);
  await deleteUpload(env, project.cover_image);
  await deleteUpload(env, project.video_file);
  await broadcast(env, { type: 'projects' });
  return json({ message: 'Project deleted' });
}

async function createTestimonial(request, env) {
  const { body, files } = await readInput(request);
  const authorName = String(body.authorName || '').trim();
  const authorPosition = String(body.authorPosition || '').trim();
  const comment = String(body.comment || '').trim();
  if (!authorName || !authorPosition || !comment) {
    throw new HttpError(400, 'Author name, position, and comment are required');
  }
  const authorImage = files.image ? await saveUpload(env, files.image, allowedImages) : null;
  const id = await insert(env, 'testimonials', {
    author_name: authorName,
    author_position: authorPosition,
    author_image: authorImage,
    comment,
    rating: parseOptionalNumber(body.rating),
    sort_order: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });
  const testimonial = asResponseRow(await first(env, 'SELECT * FROM testimonials WHERE id = ?', id));
  testimonial.authorImage = normalizedAssetPath(testimonial.authorImage);
  await broadcast(env, { type: 'testimonials' });
  return json({ message: 'Testimonial created', testimonial }, 201);
}

async function updateTestimonial(request, env, id) {
  const { body, files } = await readInput(request);
  const existing = await first(env, 'SELECT * FROM testimonials WHERE id = ?', id);
  if (!existing) throw new HttpError(404, 'Testimonial not found');
  const fieldMap = {
    authorName: 'author_name',
    authorPosition: 'author_position',
    comment: 'comment',
    rating: 'rating',
    order: 'sort_order',
  };
  const fields = {};
  for (const [key, column] of Object.entries(fieldMap)) {
    if (Object.hasOwn(body, key)) {
      fields[column] = key === 'rating' ? parseOptionalNumber(body[key]) : body[key];
    }
  }
  let replacement = null;
  if (files.image) {
    replacement = await saveUpload(env, files.image, allowedImages);
    fields.author_image = replacement;
  }
  await update(env, 'testimonials', id, fields);
  if (replacement) await deleteUpload(env, existing.author_image);
  const testimonial = asResponseRow(await first(env, 'SELECT * FROM testimonials WHERE id = ?', id));
  testimonial.authorImage = normalizedAssetPath(testimonial.authorImage);
  await broadcast(env, { type: 'testimonials' });
  return json({ message: 'Testimonial updated', testimonial });
}

async function deleteTestimonial(env, id) {
  const testimonial = await first(env, 'SELECT * FROM testimonials WHERE id = ?', id);
  if (!testimonial) throw new HttpError(404, 'Testimonial not found');
  await env.DB.prepare('DELETE FROM testimonials WHERE id = ?').bind(id).run();
  await deleteUpload(env, testimonial.author_image);
  await broadcast(env, { type: 'testimonials' });
  return json({ message: 'Testimonial deleted' });
}

async function handleApi(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const method = request.method;

  if (path === '/api/health' && method === 'GET') {
    await first(env, 'SELECT 1 AS ok');
    return json({ message: 'Server is running' });
  }
  if (path.startsWith('/uploads/')) return getUpload(request, env, path);
  if (path === '/api/skills/stream' && method === 'GET') return stream(env, 'skills');
  if (path === '/api/certificates/stream' && method === 'GET') return stream(env, 'certificates');
  if (path === '/api/updates/stream' && method === 'GET') return stream(env);

  if (path === '/api/auth/initialize' && method === 'POST') return createAdmin(request, env);
  if (path === '/api/auth/login' && method === 'POST') return login(request, env);

  if (path === '/api/auth/verify' && method === 'GET') {
    const claims = await requireAdmin(request, env);
    return json({ message: 'Token is valid', admin: claims });
  }
  if (path === '/api/auth/seed' && method === 'POST') {
    await requireAdmin(request, env);
    throw new HttpError(501, 'Seed data is not available in the Cloudflare deployment');
  }

  if (path === '/api/profile' && method === 'GET') {
    const profile = await getProfile(env);
    return json(profile);
  }
  if (path === '/api/profile' && method === 'PUT') {
    const claims = await requireAdmin(request, env);
    return updateProfile(request, env, claims.adminId);
  }
  if (path === '/api/profile/picture' && method === 'POST') {
    const claims = await requireAdmin(request, env);
    return uploadProfileFile(request, env, claims.adminId, 'image', allowedImages, 'profile_picture', 'Profile picture uploaded');
  }
  if (path === '/api/profile/cv' && method === 'POST') {
    const claims = await requireAdmin(request, env);
    return uploadProfileFile(request, env, claims.adminId, 'pdf', new Set(['application/pdf']), 'cv_file', 'CV uploaded successfully');
  }

  if (path === '/api/skills' && method === 'GET') {
    return json((await all(env, 'SELECT * FROM skills ORDER BY sort_order ASC, id ASC')).map(asResponseRow));
  }
  if (path === '/api/skills' && method === 'POST') {
    await requireAdmin(request, env);
    return createSkill(request, env);
  }
  const skillMatch = path.match(/^\/api\/skills\/(\d+)$/);
  if (skillMatch && method === 'PUT') {
    await requireAdmin(request, env);
    return updateSkill(request, env, Number(skillMatch[1]));
  }
  if (skillMatch && method === 'DELETE') {
    await requireAdmin(request, env);
    return deleteSkill(env, Number(skillMatch[1]));
  }

  if (path === '/api/certificates' && method === 'GET') {
    const certificates = (await all(env, 'SELECT * FROM certificates ORDER BY sort_order ASC, id ASC')).map(asResponseRow);
    for (const certificate of certificates) {
      certificate.certificateFile = normalizedAssetPath(certificate.certificateFile);
      certificate.certificateImage = normalizedAssetPath(certificate.certificateImage);
    }
    return json(certificates);
  }
  if (path === '/api/certificates' && method === 'POST') {
    await requireAdmin(request, env);
    return createCertificate(request, env);
  }
  const certificateMatch = path.match(/^\/api\/certificates\/(\d+)$/);
  if (certificateMatch && method === 'PUT') {
    await requireAdmin(request, env);
    return updateCertificate(request, env, Number(certificateMatch[1]));
  }
  if (certificateMatch && method === 'DELETE') {
    await requireAdmin(request, env);
    return deleteCertificate(env, Number(certificateMatch[1]));
  }

  if (path === '/api/projects' && method === 'GET') return json(await getProjects(env));
  if (path === '/api/projects' && method === 'POST') {
    await requireAdmin(request, env);
    return createProject(request, env);
  }
  const projectMatch = path.match(/^\/api\/projects\/(\d+)$/);
  if (projectMatch && method === 'GET') return json(await getProjects(env, Number(projectMatch[1])));
  if (projectMatch && method === 'PUT') {
    await requireAdmin(request, env);
    return updateProject(request, env, Number(projectMatch[1]));
  }
  if (projectMatch && method === 'DELETE') {
    await requireAdmin(request, env);
    return deleteProject(env, Number(projectMatch[1]));
  }

  const approveCommentMatch = path.match(/^\/api\/comments\/(\d+)\/approve$/);
  if (approveCommentMatch && method === 'PUT') {
    await requireAdmin(request, env);
    const id = Number(approveCommentMatch[1]);
    const comment = await first(env, 'SELECT * FROM project_comments WHERE id = ?', id);
    if (!comment) throw new HttpError(404, 'Comment not found');
    await env.DB.prepare('UPDATE project_comments SET is_approved = 1, updated_at = CURRENT_TIMESTAMP WHERE id = ?').bind(id).run();
    const updatedComment = asResponseRow(await first(env, 'SELECT * FROM project_comments WHERE id = ?', id));
    await broadcast(env, { type: 'projects' });
    return json({ message: 'Comment approved', comment: updatedComment });
  }
  const commentDeleteMatch = path.match(/^\/api\/comments\/(\d+)$/);
  if (commentDeleteMatch && method === 'DELETE') {
    await requireAdmin(request, env);
    const id = Number(commentDeleteMatch[1]);
    const comment = await first(env, 'SELECT * FROM project_comments WHERE id = ?', id);
    if (!comment) throw new HttpError(404, 'Comment not found');
    await env.DB.prepare('DELETE FROM project_comments WHERE id = ?').bind(id).run();
    await broadcast(env, { type: 'projects' });
    return json({ message: 'Comment deleted' });
  }
  const projectCommentsMatch = path.match(/^\/api\/comments\/(\d+)$/);
  if (projectCommentsMatch && method === 'GET') {
    const comments = await all(env, 'SELECT * FROM project_comments WHERE project_id = ? ORDER BY created_at DESC', Number(projectCommentsMatch[1]));
    return json(comments.map(asResponseRow));
  }
  const createCommentMatch = path.match(/^\/api\/comments\/(\d+)$/);
  if (createCommentMatch && method === 'POST') {
    const projectId = Number(createCommentMatch[1]);
    if (!(await first(env, 'SELECT id FROM projects WHERE id = ?', projectId))) {
      throw new HttpError(404, 'Project not found');
    }
    const { body } = await readInput(request);
    const author = String(body.author || '').trim();
    const comment = String(body.comment || '').trim();
    if (!author || !comment) throw new HttpError(400, 'Author and comment are required');
    const id = await insert(env, 'project_comments', {
      project_id: projectId,
      author,
      email: body.email || null,
      comment,
      rating: parseOptionalNumber(body.rating),
      is_approved: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    return json({
      message: 'Comment created',
      comment: asResponseRow(await first(env, 'SELECT * FROM project_comments WHERE id = ?', id)),
    }, 201);
  }

  if (path === '/api/testimonials' && method === 'GET') {
    const testimonials = (await all(env, 'SELECT * FROM testimonials ORDER BY sort_order ASC, id ASC')).map(asResponseRow);
    for (const testimonial of testimonials) {
      testimonial.authorImage = normalizedAssetPath(testimonial.authorImage);
    }
    return json(testimonials);
  }
  if (path === '/api/testimonials' && method === 'POST') {
    await requireAdmin(request, env);
    return createTestimonial(request, env);
  }
  const testimonialMatch = path.match(/^\/api\/testimonials\/(\d+)$/);
  if (testimonialMatch && method === 'PUT') {
    await requireAdmin(request, env);
    return updateTestimonial(request, env, Number(testimonialMatch[1]));
  }
  if (testimonialMatch && method === 'DELETE') {
    await requireAdmin(request, env);
    return deleteTestimonial(env, Number(testimonialMatch[1]));
  }

  throw new HttpError(404, 'Endpoint not found');
}

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin');
  const allowedOrigins = (env.ALLOWED_ORIGINS || 'https://theyammatos.com,https://www.theyammatos.com,http://localhost:3000,http://localhost:5173')
    .split(',')
    .map((value) => value.trim());
  const headers = new Headers({
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  });
  if (origin && allowedOrigins.includes(origin)) {
    headers.set('Access-Control-Allow-Origin', origin);
  }
  return headers;
}

function withCors(request, env, response) {
  const headers = new Headers(response.headers);
  for (const [key, value] of corsHeaders(request, env)) headers.set(key, value);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export class LiveUpdates extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.clients = new Set();
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (request.method === 'POST' && url.pathname === '/broadcast') {
      const payload = await request.json();
      const message = encoder.encode(`data: ${JSON.stringify(payload)}\n\n`);
      for (const client of this.clients) {
        if (client.type !== '*' && client.type !== payload.type) continue;
        try {
          client.controller.enqueue(message);
        } catch {
          clearInterval(client.heartbeat);
          this.clients.delete(client);
        }
      }
      return new Response(null, { status: 204 });
    }

    if (request.method !== 'GET' || url.pathname !== '/stream') {
      return new Response('Not found', { status: 404 });
    }

    let client;
    const body = new ReadableStream({
      start: (controller) => {
        client = { controller, type: url.searchParams.get('type') || '*' };
        this.clients.add(client);
        controller.enqueue(encoder.encode(': connected\n\n'));
        client.heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(': keep-alive\n\n'));
          } catch {
            clearInterval(client.heartbeat);
            this.clients.delete(client);
          }
        }, 25000);
      },
      cancel: () => {
        if (!client) return;
        clearInterval(client.heartbeat);
        this.clients.delete(client);
      },
    });
    return new Response(body, {
      headers: {
        'Cache-Control': 'no-cache, no-transform',
        'Content-Type': 'text/event-stream; charset=utf-8',
        'X-Accel-Buffering': 'no',
      },
    });
  }
}

export default {
  async fetch(request, env) {
    const cors = corsHeaders(request, env);
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    try {
      return withCors(request, env, await handleApi(request, env));
    } catch (error) {
      const status = error instanceof HttpError ? error.status : 500;
      if (status >= 500) console.error('Cloudflare API request failed:', error);
      return withCors(request, env, json({
        message: status >= 500 ? 'Internal server error' : error.message,
      }, status));
    }
  },
};
