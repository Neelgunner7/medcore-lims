# MedCore LIMS — Full-Stack Diagnostic Lab & Patient Portal

**Developed by Arkaprabha Bhaumik** | B.Tech Computer Science & Engineering

A full-stack Laboratory Information Management System (LIMS) built with **Java 17 (Spring Boot)**, **React.js**, **HTML5/CSS3**, and **MySQL**. Supports role-based access control for **Patients**, **Lab Technicians**, and **Administrators**, featuring self-registration, SHA-256 credential hashing, automated clinical threshold evaluation, and printable PDF reports.

---

## Tech Stack
* **Frontend:** React.js (Vite), HTML5, CSS3, Axios
* **Backend:** Java 17, Spring Boot 3, Spring Data JPA (Hibernate)
* **Database:** MySQL 8.0
* **Security:** SHA-256 Password Hashing, Role-Based Access Control (RBAC), CORS Policy

---

## Core Features
* **Patient Portal:** Self-registration with email/password, diagnostic test booking, isolated personal report history, and browser-native `@media print` PDF report generation.
* **Technician Workbench:** Live result entry queue that automatically evaluates observed values against biological reference ranges and flags results as `NORMAL` or `ABNORMAL`.
* **Admin Dashboard:** Dynamic diagnostic test catalog management and lab-wide booking oversight.

---

## REST API Endpoints
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/register` | Public | Register a new patient account |
| `POST` | `/api/login` | Public | Authenticate user with SHA-256 verification |
| `GET` | `/api/tests` | Public | Fetch all available diagnostic lab tests |
| `POST` | `/api/tests` | Admin | Add a new diagnostic test to the catalog |
| `GET` | `/api/bookings` | Authenticated | Fetch patient-specific or all lab bookings |
| `POST` | `/api/bookings` | Patient | Create a new diagnostic test booking |
| `PUT` | `/api/bookings/{id}/result` | Technician | Submit test result & auto-evaluate flag status |

---

## Local Setup Instructions

1. **Database Setup:**
   * Open MySQL Workbench and execute `schema.sql` to create the `medcore_lims` database, tables, and demo accounts.
2. **Backend Setup (`lims/`):**
   * Open the `lims` folder in IntelliJ IDEA.
   * Update your MySQL username and password in `lims/src/main/resources/application.properties`.
   * Run `LimsApplication.java` (starts on `http://localhost:8080`).
3. **Frontend Setup (`frontend/`):**
   * Open a terminal inside `frontend/` and run:
     ```bash
     npm install
     npm run dev
     ```
   * Open `http://localhost:5173` in your browser.