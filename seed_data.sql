SET FOREIGN_KEY_CHECKS = 0;

INSERT INTO Crude_Purchase (Purchase_ID, Volume, Price, Grade, Purchased_Date) VALUES
('P1001',10000,75.5,'A','2026-04-01'),('P1002',12000,72.0,'B','2026-04-02'),('P1003',8000,80.2,'A','2026-04-03'),
('P1004',15000,70.0,'C','2026-04-04'),('P1005',9500,78.5,'A','2026-04-05'),('P1006',11000,74.0,'B','2026-04-06'),
('P1007',13000,71.5,'A','2026-04-07'),('P1008',7000,85.0,'A','2026-04-08'),('P1009',14000,69.5,'C','2026-04-09'),
('P1010',10500,76.0,'B','2026-04-10');

INSERT INTO Transportation_Log (Transit_ID,Vehicle_ID,Driver_ID,Departure_Time,Arrival_Time,Quantity,Fuel_Quality,Purchase_ID,Route_Type) VALUES
('T1001','V1001','D1001','2026-04-01 10:00:00','2026-04-01 18:00:00',9800,'5 (High)','P1001','Road'),
('T1002','V1002','D1002','2026-04-02 09:00:00','2026-04-03 12:00:00',11500,'4 (Very Good)','P1002','Rail'),
('T1003','V1003','D1003','2026-04-03 11:00:00','2026-04-05 10:00:00',7800,'5 (High)','P1003','Ship'),
('T1004','V1004','D1004','2026-04-04 08:00:00','2026-04-04 16:00:00',14500,'3 (Good)','P1004','Road'),
('T1005','V1005','D1005','2026-04-05 10:00:00','2026-04-05 20:00:00',9200,'5 (High)','P1005','Road'),
('T1006','V1006','D1006','2026-04-06 12:00:00','2026-04-07 14:00:00',10800,'4 (Very Good)','P1006','Rail'),
('T1007','V1007','D1007','2026-04-07 09:00:00','2026-04-09 08:00:00',12500,'5 (High)','P1007','Ship'),
('T1008','V1008','D1008','2026-04-08 10:00:00','2026-04-08 18:00:00',6800,'5 (High)','P1008','Road'),
('T1009','V1009','D1009','2026-04-09 11:00:00','2026-04-09 19:00:00',13800,'3 (Good)','P1009','Road'),
('T1010','V1010','D1010','2026-04-10 09:00:00','2026-04-11 15:00:00',10200,'4 (Very Good)','P1010','Rail');

INSERT INTO Storage_Batch (Batch_ID,Tank_Number,Current_Capacity,Last_Inspection_Date,Transit_ID) VALUES
('S1001',1,9700,'2026-04-02','T1001'),('S1002',2,11400,'2026-04-04','T1002'),('S1003',3,7700,'2026-04-06','T1003'),
('S1004',4,14400,'2026-04-05','T1004'),('S1005',5,9100,'2026-04-06','T1005'),('S1006',6,10700,'2026-04-08','T1006'),
('S1007',7,12400,'2026-04-10','T1007'),('S1008',8,300,'2026-04-09','T1008'),('S1009',9,450,'2026-04-10','T1009'),
('S1010',10,10100,'2026-04-12','T1010');

INSERT INTO Refining_Process (Refine_ID,Input_Volume,Output_Volume,Refining_Date,Additive_Chemical_Fingerprint,Batch_ID) VALUES
('RF1001',9600,9400,'2026-04-05','CHEM-A01','S1001'),('RF1002',11300,11000,'2026-04-07','CHEM-B02','S1002'),
('RF1003',7600,7400,'2026-04-10','CHEM-A03','S1003'),('RF1004',14300,14000,'2026-04-08','CHEM-C04','S1004'),
('RF1005',9000,8800,'2026-04-10','CHEM-A05','S1005'),('RF1006',10600,10300,'2026-04-12','CHEM-B06','S1006'),
('RF1007',12300,12000,'2026-04-15','CHEM-A07','S1007'),('RF1008',280,260,'2026-04-12','CHEM-D08','S1008'),
('RF1009',430,410,'2026-04-14','CHEM-D09','S1009'),('RF1010',10000,9700,'2026-04-16','CHEM-B10','S1010');

INSERT INTO Distribution (Distribution_ID,Dispatch_Volume,Delivery_Status,Adulteration_Test_Result,Refine_ID) VALUES
('D1001',9300,'C(Completed)','Pass','RF1001'),('D1002',10900,'C(Completed)','Pass','RF1002'),
('D1003',7300,'C(Completed)','Pass','RF1003'),('D1004',13900,'C(Completed)','Pass','RF1004'),
('D1005',8700,'C(Completed)','Pass','RF1005'),('D1006',10200,'C(Completed)','Pass','RF1006'),
('D1007',11900,'C(Completed)','Pass','RF1007'),('D1008',250,'T(In Transit)','Fail','RF1008'),
('D1009',400,'T(In Transit)','Pass','RF1009'),('D1010',9600,'C(Completed)','Pass','RF1010');

INSERT INTO Retail (Retail_ID,Station_ID,Receive_Volume,Storage_Tank_Condition,Distribution_ID) VALUES
('R1001','STAT01',9200,5,'D1001'),('R1002','STAT02',10800,4,'D1002'),('R1003','STAT03',7200,5,'D1003'),
('R1004','STAT04',13800,3,'D1004'),('R1005','STAT05',8600,5,'D1005'),('R1006','STAT06',10100,4,'D1006'),
('R1007','STAT07',11800,5,'D1007'),('R1008','STAT08',240,1,'D1008'),('R1009','STAT09',390,2,'D1009'),
('R1010','STAT10',9500,4,'D1010');

INSERT INTO CO2_Emissions (Source_Type,Emission_Amount,Measurement_Date,Location,Reference_ID) VALUES
('Transportation',450.5,'2026-04-01','Source Port','T1001'),('Refining',1200.0,'2026-04-05','Main Refinery','RF1001'),
('Storage',85.2,'2026-04-02','Storage Hub A','S1001'),('Retail',42.1,'2026-04-20','Station 01','R1001'),
('Transportation',510.8,'2026-04-03','Source Port','T1002'),('Refining',1150.5,'2026-04-07','Main Refinery','RF1002'),
('Storage',90.0,'2026-04-04','Storage Hub B','S1002'),('Retail',45.5,'2026-04-22','Station 02','R1002'),
('Transportation',380.2,'2026-04-05','Source Port','T1003'),('Refining',980.4,'2026-04-10','Main Refinery','RF1003');

INSERT INTO Reorder_Alerts (Batch_ID,Tank_Number,Current_Capacity,Threshold_Level,Alert_Status,Alert_Type,Alert_Message,Created_At) VALUES
('S1008',8,300,500,'PENDING','LOW_STOCK','Tank 8 (Batch S1008) critically low. Current: 300L, Threshold: 500L','2026-04-09 20:00:00'),
('S1009',9,450,500,'PENDING','LOW_STOCK','Tank 9 (Batch S1009) below threshold. Current: 450L, Threshold: 500L','2026-04-10 20:00:00'),
('S1003',3,7700,1000,'RESOLVED','LOW_STOCK','Tank 3 (Batch S1003) was below reorder level. Now restocked.','2026-04-06 10:00:00'),
('S1005',5,9100,2000,'RESOLVED','LOW_STOCK','Tank 5 (Batch S1005) triggered alert. Reorder placed.','2026-04-06 12:00:00'),
('S1008',8,300,500,'PENDING','CRITICAL','Tank 8 (S1008): Volume critically low, urgent reorder required.','2026-04-09 22:00:00'),
('S1001',1,9700,5000,'RESOLVED','LOW_STOCK','Tank 1 initial restock alert resolved.','2026-04-02 08:00:00'),
('S1002',2,11400,5000,'RESOLVED','LOW_STOCK','Tank 2 restock alert resolved.','2026-04-04 08:00:00'),
('S1006',6,10700,3000,'RESOLVED','LOW_STOCK','Tank 6 routine reorder completed.','2026-04-08 10:00:00'),
('S1007',7,12400,3000,'RESOLVED','LOW_STOCK','Tank 7 routine reorder completed.','2026-04-10 10:00:00'),
('S1009',9,450,500,'PENDING','CRITICAL','Tank 9 (S1009): Refining throughput severely impacted, escalate.','2026-04-10 22:00:00');

INSERT INTO JSON_Error_Snapshots (Table_Name,Record_ID,Error_Type,Error_Message,Original_Data,Corrected_Data,Correction_Applied,Applied_By,Trigger_Time) VALUES
('Transportation_Log','T1008','VOLUME_MISMATCH','Quantity 6800 nears purchased volume 7000.','{"Transit_ID":"T1008","Quantity":6800}','{"Transit_ID":"T1008","Quantity":6800}',1,'admin','2026-04-08 19:00:00'),
('Distribution','D1008','ADULTERATION_FAIL','Adulteration test returned FAIL for batch RF1008.','{"Distribution_ID":"D1008","Adulteration_Test_Result":"Fail"}','{"Distribution_ID":"D1008","flagged":true}',0,'SYSTEM','2026-04-12 13:00:00'),
('Storage_Batch','S1008','LOW_CAPACITY','Tank 8 capacity 300L is critically below threshold 500L.','{"Batch_ID":"S1008","Current_Capacity":300}','{"Batch_ID":"S1008","reorder_triggered":true}',1,'admin','2026-04-09 20:30:00'),
('Storage_Batch','S1009','LOW_CAPACITY','Tank 9 capacity 450L is below threshold 500L.','{"Batch_ID":"S1009","Current_Capacity":450}',NULL,0,'SYSTEM','2026-04-10 20:30:00'),
('Refining_Process','RF1008','LOW_INPUT','Input volume 280L is unusually low for refining cycle.','{"Refine_ID":"RF1008","Input_Volume":280}','{"Refine_ID":"RF1008","reviewed":true}',1,'admin','2026-04-12 14:00:00'),
('Crude_Purchase','P1004','PRICE_ANOMALY','Price 70.0 is below market average for Grade C crude.','{"Purchase_ID":"P1004","Price":70.0}','{"Purchase_ID":"P1004","verified":true}',1,'admin','2026-04-04 09:00:00'),
('Distribution','D1009','DELIVERY_DELAYED','Status In Transit beyond expected delivery window.','{"Distribution_ID":"D1009","Delivery_Status":"T(In Transit)"}',NULL,0,'SYSTEM','2026-04-15 08:00:00'),
('Transportation_Log','T1003','ROUTE_DELAY','Ship route T1003 took 47 hours vs expected 24 hours.','{"Transit_ID":"T1003","Departure_Time":"2026-04-03 11:00:00"}','{"reviewed":true,"route_delay_acknowledged":true}',1,'admin','2026-04-05 11:00:00'),
('Retail','R1008','LOW_RECEIVE_VOLUME','Station 8 received only 240L, possible short delivery.','{"Retail_ID":"R1008","Receive_Volume":240}','{"Retail_ID":"R1008","flagged_for_audit":true}',0,'SYSTEM','2026-04-12 16:00:00'),
('CO2_Emissions','RF1001','HIGH_EMISSION','Refining emission 1200kg CO2 exceeds facility average of 900kg.','{"Source_Type":"Refining","Emission_Amount":1200.0}','{"reviewed":true,"emission_justified":true}',1,'admin','2026-04-06 10:00:00');

SET FOREIGN_KEY_CHECKS = 1;
