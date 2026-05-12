// petroleum_supply_chain-main/ledger.ts
import crypto from 'crypto';
import { query } from './db.ts';
import 'dotenv/config';

export interface LedgerEntry {
    tableName: string;
    recordId: string;
    operation: 'INSERT' | 'UPDATE';
    oldData?: any;           // Required for UPDATE
    newData: any;
    performedBy: string;     // username from JWT
}

/**
 * Secure Immutable Ledger Logger
 * Uses SHA-256 + HMAC Digital Signature + Hash Chaining
 */
export async function logToLedger(entry: LedgerEntry): Promise<string> {
    try {
        const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');

        // 1. Canonical Payload for hashing
        const payload = {
            tableName: entry.tableName,
            recordId: String(entry.recordId),
            operation: entry.operation,
            newData: entry.newData,
            oldData: entry.oldData || null,
            timestamp,
            performedBy: entry.performedBy
        };

        // 2. SHA-256 Hash → Transaction_Data_Hash
        const transactionHash = crypto
            .createHash('sha256')
            .update(JSON.stringify(payload))
            .digest('hex');

        // 3. Get Previous Hash for chaining
        const prevResult: any = await query(
            `SELECT Transaction_Data_Hash 
             FROM Transaction_Ledger 
             ORDER BY Transaction_ID DESC LIMIT 1`
        );
        const previousHash = prevResult.length > 0 ? prevResult[0].Transaction_Data_Hash : null;

        // 4. Digital Signature (HMAC-SHA256 with JWT_SECRET)
        const signature = crypto
            .createHmac('sha256', process.env.JWT_SECRET || 'fallback_secret')
            .update(transactionHash)
            .digest('hex');

        // 5. Insert into Ledger (Immutable Audit Trail)
        await query(`
            INSERT INTO Transaction_Ledger 
            (TableName, Record_ID, Operation, Old_Data, New_Data,
             Transaction_Data_Hash, Previous_Transaction_Hash,
             Digital_Signature_Sender, Timestamp, Performed_By)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
            entry.tableName,
            entry.recordId,
            entry.operation,
            entry.oldData ? JSON.stringify(entry.oldData) : null,
            JSON.stringify(entry.newData),
            transactionHash,
            previousHash,
            signature,
            timestamp,
            entry.performedBy
        ]);

        console.log(`🔐 Ledger: ${entry.operation} on ${entry.tableName} [${entry.recordId}]`);
        return transactionHash;

    } catch (error) {
        console.error('❌ Ledger logging failed:', error);
        // Do not throw - main business operation should not fail
        return 'LEDGER_ERROR';
    }
}

/**
 * Complete Automatic Ledger Verification
 * Recomputes hashes and signatures for every record to detect tampering
 */
export async function verifyLedger() {
    try {
        const records: any[] = await query(`
            SELECT * 
            FROM Transaction_Ledger
            ORDER BY Transaction_ID ASC
        `);

        const results: any[] = [];
        let previousHash: string | null = null;
        let allValid = true;

        for (const record of records) {
            // Rebuild original payload
            const payload = {
                tableName: record.TableName,
                recordId: String(record.Record_ID),
                operation: record.Operation,
                newData: JSON.parse(record.New_Data),
                oldData: record.Old_Data
                    ? JSON.parse(record.Old_Data)
                    : null,
                timestamp: record.Timestamp,
                performedBy: record.Performed_By || 'SYSTEM'
            };

            // Recompute SHA-256 hash
            const recalculatedHash = crypto
                .createHash('sha256')
                .update(JSON.stringify(payload))
                .digest('hex');

            const hashMatches = recalculatedHash === record.Transaction_Data_Hash;
            
            // Verify digital signature
            const recalculatedSignature = crypto
                .createHmac('sha256', process.env.JWT_SECRET || 'fallback_secret')
                .update(recalculatedHash)
                .digest('hex');

            const sigMatches = recalculatedSignature === record.Digital_Signature_Sender;
            
            // Verify chain
            const chainValid = !previousHash || record.Previous_Transaction_Hash === previousHash;
            
            const isRecordValid = hashMatches && sigMatches && chainValid;
            if (!isRecordValid) allValid = false;

            results.push({
                transactionId: record.Transaction_ID,
                tableName: record.TableName,
                recordId: record.Record_ID,
                isValid: isRecordValid,
                errors: {
                    hash: !hashMatches,
                    signature: !sigMatches,
                    chain: !chainValid
                }
            });

            previousHash = record.Transaction_Data_Hash;
        }

        return {
            allValid,
            details: results
        };

    } catch (error) {
        console.error("❌ Verification failed:", error);
        return false;
    }
}
