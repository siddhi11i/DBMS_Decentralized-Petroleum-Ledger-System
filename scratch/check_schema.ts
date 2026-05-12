import db from '../db.ts';

async function checkSchema() {
  try {
    await db.initializeDatabase();
    console.log('\n--- TABLES IN DATABASE ---');
    const tables: any = await db.query('SHOW TABLES');
    console.table(tables);

    for (const row of tables) {
      const tableName = Object.values(row)[0] as string;
      console.log(`\n--- SCHEMA FOR ${tableName} ---`);
      const columns: any = await db.query(`DESCRIBE ${tableName}`);
      console.table(columns);
    }
    
    process.exit(0);
  } catch (err) {
    console.error('Error checking schema:', err);
    process.exit(1);
  }
}

checkSchema();
