# PETROLEUM SUPPLY CHAIN MANAGEMENT SYSTEM
## Complete Project Documentation & Analysis Report

---

## 📋 TABLE OF CONTENTS
1. [Project Overview](#project-overview)
2. [Technology Stack](#technology-stack)
3. [Architecture & Design](#architecture--design)
4. [Database Schema](#database-schema)
5. [File Structure & Components](#file-structure--components)
6. [API Endpoints Reference](#api-endpoints-reference)
7. [Key Features & Functionalities](#key-features--functionalities)
8. [Security Implementation](#security-implementation)
9. [Environmental Tracking](#environmental-tracking)
10. [User Roles & Permissions](#user-roles--permissions)
11. [Workflow & Data Flow](#workflow--data-flow)

---

## 1. PROJECT OVERVIEW

### Project Name
**Petroleum Chain Integrity** - A Premium Petroleum Supply Chain Management System

### Project Description
A comprehensive full-stack web application designed to manage the complete lifecycle of petroleum products from extraction through distribution to retail. The system implements blockchain-inspired transaction ledgers to ensure transparency and data integrity throughout the supply chain.

### Purpose & Goals
- **Primary Goal**: Enable end-to-end supply chain transparency with immutable audit trails
- **Transparency**: Track petroleum products from crude purchase to final consumer
- **Compliance**: Monitor environmental compliance and CO2 emissions
- **Efficiency**: Automate inventory management with intelligent reorder systems
- **Data Integrity**: Use cryptographic hashing (SHA256) for transaction verification
- **Role-Based Access**: Implement multi-tier access control for different operational roles

### Project Type
- Full-Stack Web Application
- Multi-tier Architecture (Frontend + Backend + Database)
- Cross-Platform (Windows, Linux, macOS compatible)
- Cloud-Ready (Docker and deployment-friendly)

---

## 2. TECHNOLOGY STACK

### Frontend Technologies
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Framework** | React | 19.0.0 | UI component framework |
| **Language** | TypeScript | ~5.8.2 | Type-safe JavaScript |
| **Build Tool** | Vite | 6.2.0 | Fast build bundler |
| **Styling** | Tailwind CSS | 4.1.14 | Utility-first CSS framework |
| **Styling Tool** | Tailwind Vite Plugin | 4.1.14 | Vite integration for Tailwind |
| **Animation** | Framer Motion | 12.23.24 | Smooth UI animations |
| **Icons** | Lucide React | 0.546.0 | Icon library (30+ icons used) |
| **Routing** | React Router DOM | 7.13.2 | Client-side routing |
| **HTTP Client** | Axios | 1.14.0 | API communication |
| **Data Viz** | D3.js | 7.9.0 | Data visualization and charts |
| **CSS Utilities** | Clsx | 2.1.1 | Conditional class names |
| **CSS Merge** | Tailwind Merge | 3.5.0 | Smart CSS class merging |
| **Auto-prefixer** | Autoprefixer | 10.4.21 | CSS vendor prefixes |
| **DOM** | React DOM | 19.0.0 | React DOM rendering |

### Backend Technologies
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Framework** | Express.js | 4.21.2 | REST API server |
| **Language** | TypeScript | ~5.8.2 | Type-safe backend code |
| **Runtime** | Node.js | Latest | JavaScript runtime |
| **Runtime Executor** | TSX | 4.21.0 | TypeScript execution |
| **HTTP Tool** | Axios | 1.14.0 | HTTP requests (client-side) |
| **CORS** | CORS | 2.8.6 | Cross-origin request handling |
| **Auth** | JSON Web Tokens | 9.0.3 | JWT token generation/verification |
| **Password Hash** | bcryptjs | 3.0.3 | Secure password hashing |
| **Environment** | dotenv | 17.2.3 | Environment variable management |
| **Build Tool** | Vite | 6.2.0 | Development/production bundling |

### Database Technologies
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Primary DB** | MySQL | 5.7+ | Production database (relational) |
| **MySQL Driver** | mysql2 | 3.20.0 | Async MySQL connection pooling |
| **Fallback DB** | SQLite | Latest | Development/preview database |
| **SQLite Driver** | better-sqlite3 | 12.8.0 | Synchronous SQLite operations |
| **SQL** | - | - | Structured Query Language |

### Java Integration Technologies
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Language** | Java | JDK 11+ | Backend processing (optional) |
| **JDBC** | MySQL JDBC | Latest | Java-MySQL connectivity |

### Development & DevOps
| Category | Technology | Version | Purpose |
|----------|-----------|---------|---------|
| **Package Manager** | npm | Latest | Dependency management |
| **Linter** | TypeScript Compiler | ~5.8.2 | Type checking (tsc --noEmit) |
| **Security** | - | - | SSL/TLS ready (MySQL SSL flags) |

---

## 3. ARCHITECTURE & DESIGN

### System Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (BROWSER)                       │
│                   React 19 + TypeScript + Vite                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ - Authentication (Login/Register)                          │ │
│  │ - Dashboard & Navigation                                   │ │
│  │ - Data Management Pages (CRUD Operations)                  │ │
│  │ - Dark/Light Theme Toggle                                  │ │
│  │ - Real-time Data Fetching & Filtering                      │ │
│  │ - Data Export (CSV)                                        │ │
│  └────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┐ │
                           ↕ (Axios API Calls)
┌────────────────────────────────────────────────────────────────┐ │
│                    SERVER LAYER (Express.js)                     │ │
│                  TypeScript + Node.js Runtime                    │ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Authentication Service                                     │ │
│  │ - User Registration (with role assignment)                │ │
│  │ - Login with JWT token generation                         │ │
│  │ - Password hashing with bcryptjs                          │ │
│  │                                                             │ │
│  │ CRUD API Endpoints                                         │ │
│  │ - Crude_Purchase Management                               │ │
│  │ - Transportation_Log Tracking                              │ │
│  │ - Storage_Batch Inventory                                 │ │
│  │ - Refining_Process Monitoring                             │ │
│  │ - Distribution Management                                 │ │
│  │ - Retail Operations                                        │ │
│  │ - CO2_Emissions Tracking                                  │ │
│  │ - Environmental_Compliance_Report Generation              │ │
│  │                                                             │ │
│  │ Blockchain-Inspired Features                              │ │
│  │ - Transaction Ledger (SHA256 hashing)                     │ │
│  │ - Data Integrity Verification                             │ │
│  │ - Immutable Audit Trail                                   │ │
│  │                                                             │ │
│  │ Inventory Management                                       │ │
│  │ - Auto-Reorder Alerts (threshold: 500L)                   │ │
│  │ - Stock Level Monitoring                                  │ │
│  │                                                             │ │
│  │ Error Management                                           │ │
│  │ - JSON Error Snapshots                                    │ │
│  │ - Correction Application                                  │ │
│  │ - Error Tracking & History                                │ │
│  │                                                             │ │
│  │ Role-Based Access Control (RBAC)                          │ │
│  │ - Admin Override                                           │ │
│  │ - Manager-Level Permissions                               │ │
│  └────────────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────────────┐ │
                         ↕ (SQL Queries)
┌────────────────────────────────────────────────────────────────┐ │
│                      DATABASE LAYER                              │ │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │ Primary: MySQL (Production)                                │ │
│  │ - Connection Pooling (5 connections)                      │ │
│  │ - Automatic Timeout & Fallback                            │ │
│  │                                                             │ │
│  │ Fallback: SQLite (Development/Preview)                    │ │
│  │ - File-based database (petroleum_supply_chain.db)        │ │
│  │ - Foreign key constraints enabled                         │ │
│  │                                                             │ │
│  │ Tables (11 main + 2 support tables)                        │ │
│  │ - Users, Crude_Purchase, Transportation_Log              │ │
│  │ - Storage_Batch, Refining_Process, Distribution          │ │
│  │ - Retail, CO2_Emissions, Environmental_Compliance        │ │
│  │ - Transaction_Ledger, Reorder_Alerts, JSON_Error_Snapshots
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

### Design Patterns Used

1. **MVC Pattern** (Model-View-Controller)
   - Models: Database schemas and entities
   - Views: React components (frontend)
   - Controllers: Express.js route handlers

2. **Middleware Pattern**
   - CORS middleware for cross-origin requests
   - JWT authentication middleware
   - Role-based access control middleware

3. **Context API Pattern**
   - Theme context for dark/light mode
   - User authentication context (inferred)

4. **Layered Architecture**
   - Presentation Layer: React components
   - Business Logic Layer: Express.js routes
   - Data Access Layer: Database queries

5. **Repository Pattern**
   - Centralized database query execution
   - Database abstraction (MySQL/SQLite)

---

## 4. DATABASE SCHEMA

### Database Overview
- **Total Tables**: 13 (11 main + 2 support)
- **Primary Database**: MySQL
- **Fallback Database**: SQLite
- **Key Constraint**: Foreign keys enabled

### Table Structures

#### 1. **Users Table** (User Management)
```sql
CREATE TABLE Users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'USER'
);
```
**Purpose**: Store user credentials and role assignments
**Fields**:
- `id`: Unique user identifier (auto-incremented)
- `username`: Unique username for login
- `password_hash`: Bcrypt hashed password (10 rounds)
- `role`: User role for access control (see User Roles section)

---

#### 2. **Crude_Purchase Table** (Supply Chain Start)
```sql
CREATE TABLE Crude_Purchase (
  Purchase_ID VARCHAR(255) PRIMARY KEY,
  Volume INT NOT NULL,
  Price INT NOT NULL,
  Grade VARCHAR(255) NOT NULL,
  Purchased_Date VARCHAR(255) NOT NULL
);
```
**Purpose**: Track crude oil purchases from suppliers
**Fields**:
- `Purchase_ID`: Unique purchase identifier (e.g., P12042)
- `Volume`: Volume of crude purchased (in barrels/liters)
- `Price`: Cost per unit
- `Grade`: Quality grade of crude (A, B, etc.)
- `Purchased_Date`: Date of purchase

**Sample Data**:
- P12042: 5000 barrels of Grade A crude at $70/unit
- P44569: 4650 barrels of Grade B crude at $68/unit
- P67001: 6900 barrels of Grade A crude at $88/unit

---

#### 3. **Transportation_Log Table** (Logistics Tracking)
```sql
CREATE TABLE Transportation_Log (
  Transit_ID VARCHAR(255) PRIMARY KEY,
  Vehicle_ID VARCHAR(255) NOT NULL,
  Driver_ID VARCHAR(255),
  Quantity INT,
  Route_Type VARCHAR(50) NOT NULL,
  Departure_Time VARCHAR(255) NOT NULL,
  Arrival_Time VARCHAR(255),
  Fuel_Quality VARCHAR(255) NOT NULL,
  Purchase_ID VARCHAR(255),
  FOREIGN KEY (Purchase_ID) REFERENCES Crude_Purchase(Purchase_ID)
);
```
**Purpose**: Record transportation details for crude and products
**Fields**:
- `Transit_ID`: Unique transit identifier
- `Vehicle_ID`: Vehicle registration/identification
- `Driver_ID`: Driver identification
- `Quantity`: Volume being transported
- `Route_Type`: Type of route (pipeline, truck, ship, etc.)
- `Departure_Time`: Start of transportation
- `Arrival_Time`: End of transportation
- `Fuel_Quality`: Type of fuel used
- `Purchase_ID`: Link to crude purchase (FOREIGN KEY)

**Relationships**: Links to Crude_Purchase

---

#### 4. **Storage_Batch Table** (Inventory Management)
```sql
CREATE TABLE Storage_Batch (
  Batch_ID VARCHAR(255) PRIMARY KEY,
  Tank_Number INT NOT NULL,
  Current_Capacity INT NOT NULL,
  Last_Inspection_Date VARCHAR(255),
  Transit_ID VARCHAR(255),
  FOREIGN KEY (Transit_ID) REFERENCES Transportation_Log(Transit_ID)
);
```
**Purpose**: Manage storage tanks and batch inventory
**Fields**:
- `Batch_ID`: Unique batch identifier
- `Tank_Number`: Tank reference number
- `Current_Capacity`: Current stock level (liters)
- `Last_Inspection_Date`: Date of last tank inspection
- `Transit_ID`: Associated transportation (FOREIGN KEY)

**Auto-Features**:
- Automatic reorder alerts when capacity < 500L
- Inspection date tracking for maintenance

**Relationships**: Links to Transportation_Log

---

#### 5. **Refining_Process Table** (Processing)
```sql
CREATE TABLE Refining_Process (
  Refine_ID VARCHAR(255) PRIMARY KEY,
  Input_Volume INT NOT NULL,
  Output_Volume INT NOT NULL,
  Refining_Date VARCHAR(255) NOT NULL,
  Additive_Chemical_Fingerprint TEXT,
  Throughput_Efficiency DOUBLE,
  Batch_ID VARCHAR(255),
  FOREIGN KEY (Batch_ID) REFERENCES Storage_Batch(Batch_ID)
);
```
**Purpose**: Track refining operations and efficiency metrics
**Fields**:
- `Refine_ID`: Unique refining operation identifier
- `Input_Volume`: Volume going into refiner
- `Output_Volume`: Volume coming out of refiner
- `Refining_Date`: Date of refining operation
- `Additive_Chemical_Fingerprint`: Chemical composition/additives used
- `Throughput_Efficiency`: Calculated as (Output/Input) × 100 (%)
- `Batch_ID`: Source storage batch (FOREIGN KEY)

**Auto-Calculations**:
- Throughput_Efficiency automatically calculated on insert/update
- Formula: (Output_Volume / Input_Volume) × 100

**Relationships**: Links to Storage_Batch

---

#### 6. **Distribution Table** (Product Distribution)
```sql
CREATE TABLE Distribution (
  Distribution_ID VARCHAR(255) PRIMARY KEY,
  Dispatch_Volume INT NOT NULL,
  Delivery_Status VARCHAR(50) NOT NULL,
  Adulteration_Test_Result TEXT,
  Final_Consumer_Hash TEXT,
  Refine_ID VARCHAR(255),
  FOREIGN KEY (Refine_ID) REFERENCES Refining_Process(Refine_ID)
);
```
**Purpose**: Manage product distribution from refinery to retailers
**Fields**:
- `Distribution_ID`: Unique distribution identifier
- `Dispatch_Volume`: Volume being distributed
- `Delivery_Status`: Current status (IN_TRANSIT, DELIVERED, PENDING)
- `Adulteration_Test_Result`: Quality test results (PASS/FAIL)
- `Final_Consumer_Hash`: Hash for consumer verification
- `Refine_ID`: Source refining process (FOREIGN KEY)

**Quality Assurance**: Adulteration testing ensures product quality

**Relationships**: Links to Refining_Process

---

#### 7. **Retail Table** (Retail Operations)
```sql
CREATE TABLE Retail (
  Retail_ID VARCHAR(255) PRIMARY KEY,
  Station_ID VARCHAR(255) NOT NULL,
  Receive_Volume INT NOT NULL,
  Storage_Tank_Condition INT,
  Distribution_ID VARCHAR(255),
  FOREIGN KEY (Distribution_ID) REFERENCES Distribution(Distribution_ID)
);
```
**Purpose**: Track retail station inventory and operations
**Fields**:
- `Retail_ID`: Unique retail operation identifier
- `Station_ID`: Retail station identifier
- `Receive_Volume`: Volume received at station
- `Storage_Tank_Condition`: Tank health/condition rating (0-100)
- `Distribution_ID`: Associated distribution (FOREIGN KEY)

**Relationships**: Links to Distribution

---

#### 8. **CO2_Emissions Table** (Environmental Tracking)
```sql
CREATE TABLE CO2_Emissions (
  Emission_ID VARCHAR(255) PRIMARY KEY,
  Source_Type VARCHAR(255) NOT NULL,
  Emission_Amount DOUBLE NOT NULL,
  Measurement_Date VARCHAR(255) NOT NULL,
  Location VARCHAR(255),
  Reference_ID VARCHAR(255)
);
```
**Purpose**: Track and monitor CO2 emissions throughout supply chain
**Fields**:
- `Emission_ID`: Unique emission record identifier
- `Source_Type`: Source of emissions (Transportation, Refining, Storage, Retail)
- `Emission_Amount`: CO2 equivalent (in metric tons)
- `Measurement_Date`: Date of measurement
- `Location`: Geographic location of emission source
- `Reference_ID`: Link to related supply chain entity

**Environmental Monitoring**: Critical for compliance and sustainability

---

#### 9. **Environmental_Compliance_Report Table** (Compliance)
```sql
CREATE TABLE Environmental_Compliance_Report (
  Report_ID VARCHAR(255) PRIMARY KEY,
  Distribution_ID VARCHAR(255) NOT NULL,
  Delivery_Status VARCHAR(50),
  Adulteration_Test_Result VARCHAR(50),
  Final_Consumer_Hash TEXT,
  Cumulative_Impact_CO2 DOUBLE DEFAULT 0,
  Footprint_EST DOUBLE DEFAULT 0,
  Energy_kJ DOUBLE DEFAULT 0,
  Water_Draw_Liters DOUBLE DEFAULT 0,
  Waste_Loss DOUBLE DEFAULT 0,
  Report_Date VARCHAR(255) NOT NULL,
  Status VARCHAR(50) DEFAULT 'Completed',
  FOREIGN KEY (Distribution_ID) REFERENCES Distribution(Distribution_ID)
);
```
**Purpose**: Generate comprehensive environmental compliance reports
**Fields**:
- `Report_ID`: Unique report identifier (ECR-timestamp format)
- `Distribution_ID`: Associated distribution (FOREIGN KEY)
- `Delivery_Status`: Status from distribution
- `Adulteration_Test_Result`: Quality test results
- `Final_Consumer_Hash`: Consumer verification hash
- `Cumulative_Impact_CO2`: Total CO2 impact for product
- `Footprint_EST`: Total environmental footprint estimate
- `Energy_kJ`: Total energy used (kilojoules)
- `Water_Draw_Liters`: Total water consumed (liters)
- `Waste_Loss`: Waste/loss during supply chain (%)
- `Report_Date`: Date of report generation
- `Status`: Report status (Completed, Pending, Rejected)

**Supply Chain Breakdown** (calculated automatically):
- Crude Extraction: ~5.1% energy, ~2.04% CO2
- Transportation: ~0.68% energy, ~2.02% CO2
- Storage Operations: ~15.3% energy, ~8.12% CO2
- Refining Process: ~0.538% CO2
- Distribution: ~34 tons CO2
- Retail End-Use: ~78.54% CO2

**Relationships**: Links to Distribution

---

#### 10. **Reorder_Alerts Table** (Inventory Management)
```sql
CREATE TABLE Reorder_Alerts (
  Alert_ID INT PRIMARY KEY AUTO_INCREMENT,
  Batch_ID VARCHAR(255) NOT NULL,
  Tank_Number INT NOT NULL,
  Current_Capacity INT NOT NULL,
  Threshold_Level INT DEFAULT 500,
  Alert_Status VARCHAR(50) DEFAULT 'PENDING',
  Alert_Type VARCHAR(50) DEFAULT 'LOW_STOCK',
  Alert_Message TEXT,
  Created_At DATETIME DEFAULT CURRENT_TIMESTAMP,
  Resolved_At DATETIME,
  FOREIGN KEY (Batch_ID) REFERENCES Storage_Batch(Batch_ID)
);
```
**Purpose**: Auto-generated alerts for low inventory levels
**Fields**:
- `Alert_ID`: Unique alert identifier (auto-incremented)
- `Batch_ID`: Associated storage batch (FOREIGN KEY)
- `Tank_Number`: Tank reference
- `Current_Capacity`: Capacity level when alert triggered
- `Threshold_Level`: Threshold that triggered alert (default: 500L)
- `Alert_Status`: Status (PENDING, RESOLVED, ACKNOWLEDGED)
- `Alert_Type`: Type of alert (LOW_STOCK, MAINTENANCE_DUE)
- `Alert_Message`: Description of alert
- `Created_At`: Timestamp of alert creation
- `Resolved_At`: Timestamp of resolution

**Auto-Trigger**: Created automatically when Storage_Batch.Current_Capacity < 500L

**Relationships**: Links to Storage_Batch

---

#### 11. **JSON_Error_Snapshots Table** (Error Tracking)
```sql
CREATE TABLE JSON_Error_Snapshots (
  Snapshot_ID INT PRIMARY KEY AUTO_INCREMENT,
  Table_Name VARCHAR(255) NOT NULL,
  Record_ID VARCHAR(255) NOT NULL,
  Error_Type VARCHAR(100) NOT NULL,
  Error_Message TEXT,
  Original_Data TEXT NOT NULL,
  Corrected_Data TEXT,
  Correction_Applied BOOLEAN DEFAULT 0,
  Applied_By VARCHAR(255),
  Trigger_Time DATETIME DEFAULT CURRENT_TIMESTAMP,
  Resolved_At DATETIME
);
```
**Purpose**: Capture errors and allow correction tracking
**Fields**:
- `Snapshot_ID`: Unique snapshot identifier
- `Table_Name`: Table where error occurred
- `Record_ID`: Record ID involved in error
- `Error_Type`: Error category (INSERT_ERROR, UPDATE_ERROR, etc.)
- `Error_Message`: Detailed error description
- `Original_Data`: JSON of original data (for rollback)
- `Corrected_Data`: JSON of corrected data
- `Correction_Applied`: Boolean indicating if correction was applied
- `Applied_By`: User who applied correction
- `Trigger_Time`: When error occurred
- `Resolved_At`: When error was resolved

**Error Tracking**: Enables audit trail and correction history

---

#### 12. **Transaction_Ledger Table** (Blockchain-Inspired)
```sql
CREATE TABLE Transaction_Ledger (
  Transaction_ID INT PRIMARY KEY AUTO_INCREMENT,
  TableName VARCHAR(255) NOT NULL,
  Record_ID VARCHAR(255) NOT NULL,
  Operation VARCHAR(50) NOT NULL DEFAULT 'INSERT',
  Old_Data TEXT,
  New_Data TEXT NOT NULL,
  Transaction_Data_Hash VARCHAR(255) NOT NULL,
  Previous_Transaction_Hash VARCHAR(255),
  Digital_Signature_Sender VARCHAR(255) NOT NULL,
  Digital_Signature_Receiver VARCHAR(255),
  Timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
```
**Purpose**: Immutable ledger of all supply chain transactions (blockchain-inspired)
**Fields**:
- `Transaction_ID`: Unique transaction identifier (auto-incremented)
- `TableName`: Table affected by transaction
- `Record_ID`: Record identifier modified
- `Operation`: Type of operation (INSERT, UPDATE, DELETE)
- `Old_Data`: JSON of previous data (for UPDATE)
- `New_Data`: JSON of new data
- `Transaction_Data_Hash`: SHA256 hash of transaction data
- `Previous_Transaction_Hash`: Hash of previous transaction (chain link)
- `Digital_Signature_Sender`: Signature of user who initiated
- `Digital_Signature_Receiver`: Signature of receiver (if applicable)
- `Timestamp`: Exact time of transaction

**Blockchain Features**:
- Each transaction hashes the previous one (creates chain)
- SHA256 hashing ensures data integrity
- Digital signatures provide authenticity
- Immutable record for compliance

**Key Property**: `Previous_Transaction_Hash` creates a chain of transactions, similar to blockchain

### Database Relationships Diagram

```
Users
  ↑
  │ (Authentication)
  │
  ├─→ Crude_Purchase ──→ Transportation_Log
                              │
                              ↓
                        Storage_Batch ──→ Refining_Process
                              ↑                    │
                              │                    ↓
                        Reorder_Alerts    Distribution ──→ Retail
                                               │
                                               ├─→ Environmental_Compliance_Report
                                               │
                                               └─→ CO2_Emissions

Additional Support Tables:
- Transaction_Ledger (records all changes)
- JSON_Error_Snapshots (error tracking and correction)
```

---

## 5. FILE STRUCTURE & COMPONENTS

### Project Root Directory Structure

```
petroleum_supply_chain-main/
│
├── Frontend Configuration
│   ├── tsconfig.json                 # TypeScript configuration
│   ├── vite.config.ts                # Vite build configuration
│   ├── package.json                  # Project dependencies & scripts
│   ├── tailwind.config.js            # Tailwind CSS configuration
│   ├── postcss.config.js             # PostCSS configuration
│   │
│   └── HTML Entry Point
│       └── index.html                # Main HTML file
│
├── Backend Files
│   ├── server.ts                     # Express.js server & API routes
│   ├── db.ts                         # Database configuration & queries
│   │
│   └── Configuration Files
│       ├── .env                      # Environment variables (local)
│       ├── .env.example              # Environment variables template
│       └── .gitignore                # Git ignore file
│
├── Java Integration
│   ├── DBConnection.java             # Java database connectivity
│   ├── Test.java                     # Java unit tests
│   │
│   └── Database Setup
│       └── mysql_setup.sql           # MySQL schema & sample data
│
├── Frontend Source Code (src/)
│   ├── main.tsx                      # React entry point
│   ├── App.tsx                       # Main React component
│   ├── index.css                     # Global styles
│   │
│   └── lib/
│       └── utils.ts                  # Utility functions
│
├── Database & Metadata
│   ├── metadata.json                 # Project metadata
│   ├── output.txt                    # Log/output file
│   │
│   └── Testing
│       ├── test.js                   # JavaScript test file
│       └── test.cjs                  # CommonJS test file
│
├── Documentation
│   ├── README.md                     # Project README
│   └── PROJECT_DETAILED_REPORT.md   # This file
│
└── Build Output
    └── dist/                         # Production build (generated)
```

### Component Descriptions

#### **server.ts** (Express.js Backend Server - ~900+ lines)
**Location**: `petroleum_supply_chain-main/server.ts`
**Purpose**: Main backend API server
**Key Functionalities**:
1. **Express Setup**
   - Server initialization on port 3000
   - CORS enabled for frontend communication
   - JSON body parsing middleware

2. **Cryptographic Functions**
   - `generateHash()`: SHA256 hashing for transaction ledger
   - `getLatestLedgerHash()`: Retrieves latest hash for chain continuity
   - `addToLedger()`: Adds immutable transaction records

3. **Authentication System** (`/api/register`, `/api/login`)
   - User registration with role assignment
   - Password hashing with bcryptjs (10 rounds)
   - JWT token generation (24-hour expiry)
   - JWT verification middleware

4. **Generic CRUD Routes Generator** (`createCRUDRoutes()`)
   - GET `/api/{table}` - Retrieve all records
   - POST `/api/{table}` - Create new record with ledger entry
   - PUT `/api/{table}/:id` - Update record with correction logging
   - Role-based access control per table

5. **Supported Entities with CRUD**:
   - Crude_Purchase (CRUDE_MANAGER role)
   - Transportation_Log (TRANSPORT_MANAGER role)
   - Storage_Batch (STORAGE_MANAGER role)
   - Refining_Process (REFINING_MANAGER role)
   - Distribution (DISTRIBUTION_MANAGER role)
   - Retail (RETAIL_MANAGER role)
   - CO2_Emissions (ENVIRONMENT_MANAGER role)
   - Environmental_Compliance_Report (ENVIRONMENT_MANAGER role)

6. **Environmental Compliance** (`/api/compliance-report/generate`)
   - Generates comprehensive compliance reports
   - Calculates cumulative CO2 impact
   - Tracks energy, water, and waste metrics
   - Supply chain breakdown with percentages

7. **Compliance Report Retrieval** (`/api/compliance-report/:reportId`)
   - Retrieves detailed compliance report
   - Provides complete supply chain provenance
   - Calculates environmental impact breakdown

8. **Reorder Alert System**
   - `checkAndCreateReorderAlert()`: Auto-trigger when capacity < 500L
   - `GET /api/alerts/reorder`: Fetch all alerts
   - `POST /api/alerts/reorder/:alertId/resolve`: Mark alert as resolved

9. **Error Snapshot & Correction**
   - `createErrorSnapshot()`: Capture error with original data
   - `GET /api/errors/snapshots`: All error snapshots
   - `GET /api/errors/snapshots/pending`: Uncorrected errors only
   - `POST /api/errors/snapshots/:snapshotId/correct`: Apply correction

10. **Special Calculations**
    - Throughput Efficiency for Refining_Process
    - CO2 breakdown percentages
    - Automatic timestamps and hash generations

**Dependencies**: express, cors, bcryptjs, jwt, mysql2, better-sqlite3, dotenv

---

#### **db.ts** (Database Configuration & Query Executor)
**Location**: `petroleum_supply_chain-main/db.ts`
**Purpose**: Database abstraction and initialization
**Key Functionalities**:
1. **Database Connection Management**
   - MySQL connection pooling (5 connections)
   - SQLite fallback for development
   - Automatic database selection based on availability

2. **Query Execution** (`query()`)
   - Logs all queries for debugging
   - Handles both SELECT and INSERT/UPDATE/DELETE
   - Parameter binding for SQL injection prevention
   - Database-agnostic execution

3. **Database Initialization** (`initializeDatabase()`)
   - Attempts MySQL connection first
   - Falls back to SQLite with 2-second timeout
   - Creates 13 tables with proper schemas
   - Enables foreign key constraints
   - SQLite migrations (adds missing columns)

4. **Supported Tables Created**:
   - Users
   - Crude_Purchase
   - Transportation_Log
   - Storage_Batch
   - Refining_Process
   - Distribution
   - Retail
   - CO2_Emissions
   - Environmental_Compliance_Report
   - Reorder_Alerts
   - JSON_Error_Snapshots
   - Transaction_Ledger

5. **Connection Handling**
   - MySQL: Async connection with pooling
   - SQLite: Synchronous queries with file persistence
   - Error logging and fallback strategy

**Dependencies**: mysql2/promise, better-sqlite3, dotenv, path

---

#### **App.tsx** (React Frontend Main Component - ~2000+ lines)
**Location**: `petroleum_supply_chain-main/src/App.tsx`
**Purpose**: Complete React UI application
**Key Functionalities**:
1. **Theme Management**
   - Dark/Light mode toggle with React Context
   - localStorage persistence
   - Real-time document theme updates

2. **Authentication System**
   - Login page with role selection
   - Register page with role assignment
   - JWT token management
   - Axios interceptors for auth headers
   - Auto-logout on token expiration (401 errors)

3. **Navigation & Routing**
   - React Router v7 with protected routes
   - Sidebar navigation with collapsible menu
   - Role-based route access
   - Dashboard breadcrumb navigation

4. **Reusable UI Components**
   - `Button`: Variants (primary, secondary, outline, ghost, danger)
   - `Input`: Styled text input with focus states
   - `Card`: Container component with backdrop blur
   - `Modal`: Animated modal dialogs with overlay
   - `ConfirmationDialog`: Action confirmation with loading state

5. **Data Management Pages** (DataPage component)
   - Crude_Purchase Management
   - Transportation_Log Tracking
   - Storage_Batch Inventory
   - Refining_Process Monitoring
   - Distribution Management
   - Retail Operations
   - Workflow stage tracking

6. **Data Page Features**
   - Real-time data fetching via API
   - CRUD operations (Create, Read, Update)
   - Search/filter functionality
   - Sort by columns
   - CSV export functionality
   - Error handling with user feedback
   - Confirmation dialogs for destructive actions
   - Loading states and spinners
   - Auto-refresh after operations

7. **Specialized Pages**
   - **Dashboard**: Overview with summary cards
   - **Environmental Compliance**: Report generation and viewing
   - **Inventory Alerts**: Reorder alerts management
   - **Error Management**: Error snapshot viewing and correction
   - **Transaction Ledger**: Immutable transaction history

8. **Styling & Animation**
   - Tailwind CSS utility classes
   - Framer Motion animations
   - Responsive design (mobile, tablet, desktop)
   - Smooth transitions and interactions
   - Icon integration (Lucide React)

9. **API Integration**
   - Axios-based API communication
   - Automatic token injection in headers
   - Error handling with fallback messages
   - Real-time data updates

**Dependencies**: react, react-router-dom, axios, tailwindcss, framer-motion, lucide-react, d3

---

#### **DBConnection.java** (Java Database Integration)
**Location**: `petroleum_supply_chain-main/DBConnection.java`
**Purpose**: Java-based database connectivity and operations
**Key Functionalities**:
1. **Connection Management**
   - Static connection method for MySQL
   - JDBC driver configuration
   - Connection pooling ready

2. **CRUD Methods**
   - `insertCrudePurchase()`: Insert crude purchase records
   - `insertTransportationLog()`: Insert transportation logs
   - `getTotalVolumeByGrade()`: Aggregate query (GROUP BY)
   - `insertCompleteTransaction()`: Multi-table transaction with rollback

3. **Advanced Features**
   - Prepared statements for security
   - Transaction management with rollback
   - ResultSet processing
   - Error handling with SQLException

**Dependencies**: java.sql.*, MySQL JDBC Driver

---

#### **Test.java** (Java Testing)
**Location**: `petroleum_supply_chain-main/Test.java`
**Purpose**: Unit/integration tests for Java components
**Note**: File appears corrupted in current state

---

#### **utils.ts** (Frontend Utilities)
**Location**: `petroleum_supply_chain-main/src/lib/utils.ts`
**Purpose**: Utility functions for the frontend
**Functions**:
- `cn()`: Conditional Tailwind CSS class name merging
  - Combines clsx for conditional class generation
  - twMerge for handling Tailwind class conflicts
  - Used throughout DataPage component

---

#### **mysql_setup.sql** (Database Schema)
**Location**: `petroleum_supply_chain-main/mysql_setup.sql`
**Purpose**: SQL scripts for database initialization
**Contents**:
- Database creation
- 12 table definitions with proper constraints
- Sample data for Crude_Purchase, Transportation_Log, etc.

---

### Configuration Files

#### **package.json** (npm Configuration)
**Scripts**:
- `npm run dev` - Start development server (runs tsx server.ts)
- `npm run build` - Production build (runs vite build)
- `npm run preview` - Preview production build
- `npm run clean` - Clean dist directory
- `npm run lint` - Type check with TypeScript
- `npm start` - Start server (same as dev)

**Dependencies**: 30+ packages (see Technology Stack section)

---

#### **tsconfig.json** (TypeScript Configuration)
**Key Settings**:
- Target: ES2020
- Module: ESNext
- JSX: React-JSX
- Strict mode enabled
- Source maps enabled

---

#### **vite.config.ts** (Vite Configuration)
**Plugins**:
- @vitejs/plugin-react: React Fast Refresh
- @tailwindcss/vite: Tailwind CSS integration

---

#### **.env.example** (Environment Template)
**Variables**:
```
MYSQL_HOST=localhost
MYSQL_USER=root
MYSQL_PASSWORD=password
MYSQL_DATABASE=petroleum_supply_chain
MYSQL_PORT=3306
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 6. API ENDPOINTS REFERENCE

### Authentication Endpoints

#### 1. User Registration
```
POST /api/register
Body: {
  "username": "string",
  "password": "string",
  "role": "string" (optional, defaults to "USER")
}
Response: { "message": "User registered successfully" }
Status: 201 Created
```

#### 2. User Login
```
POST /api/login
Body: {
  "username": "string",
  "password": "string",
  "role": "string" (optional, for validation)
}
Response: {
  "token": "jwt_token_here",
  "username": "string",
  "role": "string"
}
Status: 200 OK
```

---

### CRUD Endpoints (Generic Pattern)

Each of the following tables has standard CRUD endpoints:

#### 3. Crude Purchase Management
```
GET /api/crude_purchase
Response: [{ Purchase_ID, Volume, Price, Grade, Purchased_Date }, ...]

POST /api/crude_purchase
Body: { "Purchase_ID": "string", "Volume": int, "Price": int, "Grade": "string", "Purchased_Date": "string" }
Response: { "message": "Record created and ledger updated", "id": "string" }

PUT /api/crude_purchase/:id
Body: { updated_fields... }
Response: { "message": "Record updated and correction logged" }
```

**Requires**: CRUDE_MANAGER or ADMIN role

---

#### 4. Transportation Log Management
```
GET /api/transportation_log
POST /api/transportation_log
PUT /api/transportation_log/:id
```

**Fields**: Transit_ID, Vehicle_ID, Driver_ID, Quantity, Route_Type, Departure_Time, Arrival_Time, Fuel_Quality, Purchase_ID

**Requires**: TRANSPORT_MANAGER or ADMIN role

---

#### 5. Storage Batch Management
```
GET /api/storage_batch
POST /api/storage_batch
PUT /api/storage_batch/:id
```

**Fields**: Batch_ID, Tank_Number, Current_Capacity, Last_Inspection_Date, Transit_ID

**Auto-Features**:
- Triggers reorder alert when Current_Capacity < 500L
- Creates JSON error snapshot on insert failure

**Requires**: STORAGE_MANAGER or ADMIN role

---

#### 6. Refining Process Management
```
GET /api/refining_process
POST /api/refining_process
PUT /api/refining_process/:id
```

**Fields**: Refine_ID, Input_Volume, Output_Volume, Refining_Date, Additive_Chemical_Fingerprint, Throughput_Efficiency (auto-calc), Batch_ID

**Auto-Calculations**:
- Throughput_Efficiency = (Output_Volume / Input_Volume) × 100

**Requires**: REFINING_MANAGER or ADMIN role

---

#### 7. Distribution Management
```
GET /api/distribution
POST /api/distribution
PUT /api/distribution/:id
```

**Fields**: Distribution_ID, Dispatch_Volume, Delivery_Status, Adulteration_Test_Result, Final_Consumer_Hash, Refine_ID

**Requires**: DISTRIBUTION_MANAGER or ADMIN role

---

#### 8. Retail Operations Management
```
GET /api/retail
POST /api/retail
PUT /api/retail/:id
```

**Fields**: Retail_ID, Station_ID, Receive_Volume, Storage_Tank_Condition, Distribution_ID

**Requires**: RETAIL_MANAGER or ADMIN role

---

#### 9. CO2 Emissions Tracking
```
GET /api/co2_emissions
POST /api/co2_emissions
PUT /api/co2_emissions/:id
```

**Fields**: Emission_ID, Source_Type, Emission_Amount, Measurement_Date, Location, Reference_ID

**Requires**: ENVIRONMENT_MANAGER or ADMIN role

---

#### 10. Environmental Compliance Report
```
GET /api/environmental_compliance_report
POST /api/environmental_compliance_report
PUT /api/environmental_compliance_report/:id
```

**Fields**: Report_ID, Distribution_ID, Cumulative_Impact_CO2, Footprint_EST, Energy_kJ, Water_Draw_Liters, Waste_Loss, Report_Date, Status

**Requires**: ENVIRONMENT_MANAGER or ADMIN role

---

### Specialized Endpoints

#### 11. Generate Compliance Report
```
POST /api/compliance-report/generate
Body: {
  "Distribution_ID": "string",
  "Cumulative_Impact_CO2": number,
  "Footprint_EST": number,
  "Energy_kJ": number,
  "Water_Draw_Liters": number,
  "Waste_Loss": number
}
Response: {
  "message": "Compliance report generated successfully",
  "reportId": "string",
  "data": { report_details... }
}
```

**Authentication**: Required (JWT)
**Status**: 201 Created

---

#### 12. Get Compliance Report with Breakdown
```
GET /api/compliance-report/:reportId
Response: {
  "report": { report_details... },
  "breakdown": {
    "crude_extraction": { "energy": number, "co2e": number },
    "transportation": { "energy": number, "co2e": number, "load": number },
    "storage_operations": { "energy": number, "co2e": number },
    "refining_process": { "co2e": number, "load": number },
    "distribution": { "combusted": number, "co2e": number },
    "retail_end_use": { "co2e": number }
  }
}
```

**Authentication**: Required (JWT)
**Status**: 200 OK

---

### Reorder Alert Endpoints

#### 13. Get All Reorder Alerts
```
GET /api/alerts/reorder
Response: [{ Alert_ID, Batch_ID, Tank_Number, Current_Capacity, Threshold_Level, Alert_Status, Alert_Type, Alert_Message, Created_At, Resolved_At }, ...]
```

**Authentication**: Required (JWT)

---

#### 14. Resolve Reorder Alert
```
POST /api/alerts/reorder/:alertId/resolve
Response: { "message": "Alert resolved successfully" }
```

**Authentication**: Required (JWT)
**Status**: 200 OK

---

### Error Management Endpoints

#### 15. Get All Error Snapshots
```
GET /api/errors/snapshots
Response: [{ Snapshot_ID, Table_Name, Record_ID, Error_Type, Error_Message, Original_Data, Correction_Applied, Trigger_Time, Resolved_At }, ...]
```

**Authentication**: Required (JWT)

---

#### 16. Get Pending Error Snapshots
```
GET /api/errors/snapshots/pending
Response: [{ uncorrected_error_snapshots... }]
```

**Authentication**: Required (JWT)

---

#### 17. Apply Correction to Error Snapshot
```
POST /api/errors/snapshots/:snapshotId/correct
Body: {
  "correctedData": { corrected_data_object },
  "appliedBy": "username"
}
Response: { "message": "Correction applied and logged" }
```

**Authentication**: Required (JWT)
**Status**: 200 OK

---

### Error Responses

All endpoints follow standard HTTP status codes:
- **200 OK**: Successful GET/PUT
- **201 Created**: Successful POST
- **400 Bad Request**: Invalid input or duplicate entry
- **401 Unauthorized**: Missing or invalid JWT token
- **403 Forbidden**: Insufficient permissions (role-based)
- **404 Not Found**: Resource not found
- **500 Server Error**: Server-side error

**Error Format**:
```json
{
  "error": "Error description message"
}
```

---

## 7. KEY FEATURES & FUNCTIONALITIES

### A. Complete Supply Chain Management

**Crude Purchase Management**
- Record crude oil purchases from suppliers
- Track volume, price, and quality grade
- Generate purchase reports
- Create purchase trends analysis

**Transportation & Logistics**
- Track vehicle movements
- Record driver information
- Monitor fuel consumption
- Calculate transportation times
- Generate route efficiency reports

**Storage & Inventory**
- Manage tank inventory levels
- Schedule facility inspections
- Track storage capacity
- Monitor inventory health

**Refining Operations**
- Record refining processes
- Calculate throughput efficiency automatically
- Track chemical additives/fingerprints
- Monitor quality metrics

**Distribution & Retail**
- Manage product distribution
- Track delivery status
- Perform adulteration testing
- Monitor retail station inventory
- Generate delivery reports

---

### B. Environmental Compliance & Tracking

**CO2 Emissions Monitoring**
- Track emissions from all sources
- Source categorization (transportation, refining, storage, retail)
- Geographic emission tracking
- Emission trend analysis

**Environmental Impact Reporting**
- Generate comprehensive compliance reports
- Calculate cumulative CO2 impact
- Track energy consumption (kJ)
- Monitor water usage (liters)
- Track waste/loss percentages
- Supply chain breakdown with percentages:
  - Crude Extraction: 2.04% CO2, 5.1% energy
  - Transportation: 2.02% CO2, 0.68% energy
  - Storage: 8.12% CO2, 15.3% energy
  - Refining: 0.538% CO2
  - Distribution: 78.54% CO2
  - Retail: 78.54% CO2

**Sustainability Metrics**
- Environmental footprint estimation
- Carbon credit calculations (potential)
- Green compliance certificates
- Impact trends over time

---

### C. Security & Data Integrity

**User Authentication & Authorization**
- Secure registration with role assignment
- Password hashing with bcryptjs (10 rounds, salt)
- JWT token-based authentication
- Token expiration (24 hours)
- Role-based access control (RBAC)
- Auto-logout on token expiration

**Blockchain-Inspired Transaction Ledger**
- SHA256 hashing of all transactions
- Chain continuity (each hash links to previous)
- Immutable audit trail
- Digital signatures (sender/receiver)
- Complete operation history (INSERT, UPDATE, DELETE)
- Timestamp on every transaction
- JSON data serialization for full record

**Data Validation**
- Prepared statements prevent SQL injection
- Foreign key constraints ensure referential integrity
- Type checking with TypeScript
- Input validation on frontend and backend

**Password Security**
- Bcryptjs with 10 salt rounds
- Hash verification on login
- No plain-text storage
- Secure comparison functions

---

### D. Inventory Management & Alerts

**Automatic Reorder System**
- Threshold-based alerts (default: 500L)
- Auto-triggered when capacity falls below threshold
- Alert status tracking (PENDING, RESOLVED, ACKNOWLEDGED)
- Alert history and timestamps
- Multiple alert types (LOW_STOCK, MAINTENANCE_DUE)
- Alert resolution tracking
- Prevents duplicate alerts for same batch

**Inventory Monitoring**
- Real-time capacity tracking
- Tank condition scoring (0-100)
- Inspection date scheduling
- Historical inventory levels
- Capacity trends

---

### E. Error Management & Correction

**Error Snapshot Capture**
- Auto-triggered on INSERT/UPDATE failures
- JSON serialization of original data
- Error type categorization
- Error message logging
- Trigger time recording

**Error Correction System**
- Review pending errors
- Apply corrections with new data
- Track who applied correction
- Resolution timestamps
- Maintains correction history
- Enables rollback capability

**Error Tracking Dashboard**
- View all error snapshots
- Filter pending corrections
- Apply bulk corrections
- Error trend analysis
- Root cause identification

---

### F. Data Export & Reporting

**CSV Export**
- Export any data table to CSV
- Automatic file generation
- Download in browser
- All records with all columns
- Compatible with Excel/Sheets

**Report Generation**
- Environmental compliance reports
- Supply chain transparency reports
- Audit trail exports
- Error correction logs
- Transaction history reports
- Inventory status reports

---

### G. User Interface Features

**Theme Management**
- Dark mode (default)
- Light mode toggle
- Real-time theme switching
- localStorage persistence
- System theme detection (optional)

**Responsive Design**
- Mobile-friendly interface
- Tablet optimization
- Desktop full-featured view
- Adaptive layouts
- Touch-friendly buttons

**Smooth Animations**
- Page transitions
- Modal animations
- Loading spinners
- Hover effects
- Framer Motion integration

**Navigation**
- Sidebar menu (expandable)
- Breadcrumb navigation
- Quick access buttons
- Role-based menu items
- Logout functionality

**Data Visualization**
- D3.js charts and graphs
- Supply chain flow diagrams
- Emission trend charts
- Inventory level graphs
- Time-series data visualization

---

## 8. SECURITY IMPLEMENTATION

### Authentication & Authorization

1. **User Roles** (see User Roles section for details)
   - ADMIN: Full system access
   - CRUDE_MANAGER: Crude purchase operations
   - TRANSPORT_MANAGER: Transportation logs
   - STORAGE_MANAGER: Storage batch management
   - REFINING_MANAGER: Refining process operations
   - DISTRIBUTION_MANAGER: Distribution management
   - RETAIL_MANAGER: Retail operations
   - ENVIRONMENT_MANAGER: Environmental compliance
   - USER: Basic access (can be upgraded)

2. **JWT Implementation**
   - Token-based stateless authentication
   - 24-hour expiration
   - Secure secret key (configurable via .env)
   - Automatic token injection via axios interceptors
   - Token validation on every protected request

3. **Password Security**
   - bcryptjs with 10 salt rounds
   - Never stored in plain-text
   - Secure comparison (timing-attack resistant)
   - Password reset capability (future feature)

---

### Data Protection

1. **Encryption in Transit**
   - HTTPS ready (SSL/TLS support configured in MySQL)
   - Secure connection parameters
   - CORS configuration for specific origins

2. **SQL Injection Prevention**
   - Prepared statements throughout
   - Parameter binding (? placeholders)
   - No string concatenation in queries
   - Input validation on backend

3. **Cryptographic Hashing**
   - SHA256 for transaction ledger
   - Each transaction hashes previous transaction
   - Digital signatures on transactions
   - Immutable audit trail

---

### Data Validation

1. **Frontend Validation**
   - TypeScript type checking
   - Required field validation
   - Type coercion and validation
   - Maximum length constraints

2. **Backend Validation**
   - Parameter type checking
   - Required field enforcement
   - Foreign key validation
   - Referential integrity

---

### Database Security

1. **Foreign Key Constraints**
   - Enabled in both MySQL and SQLite
   - Cascade delete/update policies
   - Referential integrity enforcement

2. **Connection Security**
   - Connection pooling limits connections
   - Timeout mechanisms (2-second fallback)
   - Secure credential management via .env
   - No hardcoded passwords in source

3. **Access Control**
   - Database user permissions (via .env)
   - Role-based queries
   - Transaction isolation

---

## 9. ENVIRONMENTAL TRACKING

### Emissions Sources Tracked

1. **Crude Extraction**
   - Energy: 5.1% of total
   - CO2 Equivalent: 2.04% of total

2. **Transportation**
   - Energy: 0.68% of total
   - CO2 from combustion: 1.72% of total
   - CO2 from fuel production: 0.3% of total
   - Combined CO2: 2.02% of total

3. **Storage Operations**
   - Energy: 15.3% of total
   - CO2 Equivalent: 8.12% of total

4. **Refining Process**
   - CO2 Equivalent: 0.538% of total

5. **Distribution**
   - Combusted fuel: 34 tons
   - CO2 Equivalent: 78.54% of total

6. **Retail End-Use**
   - CO2 Equivalent: 78.54% of total

---

### Compliance Metrics

**Tracked Metrics**:
- Cumulative_Impact_CO2: Total CO2 equivalent (metric tons)
- Footprint_EST: Total environmental footprint
- Energy_kJ: Total energy used (kilojoules)
- Water_Draw_Liters: Total water consumption (liters)
- Waste_Loss: Waste and losses as percentage

**Report Generation**:
- Automatic calculation on compliance report creation
- Supply chain breakdown percentages
- Historical trend analysis
- Comparative impact assessment

**Sustainability Goals** (potential):
- Carbon neutrality targets
- Emission reduction goals
- Water conservation targets
- Waste minimization objectives

---

## 10. USER ROLES & PERMISSIONS

### Role Hierarchy & Permissions

```
┌─────────────────────────────────────────────────────────────────┐
│                     ROLE HIERARCHY                                │
└─────────────────────────────────────────────────────────────────┘

ADMIN (Highest Privileges)
├─ Full system access
├─ All CRUD operations
├─ All entity access
├─ Can override all permissions
└─ Can manage all users

    ↓ (Managers have specific domain access)

CRUDE_MANAGER
├─ Crude_Purchase: READ, CREATE, UPDATE
├─ Can initiate supply chain
└─ Can track crude quality/grade

TRANSPORT_MANAGER
├─ Transportation_Log: READ, CREATE, UPDATE
├─ Crude_Purchase: READ (view only)
├─ Can track vehicle and driver info
└─ Can monitor route efficiency

STORAGE_MANAGER
├─ Storage_Batch: READ, CREATE, UPDATE
├─ Transportation_Log: READ (view only)
├─ Can manage inventory levels
├─ Can schedule inspections
└─ Can receive reorder alerts

REFINING_MANAGER
├─ Refining_Process: READ, CREATE, UPDATE
├─ Storage_Batch: READ (view only)
├─ Can monitor efficiency metrics
├─ Can track chemical additives
└─ Can optimize throughput

DISTRIBUTION_MANAGER
├─ Distribution: READ, CREATE, UPDATE
├─ Refining_Process: READ (view only)
├─ Can manage delivery status
├─ Can perform adulteration tests
└─ Can generate delivery reports

RETAIL_MANAGER
├─ Retail: READ, CREATE, UPDATE
├─ Distribution: READ (view only)
├─ Can manage station inventory
├─ Can monitor tank conditions
└─ Can track receive volumes

ENVIRONMENT_MANAGER
├─ CO2_Emissions: READ, CREATE, UPDATE
├─ Environmental_Compliance_Report: READ, CREATE, UPDATE
├─ All entities: READ (view only)
├─ Can generate compliance reports
├─ Can track emission trends
└─ Can analyze environmental impact

USER (Lowest Privileges)
├─ Dashboard: VIEW
├─ Reports: READ ONLY
└─ No modify permissions
```

### Permission Matrix

| Feature | ADMIN | CRUDE | TRANS | STOR | REFINE | DIST | RETAIL | ENV | USER |
|---------|-------|-------|-------|------|--------|------|--------|-----|------|
| Crude_Purchase R/W | ✓ | ✓ | R | R | R | R | R | R | R |
| Transportation_Log R/W | ✓ | - | ✓ | R | R | R | R | R | R |
| Storage_Batch R/W | ✓ | - | - | ✓ | R | R | R | R | R |
| Refining_Process R/W | ✓ | - | - | - | ✓ | R | R | R | R |
| Distribution R/W | ✓ | - | - | - | - | ✓ | R | R | R |
| Retail R/W | ✓ | - | - | - | - | - | ✓ | R | R |
| CO2_Emissions R/W | ✓ | - | - | - | - | - | - | ✓ | R |
| Compliance_Report R/W | ✓ | - | - | - | - | - | - | ✓ | R |
| Error_Snapshots R/W | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | R |
| Reorder_Alerts R | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | R |
| Transaction_Ledger R | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | R |
| User Management | ✓ | - | - | - | - | - | - | - | - |

Legend: ✓ = Read/Write, R = Read-only, - = No access

---

## 11. WORKFLOW & DATA FLOW

### Complete Supply Chain Workflow

```
STAGE 1: CRUDE ACQUISITION
├─ User Role: CRUDE_MANAGER
├─ Operation: Create Crude_Purchase record
├─ Data Fields:
│  ├─ Purchase_ID: Unique identifier
│  ├─ Volume: Barrels/liters acquired
│  ├─ Price: Cost per unit
│  ├─ Grade: Quality grade (A, B, etc.)
│  └─ Purchased_Date: Date of acquisition
├─ System Actions:
│  ├─ Insert record into Crude_Purchase table
│  ├─ Add entry to Transaction_Ledger (SHA256 hash)
│  ├─ Generate digital signature
│  └─ Log timestamp
└─ Outcome: Crude oil recorded and ready for transport

          ↓

STAGE 2: TRANSPORTATION & LOGISTICS
├─ User Role: TRANSPORT_MANAGER
├─ Operation: Create Transportation_Log record
├─ Data Fields:
│  ├─ Transit_ID: Route identifier
│  ├─ Vehicle_ID: Truck/tanker identification
│  ├─ Driver_ID: Driver identification
│  ├─ Departure_Time: Start time
│  ├─ Arrival_Time: End time
│  ├─ Fuel_Quality: Type of fuel used
│  └─ Purchase_ID: Link to crude purchase
├─ System Actions:
│  ├─ Record transportation details
│  ├─ Add to Transaction_Ledger
│  ├─ Calculate transit efficiency
│  ├─ Track CO2 emissions (1.72% + 0.3%)
│  └─ Update digital signature chain
└─ Outcome: Crude oil in transit, tracked and audited

          ↓

STAGE 3: STORAGE & INVENTORY
├─ User Role: STORAGE_MANAGER
├─ Operation: Create Storage_Batch record
├─ Data Fields:
│  ├─ Batch_ID: Batch identifier
│  ├─ Tank_Number: Storage tank number
│  ├─ Current_Capacity: Liters stored
│  ├─ Last_Inspection_Date: Maintenance date
│  └─ Transit_ID: Link to transportation
├─ System Actions:
│  ├─ Record batch in Storage_Batch table
│  ├─ Add to Transaction_Ledger
│  ├─ Check capacity against threshold (500L)
│  ├─ If capacity < 500L:
│  │  ├─ Auto-create Reorder_Alert
│  │  ├─ Set Alert_Status = PENDING
│  │  └─ Send notification
│  ├─ Record storage CO2 (8.12%)
│  └─ Log energy usage (15.3%)
└─ Outcome: Crude oil stored, inventory tracked, alerts ready

          ↓

STAGE 4: REFINING OPERATIONS
├─ User Role: REFINING_MANAGER
├─ Operation: Create Refining_Process record
├─ Data Fields:
│  ├─ Refine_ID: Process identifier
│  ├─ Input_Volume: Raw crude volume
│  ├─ Output_Volume: Refined product volume
│  ├─ Refining_Date: Process date
│  ├─ Additive_Chemical_Fingerprint: Additives used
│  └─ Batch_ID: Link to storage batch
├─ System Actions:
│  ├─ Auto-calculate Throughput_Efficiency
│  │  └─ Formula: (Output / Input) × 100 (%)
│  ├─ Record refining parameters
│  ├─ Add to Transaction_Ledger
│  ├─ Track CO2 emissions (0.538%)
│  ├─ Update digital signature chain
│  └─ Create next-stage input data
└─ Outcome: Refined products ready for distribution, efficiency logged

          ↓

STAGE 5: PRODUCT DISTRIBUTION
├─ User Role: DISTRIBUTION_MANAGER
├─ Operation: Create Distribution record
├─ Data Fields:
│  ├─ Distribution_ID: Shipment identifier
│  ├─ Dispatch_Volume: Product volume
│  ├─ Delivery_Status: Status tracking
│  ├─ Adulteration_Test_Result: Quality test (PASS/FAIL)
│  ├─ Final_Consumer_Hash: Consumer verification hash
│  └─ Refine_ID: Link to refining process
├─ System Actions:
│  ├─ Record distribution shipment
│  ├─ Perform quality testing (adulteration test)
│  ├─ Generate consumer verification hash
│  ├─ Add to Transaction_Ledger
│  ├─ Track distribution CO2 (78.54% combustion)
│  ├─ Monitor delivery status
│  │  ├─ PENDING: Awaiting pickup
│  │  ├─ IN_TRANSIT: En route
│  │  └─ DELIVERED: Arrived at destination
│  └─ Link to next stage (Retail)
└─ Outcome: Product distributed, quality verified, chain updated

          ↓

STAGE 6: RETAIL OPERATIONS
├─ User Role: RETAIL_MANAGER
├─ Operation: Create Retail record
├─ Data Fields:
│  ├─ Retail_ID: Station operation ID
│  ├─ Station_ID: Gas station identifier
│  ├─ Receive_Volume: Volume received
│  ├─ Storage_Tank_Condition: Condition rating (0-100)
│  └─ Distribution_ID: Link to distribution
├─ System Actions:
│  ├─ Record retail receipt
│  ├─ Evaluate tank condition
│  ├─ Update inventory
│  ├─ Add to Transaction_Ledger
│  ├─ Track retail emissions (78.54%)
│  └─ Enable consumer access
└─ Outcome: Product available to consumers, supply chain complete

          ↓

STAGE 7: ENVIRONMENTAL COMPLIANCE & REPORTING
├─ User Role: ENVIRONMENT_MANAGER
├─ Operation: Generate Environmental_Compliance_Report
├─ Data Fields:
│  ├─ Report_ID: Report identifier (ECR-timestamp)
│  ├─ Distribution_ID: Link to distribution
│  ├─ Cumulative_Impact_CO2: Total CO2 impact
│  ├─ Footprint_EST: Environmental footprint
│  ├─ Energy_kJ: Total energy used
│  ├─ Water_Draw_Liters: Total water consumed
│  ├─ Waste_Loss: Losses/waste percentage
│  ├─ Report_Date: Report generation date
│  └─ Status: Report status
├─ System Actions:
│  ├─ Collect data from all supply chain stages
│  ├─ Calculate cumulative impacts:
│  │  ├─ Crude Extraction: 5.1% energy, 2.04% CO2e
│  │  ├─ Transportation: 0.68% energy, 2.02% CO2e
│  │  ├─ Storage: 15.3% energy, 8.12% CO2e
│  │  ├─ Refining: 0.538% CO2e
│  │  ├─ Distribution: 34 tons CO2, 78.54% CO2e
│  │  └─ Retail: 78.54% CO2e
│  ├─ Generate supply chain breakdown
│  ├─ Create compliance report
│  ├─ Record in Environmental_Compliance_Report table
│  ├─ Add to Transaction_Ledger
│  └─ Generate compliance certificate
└─ Outcome: Comprehensive environmental impact report created and archived

          ↓

STAGE 8: VERIFICATION & TRANSPARENCY
├─ Anyone with account access can:
│  ├─ Retrieve complete supply chain history
│  ├─ Verify product authenticity (via Final_Consumer_Hash)
│  ├─ View all transactions in ledger
│  ├─ Check emissions from each stage
│  ├─ Validate data integrity via SHA256 hashes
│  └─ Audit compliance with regulations
└─ Result: Complete supply chain transparency
```

### Data Flow Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│ USER INTERFACE (React Frontend)                                   │
│ - Input forms                                                     │
│ - Data tables                                                     │
│ - Reports                                                         │
└─────────┬───────────────────────────────────────────────────────┘
          │ HTTP Requests (JSON)
          ↓
┌─────────────────────────────────────────────────────────────────┐
│ API LAYER (Express.js Backend)                                    │
│ - Route handlers                                                  │
│ - Authentication                                                  │
│ - Validation                                                      │
│ - Business logic                                                  │
│ - Ledger management                                               │
└─────────┬───────────────────────────────────────────────────────┘
          │ SQL Queries
          ↓
┌─────────────────────────────────────────────────────────────────┐
│ DATABASE ABSTRACTION (db.ts)                                      │
│ - Query logging                                                   │
│ - Database selection                                              │
│ - Parameter binding                                               │
└─────────┬───────────────────────────────────────────────────────┘
          │ Prepared Statements
          ↓
┌─────────────────────────────────────────────────────────────────┐
│ DATABASE LAYER                                                     │
│ ├─ MySQL (Production)                                            │
│ │  └─ Connection Pool: 5 connections                             │
│ │                                                                 │
│ └─ SQLite (Development/Fallback)                                │
│    └─ File: petroleum_supply_chain.db                           │
└──────────────────────────────────────────────────────────────────┘

Parallel Process - Ledger Chain:

1. Every INSERT/UPDATE creates transaction
2. Generate SHA256 hash of data
3. Fetch previous hash from ledger
4. Link: Previous_Hash → Current_Hash (blockchain effect)
5. Store: Transaction_Ledger record
6. Result: Immutable, auditable history
```

---

## Summary

This Petroleum Supply Chain Management System is a comprehensive, secure, and scalable solution for tracking petroleum products from extraction through retail distribution. With blockchain-inspired transaction ledgers, environmental compliance tracking, role-based access control, and automated inventory management, it provides complete supply chain transparency and data integrity.

**Key Highlights**:
- ✅ 13 database tables with complex relationships
- ✅ 8+ user roles with granular permissions
- ✅ SHA256-hashed immutable transaction ledger
- ✅ Environmental compliance reporting with detailed impact breakdown
- ✅ Automatic reorder alerts and inventory management
- ✅ Error snapshot and correction system
- ✅ Complete CRUD API with 17+ endpoints
- ✅ Full-stack modern tech stack (React, TypeScript, Express.js)
- ✅ MySQL/SQLite database flexibility
- ✅ Responsive, animated UI with theme support
- ✅ Comprehensive security implementation

---

**Report Generated**: April 20, 2026
**Project Status**: Active Development
**Total Lines of Code**: 3000+ (Backend + Frontend)
**Documentation Level**: Comprehensive
