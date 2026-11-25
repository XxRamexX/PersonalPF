import 'dotenv/config';
import fetch from 'node-fetch';

const API = 'http://localhost:5000/api';
const credentials = {
  username: process.env.ADMIN_USERNAME,
  password: process.env.ADMIN_PASSWORD,
};

if (!credentials.username || !credentials.password) {
  throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env');
}

async function run() {
  try {
    const loginRes = await fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    });
    const loginJson = await loginRes.json();
    if (!loginRes.ok) {
      throw new Error(loginJson.message || 'Admin login failed');
    }
    console.log('login:', loginJson.message);
    const token = loginJson.token;

    const updateRes = await fetch(`${API}/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ twitter: '@theyam_dev' }),
    });
    const updateJson = await updateRes.json();
    console.log('update response:', JSON.stringify(updateJson, null, 2));

    const getRes = await fetch(`${API}/profile`);
    const getJson = await getRes.json();
    console.log('GET profile:', JSON.stringify(getJson, null, 2));
  } catch (err) {
    console.error('script error:', err);
    process.exit(1);
  }
}

run();
