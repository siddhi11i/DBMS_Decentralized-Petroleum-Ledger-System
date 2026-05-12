/**
 * =============================================================
 * ledger.ts — Blockchain-Inspired Immutable Transaction Ledger
 * =============================================================
 *
 * PURPOSE:
 *   Every data write (INSERT / UPDATE) in the supply chain is
 *   permanently recorded here using SHA-256 hashing, HMAC-SHA256
 *   digital signatures, and hash-chaining (like a blockchain).
 *
 * HOW IT WORKS:
 *   1. logToLedger() → called after every successful DB write
 *      - Builds a canonical JSON payload of the operation
 *      - Computes SHA-256 hash of that payload
 *      - Signs the hash with HMAC-SHA256 using JWT_SECRET
 *      - Links to the previous record's hash (chain integrity)
 *      - Stores everything in Transaction_Ledger table
 *
 *   2. verifyLedger() → called via GET /api/ledger/verify
 *      - Re-reads every ledger record in order
 *      - Recomputes the SHA-256 hash from the stored payload
 *      - Recomputes the HMAC signature
 *      - Checks the hash chain is unbroken
 *      - Reports exactly which record(s) failed and why
 *
 * SECURITY MODEL:
 *   - Hash mismatch  → New_Data was altered after insertion
 *   - Sig mismatch   → Forged entry or JWT_SECRET changed
 *   - Chain broken   → Record was deleted or injected out-of-order
 */

import crypto from 'crypto';
import { query } from './db.ts';
import 'dotenv/config';

/**
 * LedgerEntry — the input object passed to logToLedger().
 * Contains all metadata needed to build a verifiable audit record.
 */
export interface LedgerEntry {
    tableName: string;          // e.g. 'Crude_Purchase', 'Transportation_Log'
    recordId: string;           // Primary key value of the affected record
    operation: 'INSERT' | 'UPDATE'; // Type of operation performed
    oldData?: any;              // Previous state of the record (required for UPDATE)
    newData: any;               // New/current state of the record
    performedBy: string;        // Username extracted from the JWT token
}

/**
 * logToLedger()
 * -------------
 * Creates a cryptographically secured, immutable audit entry for
 * every supply chain data operation.
 *
 * Steps performed internally:
 *   1. Build a canonical payload object (deterministic field order)
 *   2. SHA-256 hash the payload → Transaction_Data_Hash
 *   3. Fetch the most recent ledger entry's hash for chain linking
 *   4. HMAC-SHA256 sign the transaction hash → Digital_Signature_Sender
 *   5. INSERT into Transaction_Ledger with all fields
 *
 * @param entry  - LedgerEntry object describing the operation
 * @returns      - The SHA-256 transaction hash (hex string),
 *                 or 'LEDGER_ERROR' if logging fails
 *
 * NOTE: Logging failure does NOT abort the main business operation.
 *       The DB write has already succeeded; only the audit trail fails.
 */
export async function logToLedger(entry: LedgerEntry): Promise<string> {
    try {
        // Step 1: Generate a MySQL-compatible timestamp (no 'T' or 'Z')
        const timestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');

        // Step 2: Build the canonical payload — field order must be consistent
        // so that the same data always produces the same hash
        const payload = {
            tableName: entry.tableName,
            recordId: String(entry.recordId),
            operation: entry.operation,
            newData: entry.newData,
            oldData: entry.oldData || null,
            timestamp,
            performedBy: entry.performedBy
        };

        // Step 3: SHA-256 hash of the canonical payload
        // This binds the stored New_Data to the hash — any change is detectable
        const transactionHash = crypto
            .createHash('sha256')
            .update(JSON.stringify(payload))
            .digest('hex');

        // Step 4: Fetch the previous record's hash to build the chain
        // If this is the very first ledger entry, previousHash will be null
        const prevResult: any = await query(
            `SELECT Transaction_Data_Hash 
             FROM Transaction_Ledger 
             ORDER BY Transaction_ID DESC LIMIT 1`
        );
        const previousHash = prevResult.length > 0 ? prevResult[0].Transaction_Data_Hash : null;

        // Step 5: HMAC-SHA256 digital signature
        // Uses the server's JWT_SECRET as the signing key.
        // If the secret changes, ALL old signatures will fail verification —
        // this is a feature, not a bug (detects key compromise).
        const signature = crypto
            .createHmac('sha256', process.env.JWT_SECRET || 'fallback_secret')
            .update(transactionHash)
            .digest('hex');

        // Step 6: Persist the immutable ledger record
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
            previousHash,       // Links this record to the previous one
            signature,          // Proves the hash wasn't forged
            timestamp,
            entry.performedBy
        ]);

        console.log(`🔐 Ledger: ${entry.operation} on ${entry.tableName} [${entry.recordId}]`);
        return transactionHash;

    } catch (error) {
        // Log the failure but don't crash the application.
        // The business operation already succeeded; only audit logging failed.
        console.error('❌ Ledger logging failed:', error);
        return 'LEDGER_ERROR';
    }
}

/**
 * verifyLedger()
 * --------------
 * Reads every record in Transaction_Ledger (oldest → newest) and
 * verifies three security properties for each one:
 *
 *   1. Hash integrity  — Recomputes SHA-256 from New_Data/Old_Data and
 *                        checks it matches Transaction_Data_Hash.
 *                        FAILS if New_Data was edited directly in the DB.
 *
 *   2. Signature check — Recomputes HMAC-SHA256(JWT_SECRET, hash) and
 *                        checks it matches Digital_Signature_Sender.
 *                        FAILS if the entry was forged or the secret rotated.
 *
 *   3. Chain integrity — Checks that Previous_Transaction_Hash matches
 *                        the actual hash of the preceding record.
 *                        FAILS if a record was inserted, deleted, or reordered.
 *
 * @returns Object containing:
 *   - allValid: boolean — true only if every record passes all three checks
 *   - details: array   — per-record results with specific error flags
 */
export async function verifyLedger() {
    try {
        // Fetch all ledger records in chronological order for chain verification
        const records: any[] = await query(`
            SELECT * 
            FROM Transaction_Ledger
            ORDER BY Transaction_ID ASC
        `);

        const results: any[] = [];
        let previousHash: string | null = null; // Tracks the last verified hash for chain linking
        let allValid = true;

        for (const record of records) {
            // Reconstruct the exact canonical payload that was hashed at write time
            // Field order must match logToLedger() exactly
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

            // Check 1: Recompute the SHA-256 hash and compare to stored value
            // Any change to New_Data, Old_Data, or any other payload field
            // will produce a completely different hash → tamper detected
            const recalculatedHash = crypto
                .createHash('sha256')
                .update(JSON.stringify(payload))
                .digest('hex');

            const hashMatches = recalculatedHash === record.Transaction_Data_Hash;

            // Check 2: Recompute the HMAC signature using the current JWT_SECRET
            // If the signature was forged (wrong secret used), this will mismatch
            const recalculatedSignature = crypto
                .createHmac('sha256', process.env.JWT_SECRET || 'fallback_secret')
                .update(recalculatedHash)
                .digest('hex');

            const sigMatches = recalculatedSignature === record.Digital_Signature_Sender;

            // Check 3: Verify the hash chain is unbroken
            // The first record has no previous hash (null is valid)
            // Every subsequent record must reference the previous record's exact hash
            const chainValid = !previousHash || record.Previous_Transaction_Hash === previousHash;

            const isRecordValid = hashMatches && sigMatches && chainValid;
            if (!isRecordValid) allValid = false;

            // Collect per-record verification result with granular error reporting
            results.push({
                transactionId: record.Transaction_ID,
                tableName: record.TableName,
                recordId: record.Record_ID,
                isValid: isRecordValid,
                errors: {
                    hash: !hashMatches,       // true = New_Data was tampered
                    signature: !sigMatches,   // true = forged entry or wrong secret
                    chain: !chainValid        // true = chain broken (record injected/deleted)
                }
            });

            // Advance the chain pointer to the current record's hash
            previousHash = record.Transaction_Data_Hash;
        }

        return {
            allValid,       // Single boolean: true = ledger is clean
            details: results // Full per-record audit results
        };

    } catch (error) {
        console.error("❌ Verification failed:", error);
        return false;
    }
}
