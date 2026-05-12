import db from './db.js';

async function listUsers() {
  try {
    await db.initializeDatabase();
    const users = await db.query('SELECT id, username, role FROM Users');
    console.log('Existing Users:');
    console.table(users);
  } catch (err) {
    console.error('Error listing users:', err);
  }
}

listUsers();
