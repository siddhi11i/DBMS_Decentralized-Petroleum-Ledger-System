SELECT Transaction_ID, TableName, Record_ID, Operation, Performed_By, Timestamp,
LEFT(Transaction_Data_Hash, 20) as HashPrefix,
LEFT(Digital_Signature_Sender, 20) as SigPrefix,
LEFT(Previous_Transaction_Hash, 20) as ChainPrefix
FROM Transaction_Ledger ORDER BY Transaction_ID;
