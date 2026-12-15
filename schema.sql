CREATE DATABASE IF NOT EXISTS medcore_lims;
USE medcore_lims;

-- 1. Users Table (Supports Patient, Technician, and Admin roles)
CREATE TABLE IF NOT EXISTS users (
    user_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(120) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'PATIENT'
);

-- 2. Diagnostic Lab Tests Catalog
CREATE TABLE IF NOT EXISTS lab_tests (
    test_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    test_code VARCHAR(20) NOT NULL UNIQUE,
    test_name VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    price DOUBLE NOT NULL,
    unit VARCHAR(20) NOT NULL,
    min_normal DOUBLE NOT NULL,
    max_normal DOUBLE NOT NULL
);

-- 3. Patient Test Bookings & Results
CREATE TABLE IF NOT EXISTS bookings (
    booking_id BIGINT AUTO_INCREMENT PRIMARY KEY,
    patient_name VARCHAR(100) NOT NULL,
    test_id BIGINT NOT NULL,
    booking_date VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'PENDING',
    observed_value DOUBLE NULL,
    flag_status VARCHAR(20) DEFAULT 'PENDING',
    FOREIGN KEY (test_id) REFERENCES lab_tests(test_id)
);

-- Seed Sample Diagnostic Tests
INSERT INTO lab_tests (test_code, test_name, category, price, unit, min_normal, max_normal) VALUES
('CBC-01', 'Hemoglobin (Hb)', 'Hematology', 350.0, 'g/dL', 13.0, 17.0),
('BIO-02', 'Fasting Blood Glucose', 'Biochemistry', 200.0, 'mg/dL', 70.0, 100.0),
('BIO-05', 'Serum Creatinine', 'Renal', 400.0, 'mg/dL', 0.7, 1.3);

-- Seed Demo Accounts (Default password for all 3 accounts: 1234)
INSERT INTO users (full_name, email, password, role) VALUES
('Rahul Sharma', 'patient@test.com', SHA2('1234', 256), 'PATIENT'),
('Dr. Ananya Verma', 'tech@test.com', SHA2('1234', 256), 'TECHNICIAN'),
('Lab Director', 'admin@test.com', SHA2('1234', 256), 'ADMIN');