SELECT 'Crude_Purchase' as TableName, COUNT(*) as RowCount FROM Crude_Purchase
UNION ALL SELECT 'Transportation_Log', COUNT(*) FROM Transportation_Log
UNION ALL SELECT 'Storage_Batch', COUNT(*) FROM Storage_Batch
UNION ALL SELECT 'Refining_Process', COUNT(*) FROM Refining_Process
UNION ALL SELECT 'Distribution', COUNT(*) FROM Distribution
UNION ALL SELECT 'Retail', COUNT(*) FROM Retail
UNION ALL SELECT 'CO2_Emissions', COUNT(*) FROM CO2_Emissions
UNION ALL SELECT 'Reorder_Alerts', COUNT(*) FROM Reorder_Alerts
UNION ALL SELECT 'JSON_Error_Snapshots', COUNT(*) FROM JSON_Error_Snapshots;
