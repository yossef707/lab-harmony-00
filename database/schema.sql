-- Lab Harmony Database Schema
-- Execute this in SQL Server Management Studio

-- Create Database
CREATE DATABASE LabHarmony;
GO

USE LabHarmony;
GO

-- Users Table
CREATE TABLE Users (
    id NVARCHAR(50) PRIMARY KEY,
    username NVARCHAR(100) NOT NULL UNIQUE,
    password NVARCHAR(255) NOT NULL,
    fullName NVARCHAR(200) NOT NULL,
    role NVARCHAR(50) NOT NULL,
    photo NVARCHAR(MAX) NULL,
    permissions NVARCHAR(MAX) NULL,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Patients Table
CREATE TABLE Patients (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    age INT NOT NULL,
    gender NVARCHAR(10) NOT NULL,
    title NVARCHAR(50) NULL,
    phone NVARCHAR(50) NULL,
    job NVARCHAR(100) NULL,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Doctors Table
CREATE TABLE Doctors (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    specialty NVARCHAR(100) NULL,
    phone NVARCHAR(50) NULL,
    hospital NVARCHAR(200) NULL,
    ticketPrice DECIMAL(18,2) DEFAULT 0,
    commissionPercentage DECIMAL(5,2) DEFAULT 0,
    createdAt DATETIME DEFAULT GETDATE()
);

-- External Labs Table
CREATE TABLE ExternalLabs (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    address NVARCHAR(500) NULL,
    phone NVARCHAR(50) NULL,
    contactPerson NVARCHAR(100) NULL,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Categories Table
CREATE TABLE Categories (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    color NVARCHAR(50) DEFAULT '#3B82F6',
    createdAt DATETIME DEFAULT GETDATE()
);

-- Tests Table
CREATE TABLE Tests (
    id NVARCHAR(50) PRIMARY KEY,
    code NVARCHAR(50) NULL,
    name NVARCHAR(200) NOT NULL,
    nameAr NVARCHAR(200) NULL,
    price DECIMAL(18,2) NOT NULL,
    unit NVARCHAR(50) NULL,
    normalRange NVARCHAR(200) NULL,
    normalMin DECIMAL(18,4) NULL,
    normalMax DECIMAL(18,4) NULL,
    categoryId NVARCHAR(50) NOT NULL,
    isProfile BIT DEFAULT 0,
    profileTests NVARCHAR(MAX) NULL,
    comments NVARCHAR(MAX) NULL,
    resultOptions NVARCHAR(MAX) NULL,
    defaultValue NVARCHAR(MAX) NULL,
    subTestOrder NVARCHAR(MAX) NULL,
    linkedInventoryIds NVARCHAR(MAX) NULL,
    isTitleOnly BIT DEFAULT 0,
    FOREIGN KEY (categoryId) REFERENCES Categories(id)
);

-- Antibiotics Table
CREATE TABLE Antibiotics (
    id NVARCHAR(50) PRIMARY KEY,
    abbr NVARCHAR(20) NOT NULL,
    fullName NVARCHAR(200) NOT NULL,
    category NVARCHAR(50) NULL,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Default Antibiotics Data
INSERT INTO Antibiotics (id, abbr, fullName, category) VALUES
('AB001', 'AMP', 'Ampicillin', 'Penicillins'),
('AB002', 'AMC', 'Amoxicillin-Clavulanate', 'Penicillins'),
('AB003', 'PIP', 'Piperacillin-Tazobactam', 'Penicillins'),
('AB004', 'CTX', 'Cefotaxime', 'Cephalosporins'),
('AB005', 'CRO', 'Ceftriaxone', 'Cephalosporins'),
('AB006', 'CAZ', 'Ceftazidime', 'Cephalosporins'),
('AB007', 'FEP', 'Cefepime', 'Cephalosporins'),
('AB008', 'GEN', 'Gentamicin', 'Aminoglycosides'),
('AB009', 'AMK', 'Amikacin', 'Aminoglycosides'),
('AB010', 'CIP', 'Ciprofloxacin', 'Fluoroquinolones'),
('AB011', 'LVX', 'Levofloxacin', 'Fluoroquinolones'),
('AB012', 'SXT', 'Trimethoprim-Sulfamethoxazole', 'Sulfonamides'),
('AB013', 'NIT', 'Nitrofurantoin', 'Other'),
('AB014', 'VAN', 'Vancomycin', 'Glycopeptides'),
('AB015', 'LIN', 'Linezolid', 'Oxazolidinones'),
('AB016', 'MER', 'Meropenem', 'Carbapenems'),
('AB017', 'IMI', 'Imipenem', 'Carbapenems'),
('AB018', 'AZT', 'Aztreonam', 'Monobactams'),
('AB019', 'CL', 'Chloramphenicol', 'Other'),
('AB020', 'ERY', 'Erythromycin', 'Macrolides'),
('AB021', 'AZI', 'Azithromycin', 'Macrolides'),
('AB022', 'CLI', 'Clindamycin', 'Lincosamides'),
('AB023', 'DOX', 'Doxycycline', 'Tetracyclines'),
('AB024', 'MIN', 'Minocycline', 'Tetracyclines'),
('AB025', 'RIF', 'Rifampin', 'Other'),
('AB026', 'MET', 'Metronidazole', 'Other'),
('AB027', 'NOR', 'Norfloxacin', 'Fluoroquinolones'),
('AB028', 'OFX', 'Ofloxacin', 'Fluoroquinolones'),
('AB029', 'TCY', 'Tetracycline', 'Tetracyclines'),
('AB030', 'TOB', 'Tobramycin', 'Aminoglycosides');

-- Shifts Table
CREATE TABLE Shifts (
    id NVARCHAR(50) PRIMARY KEY,
    type NVARCHAR(20) NOT NULL,
    startTime DATETIME NOT NULL,
    endTime DATETIME NULL,
    isActive BIT DEFAULT 1,
    patientCount INT DEFAULT 0,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Visits Table
CREATE TABLE Visits (
    id NVARCHAR(50) PRIMARY KEY,
    patientId NVARCHAR(50) NOT NULL,
    visitDate DATETIME NOT NULL,
    referringDoctor NVARCHAR(200) NULL,
    referringLab NVARCHAR(200) NULL,
    totalAmount DECIMAL(18,2) DEFAULT 0,
    paid BIT DEFAULT 0,
    status NVARCHAR(50) DEFAULT 'pending',
    queueNumber INT NULL,
    shiftId NVARCHAR(50) NULL,
    shiftType NVARCHAR(20) NULL,
    createdBy NVARCHAR(50) NULL,
    createdByName NVARCHAR(200) NULL,
    paymentMethod NVARCHAR(20) DEFAULT 'cash',
    discount DECIMAL(18,2) DEFAULT 0,
    editReason NVARCHAR(500) NULL,
    FOREIGN KEY (patientId) REFERENCES Patients(id),
    FOREIGN KEY (shiftId) REFERENCES Shifts(id),
    FOREIGN KEY (createdBy) REFERENCES Users(id)
);

-- Requested Tests Table
CREATE TABLE RequestedTests (
    id NVARCHAR(50) PRIMARY KEY,
    visitId NVARCHAR(50) NOT NULL,
    testId NVARCHAR(50) NOT NULL,
    testName NVARCHAR(200) NOT NULL,
    price DECIMAL(18,2) NOT NULL,
    result NVARCHAR(MAX) NULL,
    numericResult DECIMAL(18,4) NULL,
    flag NVARCHAR(20) NULL,
    unit NVARCHAR(50) NULL,
    normalRange NVARCHAR(200) NULL,
    comment NVARCHAR(500) NULL,
    completedAt DATETIME NULL,
    FOREIGN KEY (visitId) REFERENCES Visits(id),
    FOREIGN KEY (testId) REFERENCES Tests(id)
);

-- Culture Results Table
CREATE TABLE CultureResults (
    id NVARCHAR(50) PRIMARY KEY,
    visitId NVARCHAR(50) NOT NULL,
    testId NVARCHAR(50) NOT NULL,
    organism NVARCHAR(500) NULL,
    cultureType NVARCHAR(100) NULL,
    createdAt DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (visitId) REFERENCES Visits(id),
    FOREIGN KEY (testId) REFERENCES Tests(id)
);

-- Sensitivity Results Table
CREATE TABLE SensitivityResults (
    id NVARCHAR(50) PRIMARY KEY,
    cultureResultId NVARCHAR(50) NOT NULL,
    antibioticAbbr NVARCHAR(20) NOT NULL,
    antibioticName NVARCHAR(200) NOT NULL,
    sensitivity NVARCHAR(20) NOT NULL, -- 'Sensitive', 'Moderate', 'Resistant'
    zoneDiameter DECIMAL(5,1) NULL,
    micValue DECIMAL(10,2) NULL,
    FOREIGN KEY (cultureResultId) REFERENCES CultureResults(id)
);

-- Inventory Table
CREATE TABLE Inventory (
    id NVARCHAR(50) PRIMARY KEY,
    name NVARCHAR(200) NOT NULL,
    category NVARCHAR(100) NOT NULL,
    quantity DECIMAL(18,2) DEFAULT 0,
    minQuantity DECIMAL(18,2) DEFAULT 0,
    unit NVARCHAR(50) NULL,
    supplier NVARCHAR(200) NULL,
    lastRestocked DATETIME NULL,
    initialQuantity DECIMAL(18,2) DEFAULT 0,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Inventory Transactions Table
CREATE TABLE InventoryTransactions (
    id NVARCHAR(50) PRIMARY KEY,
    inventoryId NVARCHAR(50) NOT NULL,
    type NVARCHAR(20) NOT NULL, -- 'income', 'outcome'
    amount DECIMAL(18,2) NOT NULL,
    reason NVARCHAR(500) NULL,
    date DATETIME DEFAULT GETDATE(),
    visitId NVARCHAR(50) NULL,
    FOREIGN KEY (inventoryId) REFERENCES Inventory(id),
    FOREIGN KEY (visitId) REFERENCES Visits(id)
);

-- Nursing Services Table
CREATE TABLE NursingServices (
    id NVARCHAR(50) PRIMARY KEY,
    code NVARCHAR(50) NOT NULL,
    name NVARCHAR(200) NOT NULL,
    price DECIMAL(18,2) NOT NULL,
    category NVARCHAR(100) NULL,
    createdAt DATETIME DEFAULT GETDATE()
);

-- Nursing Service Requests Table
CREATE TABLE NursingServiceRequests (
    id NVARCHAR(50) PRIMARY KEY,
    visitId NVARCHAR(50) NOT NULL,
    serviceId NVARCHAR(50) NOT NULL,
    serviceName NVARCHAR(200) NOT NULL,
    price DECIMAL(18,2) NOT NULL,
    completedAt DATETIME NULL,
    FOREIGN KEY (visitId) REFERENCES Visits(id),
    FOREIGN KEY (serviceId) REFERENCES NursingServices(id)
);

-- Settings Table
CREATE TABLE Settings (
    id INT PRIMARY KEY DEFAULT 1,
    labName NVARCHAR(200) DEFAULT 'Lab Harmony',
    labLogo NVARCHAR(MAX) NULL,
    labAddress NVARCHAR(500) NULL,
    labPhone NVARCHAR(50) NULL,
    doctorSignature NVARCHAR(MAX) NULL,
    doctorName NVARCHAR(200) NULL,
    loginWelcomeTitle NVARCHAR(200) NULL,
    loginWelcomeSubtitle NVARCHAR(MAX) NULL,
    loginTagline NVARCHAR(MAX) NULL,
    reportLogoPosition NVARCHAR(20) DEFAULT 'left',
    reportHeaderFontSize INT DEFAULT 28,
    reportLabNameFontSize INT DEFAULT 28,
    reportDoctorPosition NVARCHAR(20) DEFAULT 'right',
    printMode NVARCHAR(20) DEFAULT 'color',
    reportLogoHeight INT DEFAULT 70,
    navMode NVARCHAR(20) DEFAULT 'sidebar',
    homeScreenBackground NVARCHAR(MAX) NULL,
    sqlServer NVARCHAR(200) NULL,
    sqlDatabase NVARCHAR(100) NULL,
    sqlUsername NVARCHAR(100) NULL,
    sqlPassword NVARCHAR(255) NULL,
    backupPath NVARCHAR(500) NULL,
    autoBackup BIT DEFAULT 0,
    userPercentage INT DEFAULT 20,
    doctorPercentage INT DEFAULT 10
);

-- Insert Default Settings
INSERT INTO Settings (id) VALUES (1);

-- Log Table (for deletion tracking)
CREATE TABLE Logs (
    id NVARCHAR(50) PRIMARY KEY,
    type NVARCHAR(50) NOT NULL, -- 'patient', 'visit', 'service', 'user'
    action NVARCHAR(20) NOT NULL, -- 'delete', 'edit'
    itemName NVARCHAR(200) NOT NULL,
    itemId NVARCHAR(50) NOT NULL,
    userId NVARCHAR(50) NOT NULL,
    userName NVARCHAR(200) NOT NULL,
    timestamp DATETIME DEFAULT GETDATE(),
    reason NVARCHAR(500) NULL,
    details NVARCHAR(MAX) NULL,
    FOREIGN KEY (userId) REFERENCES Users(id)
);

-- Doctor Commissions Table
CREATE TABLE DoctorCommissions (
    id NVARCHAR(50) PRIMARY KEY,
    doctorId NVARCHAR(50) NOT NULL,
    visitId NVARCHAR(50) NOT NULL,
    totalAmount DECIMAL(18,2) NOT NULL,
    commissionPercentage DECIMAL(5,2) NOT NULL,
    commissionAmount DECIMAL(18,2) NOT NULL,
    paidAmount DECIMAL(18,2) DEFAULT 0,
    remainingAmount DECIMAL(18,2) NOT NULL,
    status NVARCHAR(20) DEFAULT 'pending', -- 'pending', 'paid', 'partial'
    createdAt DATETIME DEFAULT GETDATE(),
    paidAt DATETIME NULL,
    FOREIGN KEY (doctorId) REFERENCES Doctors(id),
    FOREIGN KEY (visitId) REFERENCES Visits(id)
);

-- User Commissions Table
CREATE TABLE UserCommissions (
    id NVARCHAR(50) PRIMARY KEY,
    userId NVARCHAR(50) NOT NULL,
    visitId NVARCHAR(50) NOT NULL,
    totalAmount DECIMAL(18,2) NOT NULL,
    commissionPercentage DECIMAL(5,2) NOT NULL,
    commissionAmount DECIMAL(18,2) NOT NULL,
    paidAmount DECIMAL(18,2) DEFAULT 0,
    remainingAmount DECIMAL(18,2) NOT NULL,
    status NVARCHAR(20) DEFAULT 'pending',
    createdAt DATETIME DEFAULT GETDATE(),
    paidAt DATETIME NULL,
    FOREIGN KEY (userId) REFERENCES Users(id),
    FOREIGN KEY (visitId) REFERENCES Visits(id)
);

-- CBC Results Table
CREATE TABLE CBCResults (
    id NVARCHAR(50) PRIMARY KEY,
    visitId NVARCHAR(50) NOT NULL,
    testId NVARCHAR(50) NOT NULL,
    createdAt DATETIME DEFAULT GETDATE(),
    protocol NVARCHAR(50) NULL,
    deviceId NVARCHAR(50) NULL,
    deviceName NVARCHAR(200) NULL,
    sampleId NVARCHAR(100) NULL,
    queueNumber INT NULL,
    shiftId NVARCHAR(50) NULL,
    patientId NVARCHAR(50) NULL,
    patientName NVARCHAR(200) NULL,
    parameters NVARCHAR(MAX) NULL, -- JSON data for CBC parameters
    raw NVARCHAR(MAX) NULL,
    printHistogram BIT DEFAULT 1,
    FOREIGN KEY (visitId) REFERENCES Visits(id),
    FOREIGN KEY (testId) REFERENCES Tests(id),
    FOREIGN KEY (patientId) REFERENCES Patients(id)
);

-- Create Indexes for Performance
CREATE INDEX IX_Visits_PatientId ON Visits(patientId);
CREATE INDEX IX_Visits_Date ON Visits(visitDate);
CREATE INDEX IX_Visits_Doctor ON Visits(referringDoctor);
CREATE INDEX IX_Visits_Status ON Visits(status);
CREATE INDEX IX_RequestedTests_VisitId ON RequestedTests(visitId);
CREATE INDEX IX_SensitivityResults_CultureId ON SensitivityResults(cultureResultId);
CREATE INDEX IX_Logs_Timestamp ON Logs(timestamp);
CREATE INDEX IX_DoctorCommissions_DoctorId ON DoctorCommissions(doctorId);

-- Stored Procedures

-- Create or Update Patient
CREATE PROCEDURE sp_SavePatient
    @id NVARCHAR(50),
    @name NVARCHAR(200),
    @age INT,
    @gender NVARCHAR(10),
    @title NVARCHAR(50) = NULL,
    @phone NVARCHAR(50) = NULL,
    @job NVARCHAR(100) = NULL
AS
BEGIN
    IF EXISTS (SELECT 1 FROM Patients WHERE id = @id)
        UPDATE Patients SET name = @name, age = @age, gender = @gender, 
               title = @title, phone = @phone, job = @job
        WHERE id = @id;
    ELSE
        INSERT INTO Patients (id, name, age, gender, title, phone, job, createdAt)
        VALUES (@id, @name, @age, @gender, @title, @phone, @job, GETDATE());
END
GO

-- Create Visit
CREATE PROCEDURE sp_CreateVisit
    @id NVARCHAR(50),
    @patientId NVARCHAR(50),
    @visitDate DATETIME,
    @referringDoctor NVARCHAR(200) = NULL,
    @totalAmount DECIMAL(18,2) = 0,
    @queueNumber INT = NULL,
    @shiftId NVARCHAR(50) = NULL,
    @shiftType NVARCHAR(20) = NULL,
    @createdBy NVARCHAR(50) = NULL,
    @createdByName NVARCHAR(200) = NULL,
    @paymentMethod NVARCHAR(20) = 'cash'
AS
BEGIN
    INSERT INTO Visits (id, patientId, visitDate, referringDoctor, totalAmount, 
                        queueNumber, shiftId, shiftType, createdBy, createdByName, paymentMethod)
    VALUES (@id, @patientId, @visitDate, @referringDoctor, @totalAmount, 
            @queueNumber, @shiftId, @shiftType, @createdBy, @createdByName, @paymentMethod);
END
GO

-- Get All Visits with Patient Info
CREATE PROCEDURE sp_GetVisitsWithPatient
    @dateFrom DATETIME = NULL,
    @dateTo DATETIME = NULL,
    @patientId NVARCHAR(50) = NULL
AS
BEGIN
    SELECT v.*, p.name as patientName, p.age, p.gender, p.phone
    FROM Visits v
    LEFT JOIN Patients p ON v.patientId = p.id
    WHERE (@dateFrom IS NULL OR v.visitDate >= @dateFrom)
      AND (@dateTo IS NULL OR v.visitDate <= @dateTo)
      AND (@patientId IS NULL OR v.patientId = @patientId)
    ORDER BY v.visitDate DESC;
END
GO

-- Get Doctor Commission Report
CREATE PROCEDURE sp_GetDoctorCommissionReport
    @doctorId NVARCHAR(50) = NULL,
    @dateFrom DATETIME = NULL,
    @dateTo DATETIME = NULL
AS
BEGIN
    SELECT d.id as doctorId, d.name as doctorName,
           COUNT(v.id) as totalVisits,
           SUM(v.totalAmount - ISNULL(v.discount, 0)) as totalAmount,
           d.commissionPercentage,
           SUM((v.totalAmount - ISNULL(v.discount, 0)) * d.commissionPercentage / 100) as totalCommission,
           ISNULL(SUM(dc.paidAmount), 0) as paidAmount,
           SUM((v.totalAmount - ISNULL(v.discount, 0)) * d.commissionPercentage / 100) - ISNULL(SUM(dc.paidAmount), 0) as remainingAmount
    FROM Doctors d
    LEFT JOIN Visits v ON v.referringDoctor = d.name
    LEFT JOIN DoctorCommissions dc ON dc.doctorId = d.id AND dc.visitId = v.id
    WHERE (@doctorId IS NULL OR d.id = @doctorId)
      AND (@dateFrom IS NULL OR v.visitDate >= @dateFrom)
      AND (@dateTo IS NULL OR v.visitDate <= @dateTo)
    GROUP BY d.id, d.name, d.commissionPercentage;
END
GO

PRINT 'Database schema created successfully!';
PRINT 'Tables: Users, Patients, Doctors, Categories, Tests, Antibiotics, Visits, RequestedTests, CultureResults, SensitivityResults, Inventory, Settings, Logs, DoctorCommissions, UserCommissions, CBCResults';
PRINT 'Stored Procedures: sp_SavePatient, sp_CreateVisit, sp_GetVisitsWithPatient, sp_GetDoctorCommissionReport';
GO