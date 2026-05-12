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
  Emission_ID VARCHAR(255) PRIMARY KEY,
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

-- Sample data for Crude_Purchase
INSERT INTO Crude_Purchase (Purchase_ID, Volume, Price, Grade, Purchased_Date)
VALUES
  ('P12042', 5000, 70, 'A', '2026-03-01'),
  ('P44569', 4650, 68, 'B', '2026-01-14'),
  ('P67001', 6900, 88, 'A', '2026-02-28');

-- Sample data for Transportation_Log
INSERT INTO Transportation_Log (Transit_ID, Vehicle_ID, Driver_ID, Departure_Time, Arrival_Time, Fuel_Quantity, Fuel_Quality, Purchase_ID)
VALUES
  ('T45671', 'V106', 'D365', '2026-03-02 07:46:00', '2026-03-07 06:12:00', 5000, 'High', 'P12042'),
  ('T20569', 'V459', 'D210', '2026-01-20 08:00:00', '2026-01-24 08:04:00', 4650, 'Medium', 'P44569'),
  ('T99016', 'V660', 'D509', '2026-03-01 10:08:00', '2026-03-09 02:36:00', 6900, 'High', 'P67001');

-- Sample data for Storage_Batch
INSERT INTO Storage_Batch (Batch_ID, Tank_Number, Current_Capacity, Last_Inspection_Date, Transit_ID)
VALUES
  ('B218', 1, 10000, '2026-03-02', 'T45671'),
  ('B165', 9, 15000, '2026-01-15', 'T20569'),
  ('B363', 11, 9000, '2026-02-26', 'T99016');

-- Sample data for Refining_Process
INSERT INTO Refining_Process (Refine_ID, Input_Volume, Output_Volume, Refining_Date, Additive_Chemical_Fingerprint, Batch_ID)
VALUES
  ('R419', 6000, 5600, '2026-03-01', 'XM05', 'B218'),
  ('R100', 5000, 4900, '2026-01-22', 'CJ99', 'B165'),
  ('R153', 8000, 7500, '2026-03-04', 'IX11', 'B363');

-- Sample data for Distribution
INSERT INTO Distribution (Distribution_ID, Dispatch_Volume, Delivery_Status, Adulteration_Test_Result, Final_Consumer_Hash, Refine_ID)
VALUES
  ('DS140', 5500, 'D', 'Pass', 'HASH111', 'R419'),
  ('DS562', 4700, 'T', 'Pass', 'HASH217', 'R100'),
  ('DS003', 7000, 'D', 'Fail', 'HASH966', 'R153');

-- Sample data for Retail
INSERT INTO Retail (Retail_ID, Station_ID, Receive_Volume, Storage_Tank_Condition, Distribution_ID)
VALUES
  ('RT602', 'S16', 5500, 1, 'DS140'),
  ('RT563', 'S03', 4700, 3, 'DS562'),
  ('RT801', 'S44', 6900, 1, 'DS003');
