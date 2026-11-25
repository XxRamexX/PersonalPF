import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';

const API = 'http://localhost:5000/api';
const username = process.env.ADMIN_USERNAME;
const password = process.env.ADMIN_PASSWORD;

if (!username || !password) {
  throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env');
}

const login = await fetch(`${API}/auth/login`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ username, password }),
});
const loginData = await login.json();
if (!login.ok) {
  console.error('Login failed', loginData);
  process.exit(1);
}

const token = loginData.token;
console.log('Token obtained');

const uploadImageForm = new FormData();
uploadImageForm.append('image', fs.createReadStream(path.resolve('uploads', '1779821688049-666942919.png')));

const uploadImage = await fetch(`${API}/profile/picture`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: uploadImageForm,
});
const imageData = await uploadImage.json();
console.log('Picture upload response:', imageData);

const uploadPdfForm = new FormData();
uploadPdfForm.append('pdf', fs.createReadStream(path.resolve('uploads', '1779824149713-386522590.pdf')));

const uploadPdf = await fetch(`${API}/profile/cv`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
  body: uploadPdfForm,
});
const pdfData = await uploadPdf.json();
console.log('CV upload response:', pdfData);

const profileRes = await fetch(`${API}/profile`);
const profileJson = await profileRes.json();
console.log('GET /api/profile:', profileJson);
