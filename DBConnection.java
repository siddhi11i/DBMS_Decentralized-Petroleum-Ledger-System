/**
 * ==========================================
 * DATABASE CONNECTION MODULE (JAVA)
 * ==========================================
 * 
 * DBConnection.java - Java Database Management
 * 
 * This Java class provides database connectivity and CRUD operations
 * for the Petroleum Supply Chain Management system.
 * 
 * FUNCTIONALITY:
 * - MySQL database connection management
 * - CRUD operations for Crude_Purchase
 * - CRUD operations for Transportation_Log
 * - Group-by aggregations (e.g., total volume by grade)
 * - Transaction management with rollback support
 * - Prepared statements for SQL injection prevention
 * 
 * DATABASE:
 * - Server: MySQL (localhost:3306)
 * - Database: petroleum_supply_chain
 * - Authentication: root / Siddhi@06
 */

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Database Connection Class
 * Handles all database operations for the petroleum supply chain
 */
public class DBConnection {
    // Database connection constants
    private static final String URL = "jdbc:mysql://localhost:3306/petroleum_supply_chain?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true";
    private static final String USER = "root";
    private static final String PASSWORD = "Siddhi@06";

    /**
     * Get database connection
     * 
     * @return Connection object for database operations
     * @throws SQLException if connection fails
     */
    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USER, PASSWORD);
    }

    /**
     * Insert Crude Oil Purchase Record
     * Records the purchase of crude oil with volume, price, and grade information
     * 
     * @param purchaseId - Unique purchase identifier
     * @param volume - Volume of crude purchased (in barrels)
     * @param price - Price per unit
     * @param grade - Grade of crude (A, B, etc.)
     * @param date - Date of purchase
     */
    public static void insertCrudePurchase(String purchaseId, int volume, int price, String grade, String date) {
        String sql = "INSERT INTO Crude_Purchase (Purchase_ID, Volume, Price, Grade, Purchased_Date) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, purchaseId);
            pstmt.setInt(2, volume);
            pstmt.setInt(3, price);
            pstmt.setString(4, grade);
            pstmt.setString(5, date);
            pstmt.executeUpdate();
            System.out.println("Record inserted successfully!");
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    // CRUD Operations for Transportation_Log

    /**
     * Insert Transportation Log Entry
     * Records vehicle transportation of crude oil with departure and arrival information
     * 
     * @param transitId - Unique transit identifier
     * @param vehicleId - Vehicle license/identification
     * @param driverId - Driver identification
     * @param departureTime - Departure timestamp
     * @param arrivalTime - Arrival timestamp
     * @param fuelQuantity - Fuel quantity used in transit
     * @param fuelQuality - Quality/type of fuel (Diesel, Petrol, etc.)
     * @param purchaseId - Associated crude purchase ID
     */
    public static void insertTransportationLog(String transitId, String vehicleId, String driverId, String departureTime, String arrivalTime, int fuelQuantity, String fuelQuality, String purchaseId) {
        String sql = "INSERT INTO Transportation_Log (Transit_ID, Vehicle_ID, Driver_ID, Departure_Time, Arrival_Time, Fuel_Quantity, Fuel_Quality, Purchase_ID) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = getConnection();
             PreparedStatement pstmt = conn.prepareStatement(sql)) {
            pstmt.setString(1, transitId);
            pstmt.setString(2, vehicleId);
            pstmt.setString(3, driverId);
            pstmt.setString(4, departureTime);
            pstmt.setString(5, arrivalTime);
            pstmt.setInt(6, fuelQuantity);
            pstmt.setString(7, fuelQuality);
            pstmt.setString(8, purchaseId);
            pstmt.executeUpdate();
            System.out.println("Transportation log inserted successfully!");
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    // Stored Procedure Example: Get total volume by grade

    /**
     * Query Total Volume by Crude Grade
     * Aggregates and displays total volume purchased for each crude grade
     * Useful for inventory analysis and purchasing trends
     */
    public static void getTotalVolumeByGrade() {
        String sql = "SELECT Grade, SUM(Volume) as Total_Volume FROM Crude_Purchase GROUP BY Grade";
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            System.out.println("\n=== Total Volume by Grade ===");
            while (rs.next()) {
                System.out.println("Grade: " + rs.getString("Grade") + ", Total Volume: " + rs.getInt("Total_Volume"));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    // Transaction Example: Insert related records

    /**
     * Insert Complete Transaction
     * Atomically inserts related crude purchase and transportation records
     * Uses transaction management to ensure data consistency
     * Rollbacks all changes if any insert fails
     * 
     * @param purchaseId - Unique purchase identifier
     * @param volume - Volume of crude purchased
     * @param price - Price per unit
     * @param grade - Grade of crude
     * @param transitId - Unique transit identifier
     * @param vehicleId - Vehicle identification for transportation
     */
    public static void insertCompleteTransaction(String purchaseId, int volume, int price, String grade, String transitId, String vehicleId) {
        String insertPurchase = "INSERT INTO Crude_Purchase (Purchase_ID, Volume, Price, Grade, Purchased_Date) VALUES (?, ?, ?, ?, NOW())";
        String insertTransport = "INSERT INTO Transportation_Log (Transit_ID, Vehicle_ID, Departure_Time, Fuel_Quantity, Fuel_Quality, Purchase_ID) VALUES (?, ?, NOW(), ?, 'Diesel', ?)";

        try (Connection conn = getConnection()) {
            conn.setAutoCommit(false); // Start transaction

            try (PreparedStatement pstmt1 = conn.prepareStatement(insertPurchase);
                 PreparedStatement pstmt2 = conn.prepareStatement(insertTransport)) {

                // Insert purchase
                pstmt1.setString(1, purchaseId);
                pstmt1.setInt(2, volume);
                pstmt1.setInt(3, price);
                pstmt1.setString(4, grade);
                pstmt1.executeUpdate();

                // Insert transport
                pstmt2.setString(1, transitId);
                pstmt2.setString(2, vehicleId);
                pstmt2.setInt(3, volume / 10); // Fuel quantity based on volume
                pstmt2.setString(4, purchaseId);
                pstmt2.executeUpdate();

                conn.commit(); // Commit transaction
                System.out.println("Transaction completed successfully!");

            } catch (SQLException e) {
                conn.rollback(); // Rollback on error
                System.err.println("Transaction failed, rolled back: " + e.getMessage());
            }

        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    // Reporting: Environmental Compliance Summary
    public static void generateEnvironmentalReport() {
        String sql = "SELECT COUNT(*) as Total_Reports, AVG(Cumulative_Impact_CO2) as Avg_CO2, SUM(Energy_kJ) as Total_Energy FROM Environmental_Compliance_Report";
        try (Connection conn = getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            System.out.println("\n=== Environmental Compliance Report ===");
            if (rs.next()) {
                System.out.println("Total Reports: " + rs.getInt("Total_Reports"));
                System.out.println("Average CO2 Impact: " + rs.getDouble("Avg_CO2") + " kg");
                System.out.println("Total Energy Consumption: " + rs.getDouble("Total_Energy") + " kJ");
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
    }

    public static void main(String[] args) {
        try (Connection conn = getConnection()) {
            System.out.println("✅ JDBC Connected to petroleum_supply_chain successfully!");

            // Test basic query
            Statement stmt = conn.createStatement();
            ResultSet rs = stmt.executeQuery("SELECT COUNT(*) as Table_Count FROM information_schema.tables WHERE table_schema = 'petroleum_supply_chain'");
            if (rs.next()) {
                System.out.println("Database has " + rs.getInt("Table_Count") + " tables");
            }

            // Show sample data
            rs = stmt.executeQuery("SELECT * FROM Crude_Purchase LIMIT 3");
            System.out.println("\n=== Sample Crude Purchase Data ===");
            while (rs.next()) {
                System.out.println("ID: " + rs.getString("Purchase_ID") + ", Volume: " + rs.getInt("Volume") + ", Grade: " + rs.getString("Grade"));
            }

            // Demonstrate stored procedure-like query
            getTotalVolumeByGrade();

            // Generate environmental report
            generateEnvironmentalReport();

            // Demonstrate transaction
            System.out.println("\n=== Testing Transaction ===");
            insertCompleteTransaction("TEST001", 1000, 75, "B", "TRANS001", "VEH001");

        } catch (SQLException e) {
            System.err.println("❌ Connection failed: " + e.getMessage());
        }
    }
}