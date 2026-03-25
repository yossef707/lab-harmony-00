-- Lab Harmony Database Schema
-- SQL Server Compatible

-- Create Database
CREATE DATABASE lab_harmony;
GO

USE lab_harmony;
GO

-- Patients Table
CREATE TABLE patients (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    age INT NOT NULL,
    gender NVARCHAR(10) NOT NULL,
    title NVARCHAR(100),
    phone NVARCHAR(50),
    job NVARCHAR(100),
    createdAt DATETIME NOT NULL
);

-- Visits Table
CREATE TABLE visits (
    id NVARCHAR(50) PRIMARY KEY,
    patientId NVARCHAR(50) NOT NULL FOREIGN KEY REFERENCES patients(id),
    visitDate DATETIME NOT NULL,
    referringDoctor NVARCHAR(200),
    referringLab NVARCHAR(200),
    totalAmount DECIMAL(18,2) DEFAULT 0,
    paid BIT DEFAULT 0,
    status NVARCHAR(20) DEFAULT 'pending',
    queueNumber INT,
    shiftId NVARCHAR(50),
    shiftType NVARCHAR(20),
    createdBy NVARCHAR(50),
    createdByName NVARCHAR(200),
    paymentMethod NVARCHAR(20) DEFAULT 'cash',
    discount DECIMAL(18,2) DEFAULT 0
);

-- Visit Tests Table (for tests within a visit)
CREATE TABLE visit_tests (
    id NVARCHAR(50) PRIMARY KEY,
    visitId NVARCHAR(50) NOT NULL FOREIGN KEY REFERENCES visits(id),
    testId NVARCHAR(50) NOT NULL,
    testName NVARCHAR(200) NOT NULL,
    price DECIMAL(18,2) DEFAULT 0,
    result NVARCHAR(MAX),
    flag NVARCHAR(20),
    unit NVARCHAR(50),
    normalRange NVARCHAR(100),
    comment NVARCHAR(MAX),
    completedAt DATETIME,
    cultureSensitivity NVARCHAR(MAX) -- JSON data for C&S
);

-- Test Categories Table
CREATE TABLE categories (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    color NVARCHAR(20) DEFAULT '#3b82f6'
);

-- Tests Table
CREATE TABLE tests (
    id NVARCHAR(50) PRIMARY KEY,
    code NVARCHAR(50),
    name NVARCHAR(200) NOT NULL,
    price DECIMAL(18,2) DEFAULT 0,
    unit NVARCHAR(50),
    normalRange NVARCHAR(100),
    normalMin DECIMAL(18,4),
    normalMax DECIMAL(18,4),
    categoryId NVARCHAR(50) FOREIGN KEY REFERENCES categories(id),
    isProfile BIT DEFAULT 0,
    profileTests NVARCHAR(MAX), -- JSON array of test IDs
    comments NVARCHAR(MAX), -- JSON array
    resultOptions NVARCHAR(MAX), -- JSON array
    defaultValue NVARCHAR(200),
    isTitleOnly BIT DEFAULT 0,
    linkedInventoryIds NVARCHAR(MAX), -- JSON array
    antibiotics NVARCHAR(MAX), -- JSON array
    isiValue DECIMAL(10,4),
    controlPT DECIMAL(10,4),
    hbPercentMultiplier DECIMAL(10,4)
);

-- Doctors Table
CREATE TABLE doctors (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    specialty NVARCHAR(200),
    phone NVARCHAR(50),
    hospital NVARCHAR(200),
    ticketPrice DECIMAL(18,2) DEFAULT 0,
    commissionPercentage DECIMAL(5,2) DEFAULT 0
);

-- External Labs Table
CREATE TABLE labs (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    address NVARCHAR(500),
    phone NVARCHAR(50),
    contactPerson NVARCHAR(200)
);

-- Inventory Table
CREATE TABLE inventory (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    category NVARCHAR(100),
    quantity INT DEFAULT 0,
    minQuantity INT DEFAULT 0,
    unit NVARCHAR(20),
    supplier NVARCHAR(200),
    lastRestocked DATETIME,
    initialQuantity INT DEFAULT 0
);

-- Inventory Transactions Table
CREATE TABLE inventory_transactions (
    id NVARCHAR(50) PRIMARY KEY,
    inventoryId NVARCHAR(50) NOT NULL FOREIGN KEY REFERENCES inventory(id),
    type NVARCHAR(20) NOT NULL, -- 'income' or 'outcome'
    amount INT NOT NULL,
    reason NVARCHAR(500),
    date DATETIME NOT NULL,
    visitId NVARCHAR(50)
);

-- Users Table
CREATE TABLE users (
    id NVARCHAR(50) PRIMARY KEY,
    username NVARCHAR(100) UNIQUE NOT NULL,
    password NVARCHAR(255) NOT NULL,
    fullName NVARCHAR(200) NOT NULL,
    role NVARCHAR(50) NOT NULL,
    photo NVARCHAR(MAX),
    permissions NVARCHAR(MAX) -- JSON object
);

-- Settings Table
CREATE TABLE settings (
    id INT IDENTITY(1,1) PRIMARY KEY,
    labName NVARCHAR(200),
    labLogo NVARCHAR(MAX),
    labAddress NVARCHAR(500),
    labPhone NVARCHAR(50),
    doctorSignature NVARCHAR(MAX),
    doctorName NVARCHAR(200),
    reportLogoPosition NVARCHAR(20) DEFAULT 'left',
    reportHeaderFontSize INT DEFAULT 28,
    reportLabNameFontSize INT DEFAULT 28,
    reportDoctorPosition NVARCHAR(20) DEFAULT 'right',
    printMode NVARCHAR(20) DEFAULT 'color',
    reportLogoHeight INT DEFAULT 70,
    navMode NVARCHAR(20) DEFAULT 'sidebar'
);

-- Logs Table (for deletion and edit tracking)
CREATE TABLE logs (
    id NVARCHAR(50) PRIMARY KEY,
    type NVARCHAR(50) NOT NULL, -- patient, visit, service, user
    action NVARCHAR(50) NOT NULL, -- delete, edit
    itemName NVARCHAR(200) NOT NULL,
    itemId NVARCHAR(50),
    userId NVARCHAR(50) NOT NULL,
    userName NVARCHAR(200) NOT NULL,
    timestamp DATETIME NOT NULL,
    reason NVARCHAR(MAX),
    details NVARCHAR(MAX),
    amount DECIMAL(18,2),
    affectedIncome BIT DEFAULT 0
);

-- Shifts Table
CREATE TABLE shifts (
    id NVARCHAR(50) PRIMARY KEY,
    type NVARCHAR(20) NOT NULL, -- morning, evening
    startTime DATETIME NOT NULL,
    endTime DATETIME,
    isActive BIT DEFAULT 1,
    patientCount INT DEFAULT 0
);

-- Nursing Services Table
CREATE TABLE nursing_services (
    id NVARCHAR(50) PRIMARY KEY,
    code NVARCHAR(50),
    name NVARCHAR(200) NOT NULL,
    price DECIMAL(18,2) DEFAULT 0,
    category NVARCHAR(100)
);

-- Create Indexes for Performance
CREATE INDEX idx_patients_name ON patients(name);
CREATE INDEX idx_visits_patientId ON visits(patientId);
CREATE INDEX idx_visits_date ON visits(visitDate);
CREATE INDEX idx_visits_status ON visits(status);
CREATE INDEX idx_visit_tests_visitId ON visit_tests(visitId);
CREATE INDEX idx_tests_categoryId ON tests(categoryId);
CREATE INDEX idx_logs_timestamp ON logs(timestamp DESC);

-- Insert Default Admin User
INSERT INTO users (id, username, password, fullName, role, permissions)
VALUES (
    'user-admin',
    'admin',
    '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', -- password: 'password'
    'Administrator',
    'admin',
    '{"dataEntry":true,"printing":true,"financialReports":true,"fullAdmin":true}'
);

-- Insert Default Categories
INSERT INTO categories (id, name, color) VALUES
('cat-1', 'CBC', '#3b82f6'),
('cat-2', 'Chemistry', '#10b981'),
('cat-3', 'Hormones', '#8b5cf6'),
('cat-4', 'Serology', '#f59e0b'),
('cat-5', 'Immunology', '#ef4444'),
('cat-6', 'Coagulation', '#06b6d4'),
('cat-7', 'Urinalysis', '#84cc16'),
('cat-8', 'Stool Analysis', '#a855f7'),
('cat-9', 'Parasitology', '#ec4899'),
('cat-10', 'Microbiology', '#14b8a6'),
('cat-11', 'Semen Analysis', '#6366f1');

GO