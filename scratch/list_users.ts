import db from '../db.ts';

async function listUsers() {
  try {
    await db.initializeDatabase();
    const users: any = await db.query('SELECT id, username, role FROM Users');
    console.log('\n--- EXISTING USERS ---');
    if (users.length === 0) {
      console.log('No users found in the database.');
    } else {
      console.table(users);
    }
    console.log('----------------------\n');
    process.exit(0);
  } catch (err) {
    console.error('Error listing users:', err);
    process.exit(1);
  }
}

listUsers();
