-- =============================================
-- Lab Harmony - SQL Server Database Schema
-- =============================================
-- Execute this script in SQL Server Management Studio
-- to create the LabHarmony database and all tables
-- =============================================

-- Create Database
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'LabHarmony')
BEGIN
    CREATE DATABASE LabHarmony;
END
GO

USE LabHarmony;
GO

-- =============================================
-- Settings Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'settings')
BEGIN
    CREATE TABLE settings (
        id INT PRIMARY KEY DEFAULT 1,
        labName NVARCHAR(255) DEFAULT 'Medical Laboratory',
        labLogo NVARCHAR(MAX),
        labAddress NVARCHAR(500),
        labPhone NVARCHAR(50),
        doctorSignature NVARCHAR(MAX),
        doctorName NVARCHAR(255),
        loginWelcomeTitle NVARCHAR(255),
        loginWelcomeSubtitle NVARCHAR(255),
        loginTagline NVARCHAR(255),
        reportLogoPosition NVARCHAR(20) DEFAULT 'left',
        reportHeaderFontSize INT DEFAULT 12,
        reportLabNameFontSize INT DEFAULT 16,
        reportDoctorPosition NVARCHAR(20) DEFAULT 'left',
        printMode NVARCHAR(20) DEFAULT 'color',
        reportLogoHeight INT DEFAULT 60,
        hidePatientNameInHeader BIT DEFAULT 0,
        navMode NVARCHAR(20) DEFAULT 'sidebar',
        homeScreenBackground NVARCHAR(MAX),
        backupPath NVARCHAR(500),
        autoBackup BIT DEFAULT 0,
        userPercentage DECIMAL(5,2) DEFAULT 0,
        doctorPercentage DECIMAL(5,2) DEFAULT 0,
        sqlServer NVARCHAR(255),
        sqlDatabase NVARCHAR(255),
        sqlUsername NVARCHAR(255),
        sqlPassword NVARCHAR(255),
        useLocalStorage BIT DEFAULT 1,
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    -- Insert default settings
    INSERT INTO settings (id, labName) VALUES (1, 'Medical Laboratory');
END
GO

-- =============================================
-- Categories Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'categories')
BEGIN
    CREATE TABLE categories (
        id NVARCHAR(50) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        color NVARCHAR(20) DEFAULT '#3b82f6',
        createdAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- =============================================
-- Tests Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'tests')
BEGIN
    CREATE TABLE tests (
        id NVARCHAR(50) PRIMARY KEY,
        code NVARCHAR(20),
        name NVARCHAR(255) NOT NULL,
        price DECIMAL(10,2) DEFAULT 0,
        unit NVARCHAR(50),
        normalRange NVARCHAR(100),
        normalMin DECIMAL(10,2),
        normalMax DECIMAL(10,2),
        categoryId NVARCHAR(50) FOREIGN KEY REFERENCES categories(id),
        isProfile BIT DEFAULT 0,
        profileTests NVARCHAR(MAX), -- JSON array of test IDs
        comments NVARCHAR(MAX), -- JSON array
        resultOptions NVARCHAR(MAX), -- JSON array
        defaultValue NVARCHAR(255),
        subTestOrder NVARCHAR(MAX), -- JSON array
        linkedInventoryIds NVARCHAR(MAX), -- JSON array
        antibiotics NVARCHAR(MAX), -- JSON array
        isiValue DECIMAL(10,2),
        controlPT DECIMAL(10,2),
        hbPercentMultiplier DECIMAL(10,2),
        isTitleOnly BIT DEFAULT 0,
        testType NVARCHAR(50) DEFAULT 'numeric',
        dropdownOptions NVARCHAR(MAX), -- JSON array
        autoCalculate NVARCHAR(MAX), -- JSON object
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- =============================================
-- Patients Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'patients')
BEGIN
    CREATE TABLE patients (
        id NVARCHAR(50) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        age INT,
        gender NVARCHAR(20),
        title NVARCHAR(50),
        phone NVARCHAR(50),
        job NVARCHAR(255),
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    -- Create index for faster name searches
    CREATE INDEX idx_patients_name ON patients(name);
    CREATE INDEX idx_patients_phone ON patients(phone);
END
GO

-- =============================================
-- Visits Table (with Visit Code)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'visits')
BEGIN
    CREATE TABLE visits (
        id NVARCHAR(50) PRIMARY KEY,
        patientId NVARCHAR(50) FOREIGN KEY REFERENCES patients(id),
        visitDate DATETIME DEFAULT GETDATE(),
        referringDoctor NVARCHAR(255),
        referringLab NVARCHAR(255),
        totalAmount DECIMAL(10,2),
        paid BIT DEFAULT 0,
        status NVARCHAR(20) DEFAULT 'pending',
        queueNumber INT,
        shiftId NVARCHAR(50),
        shiftType NVARCHAR(20),
        createdBy NVARCHAR(50),
        createdByName NVARCHAR(255),
        paymentMethod NVARCHAR(20),
        discount DECIMAL(10,2),
        editReason NVARCHAR(500),
        visitCode NVARCHAR(20) UNIQUE, -- Unique visit code for reference
        shiftNumber INT,
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    -- Create indexes
    CREATE INDEX idx_visits_patientId ON visits(patientId);
    CREATE INDEX idx_visits_visitDate ON visits(visitDate);
    CREATE INDEX idx_visits_visitCode ON visits(visitCode);
    CREATE INDEX idx_visits_status ON visits(status);
END
GO

-- =============================================
-- Visit Tests Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'visit_tests')
BEGIN
    CREATE TABLE visit_tests (
        id NVARCHAR(50) PRIMARY KEY,
        visitId NVARCHAR(50) FOREIGN KEY REFERENCES visits(id),
        testId NVARCHAR(50) FOREIGN KEY REFERENCES tests(id),
        testName NVARCHAR(255),
        price DECIMAL(10,2),
        result NVARCHAR(MAX),
        numericResult DECIMAL(10,2),
        flag NVARCHAR(20),
        unit NVARCHAR(50),
        normalRange NVARCHAR(100),
        comment NVARCHAR(MAX),
        completedAt DATETIME,
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_visit_tests_visitId ON visit_tests(visitId);
END
GO

-- =============================================
-- Visit Test Results Table (for profile sub-tests)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'visit_test_results')
BEGIN
    CREATE TABLE visit_test_results (
        id NVARCHAR(50) PRIMARY KEY,
        visitTestId NVARCHAR(50) FOREIGN KEY REFERENCES visit_tests(id),
        subTestName NVARCHAR(255),
        result NVARCHAR(MAX),
        numericResult DECIMAL(10,2),
        flag NVARCHAR(20),
        unit NVARCHAR(50),
        normalRange NVARCHAR(100),
        subtype NVARCHAR(100),
        amount NVARCHAR(50),
        createdAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_visit_test_results_visitTestId ON visit_test_results(visitTestId);
END
GO

-- =============================================
-- Culture Sensitivity Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'culture_sensitivity')
BEGIN
    CREATE TABLE culture_sensitivity (
        id NVARCHAR(50) PRIMARY KEY,
        visitTestId NVARCHAR(50) FOREIGN KEY REFERENCES visit_tests(id),
        abbr NVARCHAR(20),
        fullName NVARCHAR(255),
        grade NVARCHAR(50),
        sensitivity NVARCHAR(20), -- sensitive, moderate, resistant
        createdAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_culture_sensitivity_visitTestId ON culture_sensitivity(visitTestId);
END
GO

-- =============================================
-- Doctors Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'doctors')
BEGIN
    CREATE TABLE doctors (
        id NVARCHAR(50) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        specialty NVARCHAR(255),
        phone NVARCHAR(50),
        hospital NVARCHAR(255),
        ticketPrice DECIMAL(10,2),
        commissionPercentage DECIMAL(5,2),
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_doctors_name ON doctors(name);
END
GO

-- =============================================
-- External Labs Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'external_labs')
BEGIN
    CREATE TABLE external_labs (
        id NVARCHAR(50) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        address NVARCHAR(500),
        phone NVARCHAR(50),
        contactPerson NVARCHAR(255),
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- =============================================
-- Inventory Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'inventory')
BEGIN
    CREATE TABLE inventory (
        id NVARCHAR(50) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        category NVARCHAR(100),
        quantity DECIMAL(10,2),
        minQuantity DECIMAL(10,2),
        unit NVARCHAR(50),
        supplier NVARCHAR(255),
        lastRestocked DATETIME,
        linkedTestIds NVARCHAR(MAX), -- JSON array
        initialQuantity DECIMAL(10,2),
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_inventory_name ON inventory(name);
END
GO

-- =============================================
-- Inventory Transactions Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'inventory_transactions')
BEGIN
    CREATE TABLE inventory_transactions (
        id NVARCHAR(50) PRIMARY KEY,
        inventoryId NVARCHAR(50) FOREIGN KEY REFERENCES inventory(id),
        type NVARCHAR(20), -- income, outcome
        amount DECIMAL(10,2),
        reason NVARCHAR(500),
        date DATETIME DEFAULT GETDATE(),
        visitId NVARCHAR(50),
        createdAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_inventory_transactions_inventoryId ON inventory_transactions(inventoryId);
END
GO

-- =============================================
-- Users Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id NVARCHAR(50) PRIMARY KEY,
        username NVARCHAR(100) UNIQUE NOT NULL,
        password NVARCHAR(255) NOT NULL,
        fullName NVARCHAR(255),
        role NVARCHAR(50),
        photo NVARCHAR(MAX),
        permissions NVARCHAR(MAX), -- JSON object
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_users_username ON users(username);
END
GO

-- =============================================
-- Shifts Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'shifts')
BEGIN
    CREATE TABLE shifts (
        id NVARCHAR(50) PRIMARY KEY,
        type NVARCHAR(20), -- morning, evening
        startTime DATETIME,
        endTime DATETIME,
        isActive BIT DEFAULT 1,
        patientCount INT DEFAULT 0,
        shiftNumber INT,
        createdAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_shifts_startTime ON shifts(startTime);
END
GO

-- =============================================
-- CBC Results Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'cbc_results')
BEGIN
    CREATE TABLE cbc_results (
        id NVARCHAR(50) PRIMARY KEY,
        createdAt DATETIME DEFAULT GETDATE(),
        protocol NVARCHAR(50),
        deviceId NVARCHAR(50),
        deviceName NVARCHAR(255),
        sampleId NVARCHAR(100),
        queueNumber INT,
        shiftId NVARCHAR(50),
        visitId NVARCHAR(50),
        patientId NVARCHAR(50),
        patientName NVARCHAR(255),
        parameters NVARCHAR(MAX), -- JSON array
        raw NVARCHAR(MAX)
    );
    
    CREATE INDEX idx_cbc_results_createdAt ON cbc_results(createdAt);
    CREATE INDEX idx_cbc_results_sampleId ON cbc_results(sampleId);
END
GO

-- =============================================
-- Logs Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'logs')
BEGIN
    CREATE TABLE logs (
        id NVARCHAR(50) PRIMARY KEY,
        type NVARCHAR(50), -- patient, visit, service, user
        action NVARCHAR(50), -- delete, edit
        itemName NVARCHAR(255),
        itemId NVARCHAR(50),
        userId NVARCHAR(50),
        userName NVARCHAR(255),
        timestamp DATETIME DEFAULT GETDATE(),
        reason NVARCHAR(MAX),
        details NVARCHAR(MAX),
        amount DECIMAL(10,2),
        affectedIncome BIT
    );
    
    CREATE INDEX idx_logs_timestamp ON logs(timestamp);
    CREATE INDEX idx_logs_type ON logs(type);
END
GO

-- =============================================
-- Nursing Services Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'nursing_services')
BEGIN
    CREATE TABLE nursing_services (
        id NVARCHAR(50) PRIMARY KEY,
        code NVARCHAR(20),
        name NVARCHAR(255),
        price DECIMAL(10,2),
        category NVARCHAR(100),
        createdAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- =============================================
-- Visit Nursing Services Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'visit_nursing_services')
BEGIN
    CREATE TABLE visit_nursing_services (
        id NVARCHAR(50) PRIMARY KEY,
        visitId NVARCHAR(50) FOREIGN KEY REFERENCES visits(id),
        serviceId NVARCHAR(50),
        serviceName NVARCHAR(255),
        price DECIMAL(10,2),
        completedAt DATETIME,
        createdAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_visit_nursing_services_visitId ON visit_nursing_services(visitId);
END
GO

-- =============================================
-- Analyzers Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'analyzers')
BEGIN
    CREATE TABLE analyzers (
        id NVARCHAR(50) PRIMARY KEY,
        name NVARCHAR(255) NOT NULL,
        model NVARCHAR(255),
        ipAddress NVARCHAR(50),
        port INT,
        protocol NVARCHAR(50),
        connectionStatus NVARCHAR(20) DEFAULT 'disconnected',
        parameterMapping NVARCHAR(MAX), -- JSON array
        isActive BIT DEFAULT 1,
        createdAt DATETIME DEFAULT GETDATE(),
        updatedAt DATETIME DEFAULT GETDATE()
    );
END
GO

-- =============================================
-- Analyzer Parameters Table
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'analyzer_parameters')
BEGIN
    CREATE TABLE analyzer_parameters (
        id NVARCHAR(50) PRIMARY KEY,
        analyzerId NVARCHAR(50) FOREIGN KEY REFERENCES analyzers(id),
        analyzerParamCode NVARCHAR(50),
        testId NVARCHAR(50) FOREIGN KEY REFERENCES tests(id),
        testName NVARCHAR(255),
        createdAt DATETIME DEFAULT GETDATE()
    );
    
    CREATE INDEX idx_analyzer_parameters_analyzerId ON analyzer_parameters(analyzerId);
END
GO

-- =============================================
-- Visit Code Counter Table (for unique visit codes)
-- =============================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'visit_code_counter')
BEGIN
    CREATE TABLE visit_code_counter (
        id INT PRIMARY KEY DEFAULT 1,
        currentCode INT DEFAULT 0,
        lastUpdated DATETIME DEFAULT GETDATE()
    );
    
    INSERT INTO visit_code_counter (id, currentCode) VALUES (1, 0);
END
GO

-- =============================================
-- Create Stored Procedures
-- =============================================

-- Generate unique visit code
GO
CREATE OR ALTER PROCEDURE sp_GenerateVisitCode
AS
BEGIN
    DECLARE @newCode INT;
    DECLARE @visitCode NVARCHAR(20);
    DECLARE @dateStr NVARCHAR(8);
    DECLARE @randomStr NVARCHAR(3);
    
    -- Increment counter
    UPDATE visit_code_counter 
    SET currentCode = currentCode + 1, lastUpdated = GETDATE()
    WHERE id = 1;
    
    SELECT @newCode = currentCode FROM visit_code_counter WHERE id = 1;
    
    -- Format: V-YYYYMMDD-XXXX (where XXXX is auto-increment)
    SET @dateStr = FORMAT(GETDATE(), 'yyyyMMdd');
    SET @visitCode = 'V-' + @dateStr + '-' + RIGHT('0000' + CAST(@newCode AS NVARCHAR(10)), 4);
    
    SELECT @visitCode AS visitCode;
END
GO

-- Get connection status
GO
CREATE OR ALTER PROCEDURE sp_CheckConnection
AS
BEGIN
    SELECT 'connected' AS status, GETDATE() AS serverTime;
END
GO

-- =============================================
-- Insert Default Categories
-- =============================================
IF NOT EXISTS (SELECT * FROM categories)
BEGIN
    INSERT INTO categories (id, name, color) VALUES
    ('cat-1', 'Hematology', '#3b82f6'),
    ('cat-2', 'Clinical Chemistry', '#10b981'),
    ('cat-3', 'Microbiology & Culture', '#f59e0b'),
    ('cat-4', 'Urinalysis', '#8b5cf6'),
    ('cat-5', 'Serology & Immunology', '#ef4444'),
    ('cat-6', 'Coagulation', '#ec4899'),
    ('cat-7', 'Thyroid Function', '#06b6d4'),
    ('cat-8', 'Liver Function', '#84cc16'),
    ('cat-9', 'Lipid Profile', '#f97316'),
    ('cat-10', 'Stool Analysis', '#6b7280'),
    ('cat-11', 'Semen Analysis', '#14b8a6'),
    ('cat-12', 'Renal Function', '#a855f7'),
    ('cat-13', 'Diabetes & HbA1c', '#f43f5e'),
    ('cat-14', 'Hormones', '#0ea5e9'),
    ('cat-15', 'Tumor Markers', '#dc2626'),
    ('cat-16', 'Electrolytes', '#65a30d'),
    ('cat-17', 'Blood Bank', '#b91c1c'),
    ('cat-18', 'Parasitology', '#ca8a04');
END
GO

-- =============================================
-- Create Default Admin User
-- =============================================
IF NOT EXISTS (SELECT * FROM users WHERE username = 'admin')
BEGIN
    INSERT INTO users (id, username, password, fullName, role, permissions)
    VALUES (
        'user-admin',
        'admin',
        'admin123', -- In production, use proper password hashing
        'Administrator',
        'admin',
        '{"dataEntry":true,"printing":true,"financialReports":true,"fullAdmin":true}'
    );
END
GO

PRINT 'LabHarmony database created successfully!';
PRINT 'Default categories inserted.';
PRINT 'Default admin user created (username: admin, password: admin123)';
GO