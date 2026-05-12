/**
 * Database Configuration Module
 * 
 * This file handles database initialization and connection management.
 * It supports both MySQL (primary) and SQLite (fallback) databases.
 * 
 * The system attempts to connect to MySQL first, and falls back to SQLite
 * if MySQL connection fails, allowing the application to work in preview mode.
 */

import mysql from 'mysql2/promise';
import Database from 'better-sqlite3';
import path from 'path';
import 'dotenv/config';

// Global variables to store database connection instances
let mysqlPool: any = null;        // MySQL connection pool for production
let sqliteDb: any = null;         // SQLite database for development/fallback
let isUsingMysql = false;         // Flag to track which database is active

// Path to SQLite database file (created if doesn't exist)
const dbPath = path.resolve(process.cwd(), 'petroleum_supply_chain.db');

/**
 * Execute Query Function
 * 
 * Executes SQL queries on either MySQL or SQLite database.
 * Logs all queries for debugging purposes.
 * 
 * @param sql - SQL query string
 * @param params - Array of parameters for prepared statements
 * @returns Promise<any> - Query results
 */
export const query = async (sql: string, params: any[] = []) => {
  console.log('\n--- EXECUTING QUERY ---');
  console.log('SQL:', sql);
  if (params.length > 0) console.log('Params:', JSON.stringify(params));
  console.log('-----------------------\n');

  // Use MySQL if available, otherwise fall back to SQLite
  if (isUsingMysql && mysqlPool) {
    const [results] = await mysqlPool.execute(sql, params);
    return results;
  } else {
    // SQLite uses ? placeholders just like mysql2
    // But better-sqlite3 is synchronous, so we need different handling
    const stmt = sqliteDb.prepare(sql);
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      return stmt.all(...params);  // For SELECT queries, return all rows
    } else {
      return stmt.run(...params);   // For INSERT/UPDATE/DELETE, run the statement
    }
  }
};

export async function initializeDatabase() {
  // 1. Try MySQL first
  try {
    console.log('Attempting to connect to MySQL...');
    const config = {
      host: process.env.MYSQL_HOST || 'localhost',
      user: process.env.MYSQL_USER || 'root',
      password: process.env.MYSQL_PASSWORD || 'password',
      database: process.env.MYSQL_DATABASE || 'petroleum_supply_chain',
      port: Number(process.env.MYSQL_PORT) || 3306,
      waitForConnections: true,
      connectionLimit: 5,
      connectTimeout: 2000, // Short timeout for fallback
      dateStrings: true
    };
    console.log('MySQL config:', config);
    const pool = mysql.createPool(config);

    // Test connection
    await pool.getConnection();
    mysqlPool = pool;
    isUsingMysql = true;
    console.log('✅ Connected to MySQL successfully.');
  } catch (err) {
    console.log('❌ MySQL connection failed (ECONNREFUSED or similar). Falling back to SQLite for Preview.');
    console.log('Note: MySQL will work when you run this app LOCALLY with a running MySQL server.');
    
    sqliteDb = new Database(dbPath);
    sqliteDb.pragma('foreign_keys = ON');
    isUsingMysql = false;
  }

  // 2. Initialize Tables (works for both)
  try {
    const tables = [
      // Users Table
      `CREATE TABLE IF NOT EXISTS Users (
        id ${isUsingMysql ? 'INT PRIMARY KEY AUTO_INCREMENT' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
        username ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL UNIQUE,
        password_hash ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        role ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} NOT NULL DEFAULT 'USER'
      )`,
      // Crude_Purchase
      `CREATE TABLE IF NOT EXISTS Crude_Purchase (
        Purchase_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Volume INTEGER NOT NULL,
        Price INTEGER NOT NULL,
        Grade ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Purchased_Date ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL
      )`,
      // Transportation_Log
      `CREATE TABLE IF NOT EXISTS Transportation_Log (
        Transit_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Vehicle_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Driver_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Quantity INTEGER,
        Route_Type ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} NOT NULL,
        Departure_Time ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Arrival_Time ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Fuel_Quality ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Purchase_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        FOREIGN KEY (Purchase_ID) REFERENCES Crude_Purchase(Purchase_ID)
      )`,
      // Storage_Batch
      `CREATE TABLE IF NOT EXISTS Storage_Batch (
        Batch_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Tank_Number INTEGER NOT NULL,
        Current_Capacity INTEGER NOT NULL,
        Last_Inspection_Date ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Transit_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        FOREIGN KEY (Transit_ID) REFERENCES Transportation_Log(Transit_ID)
      )`,
      // Refining_Process
      `CREATE TABLE IF NOT EXISTS Refining_Process (
        Refine_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Input_Volume INTEGER NOT NULL,
        Output_Volume INTEGER NOT NULL,
        Refining_Date ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Additive_Chemical_Fingerprint TEXT,
        Throughput_Efficiency ${isUsingMysql ? 'DOUBLE' : 'REAL'},
        Batch_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        FOREIGN KEY (Batch_ID) REFERENCES Storage_Batch(Batch_ID)
      )`,
      // Distribution
      `CREATE TABLE IF NOT EXISTS Distribution (
        Distribution_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Dispatch_Volume INTEGER NOT NULL,
        Delivery_Status ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} NOT NULL,
        Adulteration_Test_Result TEXT,
        Final_Consumer_Hash TEXT,
        Refine_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        FOREIGN KEY (Refine_ID) REFERENCES Refining_Process(Refine_ID)
      )`,
      // Retail
      `CREATE TABLE IF NOT EXISTS Retail (
        Retail_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Station_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Receive_Volume INTEGER NOT NULL,
        Storage_Tank_Condition INTEGER,
        Distribution_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        FOREIGN KEY (Distribution_ID) REFERENCES Distribution(Distribution_ID)
      )`,
      // CO2_Emissions
      `CREATE TABLE IF NOT EXISTS CO2_Emissions (
        Emission_ID ${isUsingMysql ? 'INT PRIMARY KEY AUTO_INCREMENT' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
        Source_Type ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Emission_Amount ${isUsingMysql ? 'DOUBLE' : 'REAL'} NOT NULL,
        Measurement_Date ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Location ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Reference_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'}
      )`,
      // Environmental_Compliance_Report
      `CREATE TABLE IF NOT EXISTS Environmental_Compliance_Report (
        Report_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} PRIMARY KEY,
        Distribution_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Delivery_Status ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'},
        Adulteration_Test_Result ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'},
        Final_Consumer_Hash TEXT,
        Cumulative_Impact_CO2 ${isUsingMysql ? 'DOUBLE' : 'REAL'} DEFAULT 0,
        Footprint_EST ${isUsingMysql ? 'DOUBLE' : 'REAL'} DEFAULT 0,
        Energy_kJ ${isUsingMysql ? 'DOUBLE' : 'REAL'} DEFAULT 0,
        Water_Draw_Liters ${isUsingMysql ? 'DOUBLE' : 'REAL'} DEFAULT 0,
        Waste_Loss ${isUsingMysql ? 'DOUBLE' : 'REAL'} DEFAULT 0,
        Report_Date ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Status ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} DEFAULT 'Completed',
        FOREIGN KEY (Distribution_ID) REFERENCES Distribution(Distribution_ID)
      )`,
      // Reorder_Alerts - Auto-reorder triggers when tank levels fall below threshold
      `CREATE TABLE IF NOT EXISTS Reorder_Alerts (
        Alert_ID ${isUsingMysql ? 'INT PRIMARY KEY AUTO_INCREMENT' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
        Batch_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Tank_Number INTEGER NOT NULL,
        Current_Capacity INTEGER NOT NULL,
        Threshold_Level INTEGER DEFAULT 500,
        Alert_Status ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} DEFAULT 'PENDING',
        Alert_Type ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} DEFAULT 'LOW_STOCK',
        Alert_Message TEXT,
        Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
        Resolved_At DATETIME,
        FOREIGN KEY (Batch_ID) REFERENCES Storage_Batch(Batch_ID)
      )`,
      // JSON_Error_Snapshots - JSON correction and error snapshots with triggers
      `CREATE TABLE IF NOT EXISTS JSON_Error_Snapshots (
        Snapshot_ID ${isUsingMysql ? 'INT PRIMARY KEY AUTO_INCREMENT' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
        Table_Name ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Record_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Error_Type ${isUsingMysql ? 'VARCHAR(100)' : 'TEXT'} NOT NULL,
        Error_Message TEXT,
        Original_Data TEXT NOT NULL,
        Corrected_Data TEXT,
        Correction_Applied ${isUsingMysql ? 'BOOLEAN' : 'INTEGER'} DEFAULT 0,
        Applied_By ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Trigger_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
        Resolved_At DATETIME
      )`,
      // Transaction_Ledger
      `CREATE TABLE IF NOT EXISTS Transaction_Ledger (
        Transaction_ID ${isUsingMysql ? 'INT PRIMARY KEY AUTO_INCREMENT' : 'INTEGER PRIMARY KEY AUTOINCREMENT'},
        TableName ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Record_ID ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Operation ${isUsingMysql ? 'VARCHAR(50)' : 'TEXT'} NOT NULL DEFAULT 'INSERT',
        Old_Data TEXT,
        New_Data TEXT NOT NULL,
        Transaction_Data_Hash ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Previous_Transaction_Hash ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Digital_Signature_Sender ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} NOT NULL,
        Digital_Signature_Receiver ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'},
        Performed_By ${isUsingMysql ? 'VARCHAR(255)' : 'TEXT'} DEFAULT 'SYSTEM',
        Timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
      )`
    ];

    for (const sql of tables) {
      await query(sql);
    }

    // SQLite Migration: Ensure 'role' column exists in Users
    if (!isUsingMysql && sqliteDb) {
      const tableInfo: any = sqliteDb.prepare("PRAGMA table_info(Users)").all();
      const hasRole = tableInfo.some((col: any) => col.name === 'role');
      if (!hasRole) {
        console.log('Migrating SQLite: Adding role column to Users table...');
        sqliteDb.prepare("ALTER TABLE Users ADD COLUMN role TEXT NOT NULL DEFAULT 'USER'").run();
      }

      const ledgerInfo: any = sqliteDb.prepare("PRAGMA table_info(Transaction_Ledger)").all();
      const hasPerformedBy = ledgerInfo.some((col: any) => col.name === 'Performed_By');
      if (!hasPerformedBy) {
        console.log('Migrating SQLite: Adding Performed_By column to Transaction_Ledger...');
        sqliteDb.prepare("ALTER TABLE Transaction_Ledger ADD COLUMN Performed_By TEXT DEFAULT 'SYSTEM'").run();
      }
    }

    // MySQL Migration: Ensure 'Performed_By' column exists
    if (isUsingMysql && mysqlPool) {
      try {
        const columns: any = await query(`SHOW COLUMNS FROM Transaction_Ledger LIKE 'Performed_By'`);
        if (columns.length === 0) {
          console.log('Migrating MySQL: Adding Performed_By column to Transaction_Ledger...');
          await query(`ALTER TABLE Transaction_Ledger ADD COLUMN Performed_By VARCHAR(255) DEFAULT 'SYSTEM'`);
        }
      } catch (err) {
        console.error('MySQL Migration Error (Performed_By):', err);
      }
    }

    console.log('Database Schema Initialized.');
  } catch (err) {
    console.error('Error initializing schema:', err);
  }
}

export default { query, initializeDatabase };
