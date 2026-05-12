CREATE DATABASE IF NOT EXISTS petroleum_supply_chain;
USE petroleum_supply_chain;

CREATE TABLE IF NOT EXISTS Users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'USER'
);

CREATE TABLE IF NOT EXISTS Crude_Purchase (
  Purchase_ID VARCHAR(255) PRIMARY KEY,
  Volume INT NOT NULL,
  Price INT NOT NULL,
  Grade VARCHAR(255) NOT NULL,
  Purchased_Date DATE NOT NULL
);

CREATE TABLE IF NOT EXISTS Transportation_Log (
  Transit_ID VARCHAR(255) PRIMARY KEY,
  Vehicle_ID VARCHAR(255) NOT NULL,
  Driver_ID VARCHAR(255),
  Departure_Time DATETIME NOT NULL,
  Arrival_Time DATETIME,
  Fuel_Quantity INT NOT NULL,
  Fuel_Quality VARCHAR(255) NOT NULL,
  Purchase_ID VARCHAR(255),
  FOREIGN KEY (Purchase_ID) REFERENCES Crude_Purchase(Purchase_ID)
);

CREATE TABLE IF NOT EXISTS Storage_Batch (
  Batch_ID VARCHAR(255) PRIMARY KEY,
  Tank_Number INT NOT NULL,
  Current_Capacity INT NOT NULL,
  Last_Inspection_Date DATE,
  Transit_ID VARCHAR(255),
  FOREIGN KEY (Transit_ID) REFERENCES Transportation_Log(Transit_ID)
);

CREATE TABLE IF NOT EXISTS Refining_Process (
  Refine_ID VARCHAR(255) PRIMARY KEY,
  Input_Volume INT NOT NULL,
  Output_Volume INT NOT NULL,
  Refining_Date DATE NOT NULL,
  Additive_Chemical_Fingerprint VARCHAR(255),
  Batch_ID VARCHAR(255),
  FOREIGN KEY (Batch_ID) REFERENCES Storage_Batch(Batch_ID)
);

CREATE TABLE IF NOT EXISTS Distribution (
  Distribution_ID VARCHAR(255) PRIMARY KEY,
  Dispatch_Volume INT NOT NULL,
  Delivery_Status VARCHAR(50) NOT NULL,
  Adulteration_Test_Result VARCHAR(255),
  Final_Consumer_Hash VARCHAR(255),
  Refine_ID VARCHAR(255),
  FOREIGN KEY (Refine_ID) REFERENCES Refining_Process(Refine_ID)
);

CREATE TABLE IF NOT EXISTS Retail (
  Retail_ID VARCHAR(255) PRIMARY KEY,
  Station_ID VARCHAR(255) NOT NULL,
  Receive_Volume INT NOT NULL,
  Storage_Tank_Condition INT,
  Distribution_ID VARCHAR(255),
  FOREIGN KEY (Distribution_ID) REFERENCES Distribution(Distribution_ID)
);

CREATE TABLE IF NOT EXISTS CO2_Emissions (
  Emission_ID INT PRIMARY KEY AUTO_INCREMENT,
  Source_Type VARCHAR(255) NOT NULL,
  Emission_Amount DOUBLE NOT NULL,
  Measurement_Date DATE NOT NULL,
  Location VARCHAR(255),
  Reference_ID VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS Transaction_Ledger (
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
  Performed_By VARCHAR(255) DEFAULT 'SYSTEM',
  Timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Database initialized in a clean state.
