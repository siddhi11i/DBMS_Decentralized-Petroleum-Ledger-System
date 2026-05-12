import db from '../db.ts';

async function resetDatabase() {
  try {
    console.log('--- RESETTING DATABASE ---');
    await db.initializeDatabase();
    
    const tables: any = await db.query('SHOW TABLES');
    const tableNames = tables.map((row: any) => Object.values(row)[0] as string);
    
    console.log('Dropping existing tables...');
    // Disable foreign key checks to drop tables with dependencies
    await db.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const name of tableNames) {
      await db.query(`DROP TABLE IF EXISTS ${name}`);
      console.log(`Dropped table: ${name}`);
    }
    await db.query('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('\nRe-initializing schema...');
    await db.initializeDatabase();
    
    console.log('✅ Database reset and re-initialized successfully.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error resetting database:', err);
    process.exit(1);
  }
}

resetDatabase();
