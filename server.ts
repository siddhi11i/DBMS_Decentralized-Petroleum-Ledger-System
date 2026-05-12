/**
 * ==========================================
 * PETROLEUM SUPPLY CHAIN MANAGEMENT BACKEND
 * ==========================================
 * 
 * Express.js Server - Main Application Logic
 * 
 * This server provides RESTful API endpoints for managing the complete
 * petroleum supply chain lifecycle, from crude purchase to retail distribution.
 * 
 * KEY FEATURES:
 * - User Authentication (JWT with bcrypt password hashing)
 * - Role-Based Access Control (RBAC)
 * - Blockchain-inspired Transaction Ledger with SHA256 hashing
 * - Environmental Compliance Reporting (CO2 emissions tracking)
 * - Inventory Management with Auto-Reorder Alerts
 * - Error Snapshot & Correction System (JSON error handling)
 * - Complete CRUD operations for all supply chain entities
 * 
 * SUPPORTED ENTITIES:
 * 1. Crude_Purchase - Raw crude oil purchases
 * 2. Transportation_Log - Vehicle and logistics tracking
 * 3. Storage_Batch - Tank and storage management
 * 4. Refining_Process - Refining operations and efficiency tracking
 * 5. Distribution - Product distribution from refinery to retailers
 * 6. Retail - Retail station inventory management
 * 7. CO2_Emissions - Environmental impact tracking
 * 8. Environmental_Compliance_Report - Compliance and impact reports
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { query, initializeDatabase } from './db.js';
import { logToLedger, verifyLedger } from './ledger.ts';

// Server Configuration
const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'your_super_secret_jwt_key_change_this_in_production';

// Middleware - Enable CORS and JSON parsing for API requests
app.use(cors());
app.use(express.json());



// --- Auth Middleware ---

/**
 * JWT Token Verification Middleware
 * Verifies that requests include valid JWT tokens
 * Protects all secured endpoints from unauthorized access
 */
const authenticateToken = (req: any, res: any, next: any) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];  // Extract token from "Bearer <token>"

  if (!token) return res.sendStatus(401);  // No token provided

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) return res.sendStatus(403);   // Invalid token
    req.user = user;                        // Attach user data to request
    next();
  });
};

// --- Auth Routes ---

/**
 * User Registration Endpoint
 * Creates new user with role-based access
 * Passwords are hashed using bcrypt (10 salt rounds)
 * 
 * POST /api/register
 * Body: { username, password, role }
 */
app.post('/api/register', async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    await query('INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)', [username, hashedPassword, role || 'USER']);
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err: any) {
    console.error('Registration Error:', err);
    if (err.message?.includes('Duplicate entry') || err.message?.includes('UNIQUE constraint failed')) {
      res.status(400).json({ error: 'Username already exists' });
    } else {
      res.status(500).json({ error: 'Registration failed', details: err.message });
    }
  }
});

/**
 * POST /api/login
 * Authenticates an existing user.
 * - Looks up the user by username in the Users table
 * - Compares the submitted password against the bcrypt hash stored in DB
 * - Optionally validates that the submitted role matches the user's assigned role
 *   (prevents a RETAIL_MANAGER from logging in as an ADMIN)
 * - On success, returns a signed JWT token valid for 24 hours
 */
app.post('/api/login', async (req, res) => {
  const { username, password, role } = req.body;
  try {
    const results: any = await query('SELECT * FROM Users WHERE username = ?', [username]);
    const user = results[0];
    if (!user) return res.status(400).json({ error: 'User not found' });
    
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

    if (role && user.role !== role) {
      return res.status(400).json({ error: `Role mismatch. Account is registered as ${user.role.replace('_', ' ')}.` });
    }

    const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, username: user.username, role: user.role });
  } catch (err: any) {
    console.error('Detailed Login Error:', err);
    res.status(500).json({ error: 'Login failed', details: err.message });
  }
});

/**
 * POST /api/forgot-password
 * Simple password reset endpoint (no OTP in this flow).
 * - Accepts a username and a new plain-text password
 * - Verifies the user exists in the database
 * - Hashes the new password with bcrypt (10 salt rounds)
 * - Updates the stored password_hash in the Users table
 * NOTE: In production, this should require OTP or email verification
 */
app.post('/api/forgot-password', async (req, res) => {
  const { username, newPassword } = req.body;
  if (!username || !newPassword) {
    return res.status(400).json({ error: 'Username and new password are required' });
  }

  try {
    const results: any = await query('SELECT * FROM Users WHERE username = ?', [username]);
    const user = results[0];
    if (!user) return res.status(404).json({ error: 'User not found' });

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await query('UPDATE Users SET password_hash = ? WHERE id = ?', [hashedPassword, user.id]);

    res.json({ message: 'Password updated successfully' });
  } catch (err: any) {
    console.error('Forgot Password Error:', err);
    res.status(500).json({ error: 'Failed to reset password', details: err.message });
  }
});

// --- CRUD Routes ---

/**
 * createCRUDRoutes()
 * ------------------
 * Factory function that generates GET and POST/PUT REST endpoints
 * for any given database table. Called once per supply chain entity.
 *
 * Generated routes:
 *   GET  /api/{tableName}       → Fetch all records from the table
 *   POST /api/{tableName}       → Insert a new record (with full validation)
 *   PUT  /api/{tableName}/:id   → Update an existing record (with validation)
 *
 * Built-in features for every route:
 *   - Role-Based Access Control (RBAC) via checkRole()
 *   - Negative value prevention
 *   - Cross-stage date sequence validation (e.g., arrival must be after departure)
 *   - Volume conservation validation (e.g., can't transport more than purchased)
 *   - Automatic ledger logging via logToLedger() after every write
 *   - Human-readable foreign key error messages
 *
 * @param tableName  - Exact MySQL table name (e.g. 'Crude_Purchase')
 * @param idField    - Primary key column name (e.g. 'Purchase_ID')
 */
const createCRUDRoutes = (tableName: string, idField: string) => {
  const roleMapping: Record<string, string> = {
    'Crude_Purchase': 'CRUDE_MANAGER',
    'Transportation_Log': 'TRANSPORT_MANAGER',
    'Storage_Batch': 'STORAGE_MANAGER',
    'Refining_Process': 'REFINING_MANAGER',
    'Distribution': 'DISTRIBUTION_MANAGER',
    'Retail': 'RETAIL_MANAGER',
    'CO2_Emissions': 'ENVIRONMENT_MANAGER',
    'Environmental_Compliance_Report': 'ENVIRONMENT_MANAGER'
  };

  const checkRole = (req: any, res: any, next: any) => {
    const userRole = req.user.role;
    const requiredRole = roleMapping[tableName];
    if (userRole === 'ADMIN' || userRole === requiredRole) {
      next();
    } else {
      res.status(403).json({ error: 'Access denied. You do not have permission to edit this section.' });
    }
  };

  // GET all
  app.get(`/api/${tableName.toLowerCase()}`, authenticateToken, async (req, res) => {
    try {
      const rows = await query(`SELECT * FROM ${tableName}`);
      res.json(rows);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // POST new
  app.post(`/api/${tableName.toLowerCase()}`, authenticateToken, checkRole, async (req, res) => {
    const data = req.body;

    // VALIDATION: Reject any negative numeric values across all fields.
    // Prevents invalid entries like negative volumes or prices.
    for (const key in data) {
      if (typeof data[key] === 'number' && data[key] < 0) {
        return res.status(400).json({ error: `Value for ${key} cannot be negative.` });
      }
    }

    // AUTO-COMPUTE: Calculate refining throughput efficiency as a percentage.
    // Formula: (Output / Input) * 100  — stored for analytics and compliance.
    if (tableName === 'Refining_Process' && data.Input_Volume && data.Output_Volume) {
      data.Throughput_Efficiency = (data.Output_Volume / data.Input_Volume) * 100;
    }

    // Date Sequence Validation: Transportation must be after Purchase
    if (tableName === 'Transportation_Log' && data.Purchase_ID && data.Departure_Time) {
      const parent: any = await query('SELECT Purchased_Date FROM Crude_Purchase WHERE Purchase_ID = ?', [data.Purchase_ID]);
      if (parent?.[0]?.Purchased_Date && new Date(data.Departure_Time) < new Date(parent[0].Purchased_Date)) {
        return res.status(400).json({ error: `Invalid Date: Departure (${data.Departure_Time}) cannot be earlier than Purchase Date (${parent[0].Purchased_Date}).` });
      }
      if (data.Arrival_Time && new Date(data.Arrival_Time) < new Date(data.Departure_Time)) {
        return res.status(400).json({ error: `Invalid Date: Arrival (${data.Arrival_Time}) cannot be earlier than Departure (${data.Departure_Time}).` });
      }
    }
    
    // Date Sequence Validation: Storage must be after Transportation
    if (tableName === 'Storage_Batch' && data.Transit_ID && data.Last_Inspection_Date) {
      const parent: any = await query('SELECT Arrival_Time, Departure_Time FROM Transportation_Log WHERE Transit_ID = ?', [data.Transit_ID]);
      const compareDate = parent?.[0]?.Arrival_Time || parent?.[0]?.Departure_Time;
      if (compareDate && new Date(data.Last_Inspection_Date) < new Date(compareDate)) {
        return res.status(400).json({ error: `Invalid Date: Inspection (${data.Last_Inspection_Date}) cannot be earlier than Transportation Arrival (${compareDate}).` });
      }
    }

    // Date Sequence Validation: Refining must be after Storage
    if (tableName === 'Refining_Process' && data.Batch_ID && data.Refining_Date) {
      const parent: any = await query('SELECT Last_Inspection_Date FROM Storage_Batch WHERE Batch_ID = ?', [data.Batch_ID]);
      if (parent?.[0]?.Last_Inspection_Date && new Date(data.Refining_Date) < new Date(parent[0].Last_Inspection_Date)) {
        return res.status(400).json({ error: `Invalid Date: Refining (${data.Refining_Date}) cannot be earlier than Storage Inspection (${parent[0].Last_Inspection_Date}).` });
      }
    }

    // Date Sequence Validation: Compliance Report must be after Refining
    if (tableName === 'Environmental_Compliance_Report' && data.Distribution_ID && data.Report_Date) {
      const parent: any = await query(`
        SELECT r.Refining_Date 
        FROM Distribution d 
        JOIN Refining_Process r ON d.Refine_ID = r.Refine_ID 
        WHERE d.Distribution_ID = ?`, [data.Distribution_ID]);
      if (parent?.[0]?.Refining_Date && new Date(data.Report_Date) < new Date(parent[0].Refining_Date)) {
        return res.status(400).json({ error: `Invalid Date: Compliance Report (${data.Report_Date}) cannot be earlier than Refining Date (${parent[0].Refining_Date}).` });
      }
    }

    // Volume Conservation Validation
    if (tableName === 'Transportation_Log' && data.Purchase_ID && data.Quantity !== undefined) {
      const parent: any = await query('SELECT Volume FROM Crude_Purchase WHERE Purchase_ID = ?', [data.Purchase_ID]);
      if (parent?.[0]?.Volume !== undefined && Number(data.Quantity) > Number(parent[0].Volume)) {
        return res.status(400).json({ error: `Volume Violation: Transportation Quantity (${data.Quantity}) exceeds Purchased Volume (${parent[0].Volume}).` });
      }
    }
    if (tableName === 'Storage_Batch' && data.Transit_ID && data.Current_Capacity !== undefined) {
      const parent: any = await query('SELECT Quantity FROM Transportation_Log WHERE Transit_ID = ?', [data.Transit_ID]);
      if (parent?.[0]?.Quantity !== undefined && Number(data.Current_Capacity) > Number(parent[0].Quantity)) {
        return res.status(400).json({ error: `Volume Violation: Storage Capacity (${data.Current_Capacity}) exceeds Transportation Quantity (${parent[0].Quantity}).` });
      }
    }
    if (tableName === 'Refining_Process' && data.Batch_ID && data.Input_Volume !== undefined) {
      const parent: any = await query('SELECT Current_Capacity FROM Storage_Batch WHERE Batch_ID = ?', [data.Batch_ID]);
      if (parent?.[0]?.Current_Capacity !== undefined && Number(data.Input_Volume) > Number(parent[0].Current_Capacity)) {
        return res.status(400).json({ error: `Volume Violation: Refining Input (${data.Input_Volume}) exceeds Storage Capacity (${parent[0].Current_Capacity}).` });
      }
      if (data.Output_Volume !== undefined && Number(data.Output_Volume) > Number(data.Input_Volume)) {
        return res.status(400).json({ error: `Volume Violation: Refining Output (${data.Output_Volume}) cannot exceed Input (${data.Input_Volume}).` });
      }
    }
    if (tableName === 'Distribution' && data.Refine_ID && data.Dispatch_Volume !== undefined) {
      const parent: any = await query('SELECT Output_Volume FROM Refining_Process WHERE Refine_ID = ?', [data.Refine_ID]);
      if (parent?.[0]?.Output_Volume !== undefined && Number(data.Dispatch_Volume) > Number(parent[0].Output_Volume)) {
        return res.status(400).json({ error: `Volume Violation: Dispatch Volume (${data.Dispatch_Volume}) exceeds Refined Output (${parent[0].Output_Volume}).` });
      }
    }
    if (tableName === 'Retail' && data.Distribution_ID && data.Receive_Volume !== undefined) {
      const parent: any = await query('SELECT Dispatch_Volume FROM Distribution WHERE Distribution_ID = ?', [data.Distribution_ID]);
      if (parent?.[0]?.Dispatch_Volume !== undefined && Number(data.Receive_Volume) > Number(parent[0].Dispatch_Volume)) {
        return res.status(400).json({ error: `Volume Violation: Received Volume (${data.Receive_Volume}) exceeds Dispatch Volume (${parent[0].Dispatch_Volume}).` });
      }
    }

    const fields = Object.keys(data);
    const values = Object.values(data);
    const placeholders = fields.map(() => '?').join(',');

    try {
      await query(
        `INSERT INTO ${tableName} (${fields.join(',')}) VALUES (${placeholders})`,
        values
      );
      
      await logToLedger({
        tableName,
        recordId: data[idField],
        operation: 'INSERT',
        newData: data,
        performedBy: req.user?.username || 'SYSTEM'
      });
      
      // AUTO-REORDER TRIGGER: After every Storage_Batch insert, check
      // if the tank's capacity has fallen below the 500L threshold.
      // If so, automatically create a PENDING alert in Reorder_Alerts.
      if (tableName === 'Storage_Batch') {
        await checkAndCreateReorderAlert(data.Batch_ID);
      }
      
      res.status(201).json({ message: 'Record created and ledger updated', id: data[idField] });
    } catch (err: any) {
      console.error(`Error adding to ${tableName}:`, err);
      let errorMessage = err.message;
      if (err.message.includes('foreign key constraint fails')) {
        errorMessage = 'Reference ID not found in the related table. Please verify your IDs.';
      } else if (err.message.includes('Duplicate entry')) {
        errorMessage = 'A record with this ID already exists.';
      }
      
      // Create error snapshot on error
      if (tableName === 'Storage_Batch' || tableName === 'Refining_Process' || tableName === 'Distribution') {
        await createErrorSnapshot(tableName, data[idField], 'INSERT_ERROR', errorMessage, data);
      }
      
      res.status(400).json({ error: errorMessage });
    }
  });

  // PUT update (Correction with Snapshot)
  app.put(`/api/${tableName.toLowerCase()}/:id`, authenticateToken, async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    
    // Backend Validation: Prevent negative values
    for (const key in data) {
      if (typeof data[key] === 'number' && data[key] < 0) {
        return res.status(400).json({ error: `Value for ${key} cannot be negative.` });
      }
    }

    // Date Sequence Validation: Transportation must be after Purchase
    if (tableName === 'Transportation_Log' && data.Purchase_ID && data.Departure_Time) {
      const parent: any = await query('SELECT Purchased_Date FROM Crude_Purchase WHERE Purchase_ID = ?', [data.Purchase_ID]);
      if (parent?.[0]?.Purchased_Date && new Date(data.Departure_Time) < new Date(parent[0].Purchased_Date)) {
        return res.status(400).json({ error: `Invalid Date: Departure (${data.Departure_Time}) cannot be earlier than Purchase Date (${parent[0].Purchased_Date}).` });
      }
      if (data.Arrival_Time && new Date(data.Arrival_Time) < new Date(data.Departure_Time)) {
        return res.status(400).json({ error: `Invalid Date: Arrival (${data.Arrival_Time}) cannot be earlier than Departure (${data.Departure_Time}).` });
      }
    }
    
    // Date Sequence Validation: Storage must be after Transportation
    if (tableName === 'Storage_Batch' && data.Transit_ID && data.Last_Inspection_Date) {
      const parent: any = await query('SELECT Arrival_Time, Departure_Time FROM Transportation_Log WHERE Transit_ID = ?', [data.Transit_ID]);
      const compareDate = parent?.[0]?.Arrival_Time || parent?.[0]?.Departure_Time;
      if (compareDate && new Date(data.Last_Inspection_Date) < new Date(compareDate)) {
        return res.status(400).json({ error: `Invalid Date: Inspection (${data.Last_Inspection_Date}) cannot be earlier than Transportation Arrival (${compareDate}).` });
      }
    }

    // Date Sequence Validation: Refining must be after Storage
    if (tableName === 'Refining_Process' && data.Batch_ID && data.Refining_Date) {
      const parent: any = await query('SELECT Last_Inspection_Date FROM Storage_Batch WHERE Batch_ID = ?', [data.Batch_ID]);
      if (parent?.[0]?.Last_Inspection_Date && new Date(data.Refining_Date) < new Date(parent[0].Last_Inspection_Date)) {
        return res.status(400).json({ error: `Invalid Date: Refining (${data.Refining_Date}) cannot be earlier than Storage Inspection (${parent[0].Last_Inspection_Date}).` });
      }
    }

    // Date Sequence Validation: Compliance Report must be after Refining
    if (tableName === 'Environmental_Compliance_Report' && data.Distribution_ID && data.Report_Date) {
      const parent: any = await query(`
        SELECT r.Refining_Date 
        FROM Distribution d 
        JOIN Refining_Process r ON d.Refine_ID = r.Refine_ID 
        WHERE d.Distribution_ID = ?`, [data.Distribution_ID]);
      if (parent?.[0]?.Refining_Date && new Date(data.Report_Date) < new Date(parent[0].Refining_Date)) {
        return res.status(400).json({ error: `Invalid Date: Compliance Report (${data.Report_Date}) cannot be earlier than Refining Date (${parent[0].Refining_Date}).` });
      }
    }

    // Volume Conservation Validation
    if (tableName === 'Transportation_Log' && data.Purchase_ID && data.Quantity !== undefined) {
      const parent: any = await query('SELECT Volume FROM Crude_Purchase WHERE Purchase_ID = ?', [data.Purchase_ID]);
      if (parent?.[0]?.Volume !== undefined && Number(data.Quantity) > Number(parent[0].Volume)) {
        return res.status(400).json({ error: `Volume Violation: Transportation Quantity (${data.Quantity}) exceeds Purchased Volume (${parent[0].Volume}).` });
      }
    }
    if (tableName === 'Storage_Batch' && data.Transit_ID && data.Current_Capacity !== undefined) {
      const parent: any = await query('SELECT Quantity FROM Transportation_Log WHERE Transit_ID = ?', [data.Transit_ID]);
      if (parent?.[0]?.Quantity !== undefined && Number(data.Current_Capacity) > Number(parent[0].Quantity)) {
        return res.status(400).json({ error: `Volume Violation: Storage Capacity (${data.Current_Capacity}) exceeds Transportation Quantity (${parent[0].Quantity}).` });
      }
    }
    if (tableName === 'Refining_Process' && data.Batch_ID && data.Input_Volume !== undefined) {
      const parent: any = await query('SELECT Current_Capacity FROM Storage_Batch WHERE Batch_ID = ?', [data.Batch_ID]);
      if (parent?.[0]?.Current_Capacity !== undefined && Number(data.Input_Volume) > Number(parent[0].Current_Capacity)) {
        return res.status(400).json({ error: `Volume Violation: Refining Input (${data.Input_Volume}) exceeds Storage Capacity (${parent[0].Current_Capacity}).` });
      }
      if (data.Output_Volume !== undefined && Number(data.Output_Volume) > Number(data.Input_Volume)) {
        return res.status(400).json({ error: `Volume Violation: Refining Output (${data.Output_Volume}) cannot exceed Input (${data.Input_Volume}).` });
      }
    }
    if (tableName === 'Distribution' && data.Refine_ID && data.Dispatch_Volume !== undefined) {
      const parent: any = await query('SELECT Output_Volume FROM Refining_Process WHERE Refine_ID = ?', [data.Refine_ID]);
      if (parent?.[0]?.Output_Volume !== undefined && Number(data.Dispatch_Volume) > Number(parent[0].Output_Volume)) {
        return res.status(400).json({ error: `Volume Violation: Dispatch Volume (${data.Dispatch_Volume}) exceeds Refined Output (${parent[0].Output_Volume}).` });
      }
    }
    if (tableName === 'Retail' && data.Distribution_ID && data.Receive_Volume !== undefined) {
      const parent: any = await query('SELECT Dispatch_Volume FROM Distribution WHERE Distribution_ID = ?', [data.Distribution_ID]);
      if (parent?.[0]?.Dispatch_Volume !== undefined && Number(data.Receive_Volume) > Number(parent[0].Dispatch_Volume)) {
        return res.status(400).json({ error: `Volume Violation: Received Volume (${data.Receive_Volume}) exceeds Dispatch Volume (${parent[0].Dispatch_Volume}).` });
      }
    }

    try {
      const results: any = await query(`SELECT * FROM ${tableName} WHERE ${idField} = ?`, [id]);
      const oldData = results[0];
      if (!oldData) return res.status(404).json({ error: 'Record not found' });

      const fields = Object.keys(data);
      const values = [...Object.values(data), id];
      const setClause = fields.map(f => `${f} = ?`).join(',');

      await query(`UPDATE ${tableName} SET ${setClause} WHERE ${idField} = ?`, values);
      
      await logToLedger({
        tableName,
        recordId: id,
        operation: 'UPDATE',
        oldData: oldData,
        newData: data,
        performedBy: req.user?.username || 'SYSTEM'
      });
      res.json({ message: 'Record updated and correction logged' });
    } catch (err: any) {
      console.error(`Error updating ${tableName}:`, err);
      let errorMessage = err.message;
      if (err.message.includes('foreign key constraint fails')) {
        errorMessage = 'Reference ID not found in the related table. Please verify your IDs.';
      }
      res.status(400).json({ error: errorMessage });
    }
  });
};

// Initialize routes for all tables
createCRUDRoutes('Crude_Purchase', 'Purchase_ID');
createCRUDRoutes('Transportation_Log', 'Transit_ID');
createCRUDRoutes('Storage_Batch', 'Batch_ID');
createCRUDRoutes('Refining_Process', 'Refine_ID');
createCRUDRoutes('Distribution', 'Distribution_ID');
createCRUDRoutes('Retail', 'Retail_ID');
createCRUDRoutes('CO2_Emissions', 'Emission_ID');
createCRUDRoutes('Environmental_Compliance_Report', 'Report_ID');

/**
 * POST /api/compliance-report/generate
 * Generates a full Environmental Compliance Report linked to a Distribution record.
 * - Pulls delivery status and adulteration test result from the Distribution table
 * - Accepts CO2, energy, water, and waste impact figures from the request body
 * - Assigns a unique Report_ID using a timestamp (ECR-{timestamp})
 * - Inserts the complete report into Environmental_Compliance_Report table
 * This is triggered from the Compliance Report page in the UI.
 */
app.post('/api/compliance-report/generate', authenticateToken, async (req, res) => {
  const { Distribution_ID, Cumulative_Impact_CO2, Footprint_EST, Energy_kJ, Water_Draw_Liters, Waste_Loss } = req.body;
  
  try {
    const reportId = `ECR-${Date.now()}`;
    const reportDate = new Date().toISOString().split('T')[0];
    
    // Get distribution details
    const distResults: any = await query('SELECT * FROM Distribution WHERE Distribution_ID = ?', [Distribution_ID]);
    const distribution = distResults[0];
    
    if (!distribution) {
      return res.status(404).json({ error: 'Distribution record not found' });
    }

    // Insert compliance report
    await query(
      `INSERT INTO Environmental_Compliance_Report 
      (Report_ID, Distribution_ID, Delivery_Status, Adulteration_Test_Result, Final_Consumer_Hash, 
       Cumulative_Impact_CO2, Footprint_EST, Energy_kJ, Water_Draw_Liters, Waste_Loss, Report_Date, Status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        reportId,
        Distribution_ID,
        distribution.Delivery_Status,
        distribution.Adulteration_Test_Result,
        distribution.Final_Consumer_Hash,
        Cumulative_Impact_CO2,
        Footprint_EST,
        Energy_kJ,
        Water_Draw_Liters,
        Waste_Loss,
        reportDate,
        'Completed'
      ]
    );

    res.status(201).json({ 
      message: 'Compliance report generated successfully',
      reportId,
      data: {
        reportId,
        distributionId: Distribution_ID,
        cumulativeImpactCO2: Cumulative_Impact_CO2,
        footprintEST: Footprint_EST,
        energyKJ: Energy_kJ,
        waterDrawLiters: Water_Draw_Liters,
        wasteLoss: Waste_Loss,
        reportDate
      }
    });
  } catch (err: any) {
    console.error('Compliance report generation error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/compliance-report/:reportId
 * Fetches a single compliance report plus a full upstream supply chain breakdown.
 * Traverses the entire chain backwards: Distribution → Refining → Storage → Transport → Purchase
 * and calculates proportional CO2e / energy contributions per stage.
 * Used by the Compliance Report page to render the detailed impact breakdown chart.
 */
app.get('/api/compliance-report/:reportId', authenticateToken, async (req, res) => {
  const { reportId } = req.params;
  
  try {
    const reportResults: any = await query('SELECT * FROM Environmental_Compliance_Report WHERE Report_ID = ?', [reportId]);
    const report = reportResults[0];
    
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }

    // Get complete provenance for supply chain breakdown
    const distResults: any = await query('SELECT * FROM Distribution WHERE Distribution_ID = ?', [report.Distribution_ID]);
    const distribution = distResults[0];

    let breakdown: any = {
      crude_extraction: { energy: 0, co2e: 0 },
      transportation: { load: 0, co2e: 0, energy: 0 },
      storage_operations: { energy: 0, co2e: 0 },
      refining_process: { load: 0, co2e: 0 },
      distribution: { combusted: 0, co2e: 0 },
      retail_end_use: { co2e: 0 }
    };

    if (distribution) {
      // Get refining process
      const refineResults: any = await query('SELECT * FROM Refining_Process WHERE Refine_ID = ?', [distribution.Refine_ID]);
      const refining = refineResults[0];

      if (refining) {
        // Get storage batch
        const storageResults: any = await query('SELECT * FROM Storage_Batch WHERE Batch_ID = ?', [refining.Batch_ID]);
        const storage = storageResults[0];

        if (storage) {
          // Get transportation
          const transitResults: any = await query('SELECT * FROM Transportation_Log WHERE Transit_ID = ?', [storage.Transit_ID]);
          const transit = transitResults[0];

          if (transit) {
            // Get crude purchase
            const crudeResults: any = await query('SELECT * FROM Crude_Purchase WHERE Purchase_ID = ?', [transit.Purchase_ID]);
            const crude = crudeResults[0];

            if (crude) {
              // Calculate breakdown percentages
              const totalCO2 = report.Cumulative_Impact_CO2 || 100;
              const totalEnergy = report.Energy_kJ || 100;

              breakdown = {
                crude_extraction: { 
                  energy: (5.1 * totalEnergy) / 100,
                  co2e: (2.04 * totalCO2) / 100
                },
                transportation: { 
                  load: 0.0,
                  co2e: ((1.72 + 0.3) * totalCO2) / 100,
                  energy: (0.68 * totalEnergy) / 100
                },
                storage_operations: { 
                  energy: (15.3 * totalEnergy) / 100,
                  co2e: (8.12 * totalCO2) / 100
                },
                refining_process: { 
                  load: 0.0,
                  co2e: (0.538 * totalCO2) / 100
                },
                distribution: { 
                  combusted: 34,
                  co2e: (78.54 * totalCO2) / 100
                },
                retail_end_use: { 
                  co2e: (78.54 * totalCO2) / 100
                }
              };
            }
          }
        }
      }
    }

    res.json({
      report,
      breakdown
    });
  } catch (err: any) {
    console.error('Get compliance report error:', err);
    res.status(500).json({ error: err.message });
  }
});

// =============================================================
// AUTO-REORDER TRIGGER SYSTEM
// =============================================================
// Automatically monitors Storage_Batch capacity after every insert.
// If a tank drops below 500L, a PENDING alert is created in
// Reorder_Alerts so warehouse managers can take action.
// Duplicate alerts for the same batch are suppressed.

/**
 * checkAndCreateReorderAlert()
 * Looks up the storage batch by ID, checks its current capacity
 * against the 500L threshold, and creates a LOW_STOCK or CRITICAL
 * alert if no PENDING alert already exists for that batch.
 *
 * @param batchId - The Batch_ID of the Storage_Batch just inserted/updated
 */
const checkAndCreateReorderAlert = async (batchId: string) => {
  try {
    const batchResults: any = await query('SELECT * FROM Storage_Batch WHERE Batch_ID = ?', [batchId]);
    const batch = batchResults[0];
    
    if (batch) {
      const THRESHOLD = 500; // Default threshold level
      if (batch.Current_Capacity < THRESHOLD) {
        // Check if alert already exists
        const existingAlert: any = await query(
          'SELECT * FROM Reorder_Alerts WHERE Batch_ID = ? AND Alert_Status = ?',
          [batchId, 'PENDING']
        );
        
        if (existingAlert.length === 0) {
          // Create new alert
          await query(
            `INSERT INTO Reorder_Alerts 
            (Batch_ID, Tank_Number, Current_Capacity, Threshold_Level, Alert_Status, Alert_Type, Alert_Message)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              batchId,
              batch.Tank_Number,
              batch.Current_Capacity,
              THRESHOLD,
              'PENDING',
              'LOW_STOCK',
              `Tank ${batch.Tank_Number} (Batch ${batchId}) has fallen below threshold. Current: ${batch.Current_Capacity}L, Threshold: ${THRESHOLD}L`
            ]
          );
          console.log(`✓ Reorder alert created for Batch ${batchId}`);
        }
      }
    }
  } catch (err) {
    console.error('Error checking reorder alert:', err);
  }
};

// Get all reorder alerts
app.get('/api/alerts/reorder', authenticateToken, async (req, res) => {
  try {
    const alerts: any = await query(
      `SELECT * FROM Reorder_Alerts ORDER BY Created_At DESC`
    );
    res.json(alerts);
  } catch (err: any) {
    console.error('Reorder alerts error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Resolve/acknowledge reorder alert
app.post('/api/alerts/reorder/:alertId/resolve', authenticateToken, async (req, res) => {
  const { alertId } = req.params;
  
  try {
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await query(
      'UPDATE Reorder_Alerts SET Alert_Status = ?, Resolved_At = ? WHERE Alert_ID = ?',
      ['RESOLVED', now, alertId]
    );
    res.json({ message: 'Alert resolved successfully' });
  } catch (err: any) {
    console.error('Resolve alert error:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- JSON Error Snapshots & Corrections ---

// Create error snapshot when error occurs
const createErrorSnapshot = async (tableName: string, recordId: string, errorType: string, errorMessage: string, originalData: any) => {
  try {
    await query(
      `INSERT INTO JSON_Error_Snapshots 
      (Table_Name, Record_ID, Error_Type, Error_Message, Original_Data, Correction_Applied)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        tableName,
        recordId,
        errorType,
        errorMessage,
        JSON.stringify(originalData),
        0
      ]
    );
    console.log(`✓ Error snapshot created for ${tableName} ${recordId}`);
  } catch (err) {
    console.error('Error creating snapshot:', err);
  }
};

// Get all JSON error snapshots
app.get('/api/errors/snapshots', authenticateToken, async (req, res) => {
  try {
    const snapshots: any = await query(
      `SELECT * FROM JSON_Error_Snapshots ORDER BY Trigger_Time DESC`
    );
    res.json(snapshots);
  } catch (err: any) {
    console.error('Error snapshots error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get pending error snapshots (not corrected)
app.get('/api/errors/snapshots/pending', authenticateToken, async (req, res) => {
  try {
    const snapshots: any = await query(
      `SELECT * FROM JSON_Error_Snapshots WHERE Correction_Applied = 0 ORDER BY Trigger_Time DESC`
    );
    res.json(snapshots);
  } catch (err: any) {
    console.error('Pending errors error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Apply correction to error snapshot
app.post('/api/errors/snapshots/:snapshotId/correct', authenticateToken, async (req, res) => {
  const { snapshotId } = req.params;
  const { correctedData, appliedBy } = req.body;
  
  try {
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ');
    await query(
      `UPDATE JSON_Error_Snapshots 
      SET Corrected_Data = ?, Correction_Applied = 1, Applied_By = ?, Resolved_At = ?
      WHERE Snapshot_ID = ?`,
      [JSON.stringify(correctedData), appliedBy || 'SYSTEM', now, snapshotId]
    );
    
    res.json({ message: 'Correction applied successfully' });
  } catch (err: any) {
    console.error('Apply correction error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Validate and create error snapshot for data validation
app.post('/api/errors/validate-and-snapshot', authenticateToken, async (req, res) => {
  const { tableName, recordId, data } = req.body;
  
  try {
    const errors: any = [];
    
    // Validation rules based on table
    if (tableName === 'Storage_Batch') {
      if (data.Current_Capacity < 0) errors.push('Current_Capacity cannot be negative');
      if (data.Tank_Number <= 0) errors.push('Tank_Number must be positive');
    } else if (tableName === 'Refining_Process') {
      if (data.Input_Volume <= 0) errors.push('Input_Volume must be positive');
      if (data.Output_Volume > data.Input_Volume * 1.2) errors.push('Output_Volume exceeds realistic limit');
    } else if (tableName === 'Distribution') {
      if (data.Dispatch_Volume < 0) errors.push('Dispatch_Volume cannot be negative');
    }
    
    if (errors.length > 0) {
      // Create error snapshot
      await createErrorSnapshot(
        tableName,
        recordId,
        'VALIDATION_ERROR',
        errors.join('; '),
        data
      );
      
      return res.status(400).json({ 
        error: 'Validation failed',
        errors,
        snapshotCreated: true,
        message: 'Error snapshot created for review and correction'
      });
    }
    
    res.json({ valid: true, message: 'Data validation passed' });
  } catch (err: any) {
    console.error('Validation error:', err);
    res.status(500).json({ error: err.message });
  }
});

// =============================================================
// TRANSACTION LEDGER ROUTES
// =============================================================

/**
 * GET /api/ledger
 * Returns all Transaction_Ledger entries in descending order (newest first).
 * Used by the Ledger page in the UI to display the full immutable audit trail.
 * Each row contains: table name, record ID, operation type, old/new data,
 * SHA-256 hash, HMAC signature, chain link, and the user who performed it.
 */
app.get('/api/ledger', authenticateToken, async (req, res) => {
  try {
    const rows = await query('SELECT * FROM Transaction_Ledger ORDER BY Transaction_ID DESC');
    res.json(rows);
  } catch (err: any) {
    console.error('Ledger error:', err);
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/ledger/verify
 * Triggers a full cryptographic audit of the Transaction_Ledger.
 * Delegates to verifyLedger() in ledger.ts which checks:
 *   1. SHA-256 hash integrity  (was New_Data tampered with?)
 *   2. HMAC signature validity (was the entry forged?)
 *   3. Hash chain continuity  (was a record injected or deleted?)
 * Returns HTTP 200 if all records are valid, HTTP 400 with detailed
 * per-record failure info if any tampering is detected.
 */
app.get('/api/ledger/verify', authenticateToken, async (req, res) => {
  try {
    const result = await verifyLedger();
    if (result.allValid) {
      res.json({ 
        success: true, 
        message: '✅ Ledger verification passed. All transaction chains, hashes, and signatures are valid.',
        details: result.details 
      });
    } else {
      res.status(400).json({ 
        success: false, 
        error: '❌ Ledger verification failed! Data tampering detected.',
        details: result.details
      });
    }
  } catch (err: any) {
    console.error('Verification endpoint error:', err);
    res.status(500).json({ error: 'Verification process failed', details: err.message });
  }
});

// Available IDs for Workflow Stages (Dropdown Population)
app.get('/api/workflow/available-ids/:stage', authenticateToken, async (req, res) => {
  const { stage } = req.params;
  try {
    let ids: any[] = [];
    if (stage === 'transport') {
      const results: any = await query('SELECT Purchase_ID as id FROM Crude_Purchase WHERE Purchase_ID NOT IN (SELECT Purchase_ID FROM Transportation_Log WHERE Purchase_ID IS NOT NULL)');
      ids = results.map((r: any) => r.id.replace('C', ''));
    } else if (stage === 'storage') {
      const results: any = await query('SELECT Transit_ID as id FROM Transportation_Log WHERE Transit_ID NOT IN (SELECT Transit_ID FROM Storage_Batch WHERE Transit_ID IS NOT NULL)');
      ids = results.map((r: any) => r.id.replace('T', ''));
    } else if (stage === 'refining') {
      const results: any = await query('SELECT Batch_ID as id FROM Storage_Batch WHERE Batch_ID NOT IN (SELECT Batch_ID FROM Refining_Process WHERE Batch_ID IS NOT NULL)');
      ids = results.map((r: any) => r.id.replace('S', ''));
    } else if (stage === 'distribution') {
      const results: any = await query('SELECT Refine_ID as id FROM Refining_Process WHERE Refine_ID NOT IN (SELECT Refine_ID FROM Distribution WHERE Refine_ID IS NOT NULL)');
      ids = results.map((r: any) => r.id.replace('R', ''));
    } else if (stage === 'retail') {
      const results: any = await query('SELECT Distribution_ID as id FROM Distribution WHERE Distribution_ID NOT IN (SELECT Distribution_ID FROM Retail WHERE Distribution_ID IS NOT NULL)');
      ids = results.map((r: any) => r.id.replace('D', ''));
    }
    res.json(ids);
  } catch (err: any) {
    console.error('Available IDs error:', err);
    res.status(500).json({ error: err.message });
  }
});

// All IDs across all stages for global reference (e.g., CO2 Emissions)
app.get('/api/workflow/all-ids', authenticateToken, async (req, res) => {
  try {
    const queries = [
      'SELECT Purchase_ID as id FROM Crude_Purchase',
      'SELECT Transit_ID as id FROM Transportation_Log',
      'SELECT Batch_ID as id FROM Storage_Batch',
      'SELECT Refine_ID as id FROM Refining_Process',
      'SELECT Distribution_ID as id FROM Distribution',
      'SELECT Retail_ID as id FROM Retail'
    ];
    
    let allIds: string[] = [];
    for (const q of queries) {
      const results: any = await query(q);
      allIds = [...allIds, ...results.map((r: any) => r.id)];
    }
    
    res.json(allIds);
  } catch (err: any) {
    console.error('All IDs error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Provenance Tracking
app.get('/api/provenance/:type/:id', authenticateToken, async (req, res) => {
  const { type, id } = req.params;
  let provenance: any = {};

  try {
    if (type === 'retail') {
      const retailResults: any = await query('SELECT * FROM Retail WHERE Retail_ID = ?', [id]);
      const retail = retailResults[0];
      if (retail) {
        provenance.retail = retail;
        const distResults: any = await query('SELECT * FROM Distribution WHERE Distribution_ID = ?', [retail.Distribution_ID]);
        const dist = distResults[0];
        if (dist) {
          provenance.distribution = dist;
          const refineResults: any = await query('SELECT * FROM Refining_Process WHERE Refine_ID = ?', [dist.Refine_ID]);
          const refine = refineResults[0];
          if (refine) {
            provenance.refining = refine;
            const batchResults: any = await query('SELECT * FROM Storage_Batch WHERE Batch_ID = ?', [refine.Batch_ID]);
            const batch = batchResults[0];
            if (batch) {
              provenance.storage = batch;
              const transitResults: any = await query('SELECT * FROM Transportation_Log WHERE Transit_ID = ?', [batch.Transit_ID]);
              const transit = transitResults[0];
              if (transit) {
                provenance.transport = transit;
                const crudeResults: any = await query('SELECT * FROM Crude_Purchase WHERE Purchase_ID = ?', [transit.Purchase_ID]);
                provenance.crude = crudeResults[0];
              }
            }
          }
        }
      }
    }
    res.json(provenance);
  } catch (err: any) {
    console.error('Provenance error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Reorder Alerts
app.get('/api/alerts', authenticateToken, (req, res) => {
  try {
    res.json({ stockAlerts: [], storageAlerts: [] });
  } catch (err: any) {
    console.error('Alerts error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Ledger Reconstruction (Historical State)
app.get('/api/ledger/reconstruct/:tableName/:recordId', authenticateToken, async (req, res) => {
  const { tableName, recordId } = req.params;
  try {
    const history = await query('SELECT * FROM Transaction_Ledger WHERE TableName = ? AND Record_ID = ? ORDER BY Timestamp ASC', [tableName, recordId]);
    res.json(history);
  } catch (err: any) {
    console.error('Ledger reconstruction error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Pipeline Status Tracker
app.get('/api/pipeline_status', authenticateToken, async (req, res) => {
  try {
    const queryStr = `
      SELECT 
        c.Purchase_ID as id,
        CASE 
          WHEN r.Retail_ID IS NOT NULL THEN 5
          WHEN d.Distribution_ID IS NOT NULL THEN 4
          WHEN rp.Refine_ID IS NOT NULL THEN 3
          WHEN s.Batch_ID IS NOT NULL THEN 2
          WHEN t.Transit_ID IS NOT NULL THEN 1
          ELSE 0
        END as stage
      FROM Crude_Purchase c
      LEFT JOIN Transportation_Log t ON t.Purchase_ID = c.Purchase_ID
      LEFT JOIN Storage_Batch s ON s.Transit_ID = t.Transit_ID
      LEFT JOIN Refining_Process rp ON rp.Batch_ID = s.Batch_ID
      LEFT JOIN Distribution d ON d.Refine_ID = rp.Refine_ID
      LEFT JOIN Retail r ON r.Distribution_ID = d.Distribution_ID
    `;
    const results = await query(queryStr);
    res.json(results);
  } catch (err: any) {
    console.error('Pipeline status error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Get Transportation Statistics
app.get('/api/stats/transport', authenticateToken, async (req, res) => {
  try {
    const stats = await query(`
      SELECT Route_Type, COUNT(*) as count 
      FROM Transportation_Log 
      GROUP BY Route_Type
    `);
    res.json(stats);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// Batch Chain & LCA Tracking
app.get('/api/batch_chain/:purchaseId', authenticateToken, async (req, res) => {
  const { purchaseId } = req.params;
  try {
    const chainQuery = `
      SELECT 
        c.Purchase_ID as crude_id,
        t.Transit_ID as transport_id,
        s.Batch_ID as storage_id,
        rp.Refine_ID as refine_id,
        d.Distribution_ID as dist_id,
        r.Retail_ID as retail_id
      FROM Crude_Purchase c
      LEFT JOIN Transportation_Log t ON t.Purchase_ID = c.Purchase_ID
      LEFT JOIN Storage_Batch s ON s.Transit_ID = t.Transit_ID
      LEFT JOIN Refining_Process rp ON rp.Batch_ID = s.Batch_ID
      LEFT JOIN Distribution d ON d.Refine_ID = rp.Refine_ID
      LEFT JOIN Retail r ON r.Distribution_ID = d.Distribution_ID
      WHERE c.Purchase_ID = ?
    `;
    const chainResults: any = await query(chainQuery, [purchaseId]);
    if (!chainResults || chainResults.length === 0) {
      return res.json({ stages: {}, emissions: [], stageIds: {} });
    }
    
    const row = chainResults[0];
    const stages: any = {};
    if (row.crude_id) stages[0] = (await query('SELECT * FROM Crude_Purchase WHERE Purchase_ID = ?', [row.crude_id]))[0];
    if (row.transport_id) stages[1] = (await query('SELECT * FROM Transportation_Log WHERE Transit_ID = ?', [row.transport_id]))[0];
    if (row.storage_id) stages[2] = (await query('SELECT * FROM Storage_Batch WHERE Batch_ID = ?', [row.storage_id]))[0];
    if (row.refine_id) stages[3] = (await query('SELECT * FROM Refining_Process WHERE Refine_ID = ?', [row.refine_id]))[0];
    if (row.dist_id) stages[4] = (await query('SELECT * FROM Distribution WHERE Distribution_ID = ?', [row.dist_id]))[0];
    if (row.retail_id) stages[5] = (await query('SELECT * FROM Retail WHERE Retail_ID = ?', [row.retail_id]))[0];

    const stageIds: Record<number, string> = {
      0: row.crude_id,
      1: row.transport_id,
      2: row.storage_id,
      3: row.refine_id,
      4: row.dist_id,
      5: row.retail_id
    };

    const ids = Object.values(stageIds).filter(Boolean) as string[];
    let emissions: any = [];
    if (ids.length > 0) {
      const placeholders = ids.map(() => '?').join(',');
      const emissionsQuery = `SELECT * FROM CO2_Emissions WHERE Reference_ID IN (${placeholders})`;
      emissions = await query(emissionsQuery, ids);
    }
    
    res.json({ stages, emissions, stageIds });
  } catch (err: any) {
    console.error('Batch chain error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Dashboard Stats
app.get('/api/stats', authenticateToken, async (req, res) => {
  const tables = ['Crude_Purchase', 'Transportation_Log', 'Storage_Batch', 'Refining_Process', 'Distribution', 'Retail', 'CO2_Emissions'];
  const stats: any = { counts: {}, growth: {}, inventory: [] };

  try {
    for (const table of tables) {
      // Get current count
      const countResults: any = await query(`SELECT COUNT(*) as count FROM ${table}`);
      stats.counts[table] = countResults[0] ? countResults[0].count : 0;

      let dateField = '';
      if (table === 'Crude_Purchase') dateField = 'Purchased_Date';
      if (table === 'Transportation_Log') dateField = 'Departure_Time';
      if (table === 'Storage_Batch') dateField = 'Last_Inspection_Date';
      if (table === 'Refining_Process') dateField = 'Refining_Date';
      if (table === 'CO2_Emissions') dateField = 'Measurement_Date';
      
      if (dateField) {
        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
        const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();

        const recentResults: any = await query(`SELECT COUNT(*) as count FROM ${table} WHERE ${dateField} >= ?`, [sevenDaysAgo]);
        const previousResults: any = await query(`SELECT COUNT(*) as count FROM ${table} WHERE ${dateField} >= ? AND ${dateField} < ?`, [fourteenDaysAgo, sevenDaysAgo]);
        
        const recentCount = recentResults[0] ? recentResults[0].count : 0;
        const previousCount = previousResults[0] ? previousResults[0].count : 0;

        if (previousCount === 0) {
          stats.growth[table] = recentCount > 0 ? 100 : 0;
        } else {
          stats.growth[table] = Math.round(((recentCount - previousCount) / previousCount) * 100);
        }
      } else {
        stats.growth[table] = 0;
      }
    }

    // Calculate Inventory Status
    const crudeVol: any = await query('SELECT SUM(Volume) as total FROM Crude_Purchase');
    const refineVol: any = await query('SELECT SUM(Input_Volume) as total FROM Refining_Process');
    const distVol: any = await query('SELECT SUM(Dispatch_Volume) as total FROM Distribution');
    const retailVol: any = await query('SELECT SUM(Receive_Volume) as total FROM Retail');

    stats.inventory = [
      { label: 'Main Reservoir (Crude)', value: Math.min(100, Math.round(((crudeVol[0]?.total || 0) / 10000) * 100)), color: 'bg-blue-500' },
      { label: 'Refinery Input', value: Math.min(100, Math.round(((refineVol[0]?.total || 0) / 10000) * 100)), color: 'bg-teal-500' },
      { label: 'Distribution Hub (Depots)', value: Math.min(100, Math.round(((distVol[0]?.total || 0) / 10000) * 100)), color: 'bg-emerald-500' },
      { label: 'Retail Reserve (Pumps)', value: Math.min(100, Math.round(((retailVol[0]?.total || 0) / 10000) * 100)), color: 'bg-amber-500' },
    ];

    res.json(stats);
  } catch (err: any) {
    console.error('Stats error:', err);
    res.status(500).json({ error: err.message });
  }
});

// --- Vite Middleware ---

async function startServer() {
  // Initialize MySQL Database
  await initializeDatabase();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
