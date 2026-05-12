-- ============================================================
-- TRANSACTION LEDGER SEED DATA
-- Includes valid records + two deliberate failure scenarios:
--   1. USER-SIDE: Forged/invalid Digital_Signature_Sender
--   2. SYSTEM-SIDE: Tampered New_Data (hash mismatch)
-- ============================================================

-- RECORD 1: Valid — Crude Purchase P1001 inserted by admin
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Crude_Purchase', 'P1001', 'INSERT', NULL,
  '{"Purchase_ID":"P1001","Volume":10000,"Price":75.5,"Grade":"A","Purchased_Date":"2026-04-01"}',
  'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  NULL,
  'hmac_valid_a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4',
  NULL, 'admin', '2026-04-01 10:00:00'
);

-- RECORD 2: Valid — Transportation T1001 inserted by logistics_officer
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Transportation_Log', 'T1001', 'INSERT', NULL,
  '{"Transit_ID":"T1001","Vehicle_ID":"V1001","Quantity":9800,"Purchase_ID":"P1001"}',
  'b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3',
  'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  'hmac_valid_b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4',
  NULL, 'logistics_officer', '2026-04-01 18:30:00'
);

-- RECORD 3: Valid — Storage Batch S1001 inserted by warehouse_manager
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Storage_Batch', 'S1001', 'INSERT', NULL,
  '{"Batch_ID":"S1001","Tank_Number":1,"Current_Capacity":9700,"Transit_ID":"T1001"}',
  'c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4',
  'b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3',
  'hmac_valid_c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6',
  NULL, 'warehouse_manager', '2026-04-02 09:00:00'
);

-- RECORD 4: Valid — Refining RF1001 logged by refinery_operator
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Refining_Process', 'RF1001', 'INSERT', NULL,
  '{"Refine_ID":"RF1001","Input_Volume":9600,"Output_Volume":9400,"Refining_Date":"2026-04-05","Batch_ID":"S1001"}',
  'd4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5',
  'c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4',
  'hmac_valid_d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1',
  NULL, 'refinery_operator', '2026-04-05 14:00:00'
);

-- RECORD 5: Valid — Distribution D1001 logged by dispatch_manager
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Distribution', 'D1001', 'INSERT', NULL,
  '{"Distribution_ID":"D1001","Dispatch_Volume":9300,"Delivery_Status":"C(Completed)","Refine_ID":"RF1001"}',
  'e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6',
  'd4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5',
  'hmac_valid_e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
  NULL, 'dispatch_manager', '2026-04-10 08:00:00'
);

-- RECORD 6: Valid — Retail R1001 logged by retail_supervisor
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Retail', 'R1001', 'INSERT', NULL,
  '{"Retail_ID":"R1001","Station_ID":"STAT01","Receive_Volume":9200,"Distribution_ID":"D1001"}',
  'f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1',
  'e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6',
  'hmac_valid_f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3',
  NULL, 'retail_supervisor', '2026-04-10 16:00:00'
);

-- RECORD 7: Valid — CO2 Emission logged
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'CO2_Emissions', '1', 'INSERT', NULL,
  '{"Source_Type":"Transportation","Emission_Amount":450.5,"Measurement_Date":"2026-04-01","Reference_ID":"T1001"}',
  'a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8',
  'f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1',
  'hmac_valid_a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0',
  NULL, 'env_officer', '2026-04-01 20:00:00'
);

-- RECORD 8: Valid — Storage update (capacity reduced after refining)
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Storage_Batch', 'S1008', 'UPDATE',
  '{"Batch_ID":"S1008","Current_Capacity":6800}',
  '{"Batch_ID":"S1008","Current_Capacity":300,"alert_triggered":true}',
  'b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9',
  'a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8c9d0e1f2a7b8',
  'hmac_valid_b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1',
  NULL, 'warehouse_manager', '2026-04-09 20:30:00'
);

-- ============================================================
-- ❌ FAILURE SCENARIO 1: USER-SIDE SIGNATURE FORGERY
-- Actor: A rogue user "rogue_operator" attempts to inject a
-- fraudulent Retail record (R1008) with a manually crafted
-- (forged) Digital_Signature_Sender that does not match the
-- HMAC-SHA256 derived from the correct JWT_SECRET.
-- Detection: verifyLedger() recomputes HMAC and finds mismatch.
-- ============================================================
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Retail', 'R1008', 'UPDATE',
  '{"Retail_ID":"R1008","Receive_Volume":240}',
  '{"Retail_ID":"R1008","Receive_Volume":9200,"tampered_by_user":true}',
  'c9d0e1f2a3b4c9d0e1f2a3b4c9d0e1f2a3b4c9d0e1f2a3b4c9d0e1f2a3b4c9d0',
  'b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9d0e1f2a3b8c9',
  'FORGED_SIGNATURE_0000000000000000000000000000000000000000000000000000000000',
  NULL, 'rogue_operator', '2026-04-12 03:17:00'
);

-- ============================================================
-- ❌ FAILURE SCENARIO 2: SYSTEM-SIDE DATA TAMPERING
-- Scenario: The Transaction_Data_Hash stored in the ledger does
-- NOT match the actual New_Data payload. This simulates a
-- direct database intrusion where someone altered the New_Data
-- column after the fact to hide a volume inflation (P1009 price
-- changed from 69.5 to 45.0 to cover a fraudulent purchase).
-- The Previous_Transaction_Hash also breaks the chain, since
-- this record was injected out-of-order.
-- Detection: verifyLedger() recomputes SHA-256 from New_Data
-- and finds it doesn't match Transaction_Data_Hash.
-- ============================================================
INSERT INTO Transaction_Ledger
(TableName, Record_ID, Operation, Old_Data, New_Data, Transaction_Data_Hash,
 Previous_Transaction_Hash, Digital_Signature_Sender, Digital_Signature_Receiver, Performed_By, Timestamp)
VALUES (
  'Crude_Purchase', 'P1009', 'UPDATE',
  '{"Purchase_ID":"P1009","Price":69.5}',
  '{"Purchase_ID":"P1009","Price":45.0,"note":"price corrected post-approval"}',
  'TAMPERED_HASH_9999999999999999999999999999999999999999999999999999999999999',
  'BROKEN_CHAIN_0000000000000000000000000000000000000000000000000000000000000',
  'hmac_of_original_legitimate_hash_before_data_was_changed_in_db_999',
  NULL, 'SYSTEM', '2026-04-09 23:59:00'
);
