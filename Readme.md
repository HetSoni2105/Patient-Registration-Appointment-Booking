# OPD Management System (Outpatient Department)

A complete, demo-ready Outpatient Department (OPD) Management System built with **Java Spring Boot**, **Spring Data JPA / Hibernate**, **MySQL**, **Angular**, and **Bootstrap 5**.

---

## 1. Technology Stack

- **Backend:** Java 11, Spring Boot 2.7.18, Spring Web, Spring Data JPA (Hibernate), Bean Validation
- **Frontend:** Angular 19 (Standalone Components), Reactive & Template-driven Forms, Bootstrap 5, Bootstrap Icons
- **Database:** MySQL 8 (`opd_management`)
- **Architecture:** `Controller → Service → Repository → Entity` with DTOs and centralized `@RestControllerAdvice` exception handling

---

## 2. Project Structure

```text
Full Stack Tasks/
├── backend/
│   ├── mvnw.cmd / mvnw                 # Maven Wrapper (no global Maven install required)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/hospital/opd/
│       │   ├── config/                 # WebConfig (CORS) & DataSeeder
│       │   ├── controller/             # REST Controllers
│       │   ├── dto/                    # Request & Response DTOs
│       │   ├── entity/                 # JPA Entities (Patient, Doctor, Appointment, Consultation)
│       │   ├── exception/              # Custom exceptions & GlobalExceptionHandler
│       │   ├── repository/             # Spring Data JPA Repositories
│       │   └── service/                # Business Logic Services
│       └── test/                       # End-to-end integration test (OpdWorkflowIntegrationTest)
├── frontend/
│   ├── proxy.conf.json                 # Proxies /api/* to http://localhost:8080
│   └── src/app/
│       ├── components/                 # Dashboard, Patient, Appointment, Consultation screens
│       ├── models/                     # TypeScript interfaces
│       └── services/                   # OpdApiService & ToastService
├── database/
│   ├── schema.sql                      # MySQL schema for opd_management
│   └── sample-data.sql                 # Sample seed data
└── Readme.md
```

---

## 3. Core Modules & Features

1. **Dashboard Overview (`/dashboard`)**
   - Summary cards: **Total Patients**, **Today's Appointments**, **Completed Consultations**, **Pending Appointments**
   - Live Today's Appointments table with direct **Consult** action

2. **Patient Registration & Directory (`/patients/register`, `/patients`)**
   - Register new patient (Name, Gender, Age, Phone Number)
   - Validation and duplicate phone number protection
   - Search patients by name or phone number
   - Edit and delete patient records (with confirmation dialog and referential protection)

3. **Appointment Booking & Queue (`/appointments/book`, `/appointments`)**
   - Book appointment by selecting an existing patient, doctor, date, time (plus quick time slots), and optional visit reason
   - Prevents duplicate appointments for the same doctor at the same date & time (`409 Conflict`)
   - View Today's Appointments or All Appointments, filter by status (`SCHEDULED`, `COMPLETED`, `CANCELLED`), and cancel appointments

4. **Doctor Consultation & History (`/consultations/new`, `/consultations/history`)**
   - Select a scheduled appointment, view patient summary and prior completed consultations
   - Enter vitals (**Blood Pressure** and **Temperature**), **Diagnosis**, and **Consultation Notes**
   - Saving a consultation automatically transitions the appointment status to `COMPLETED`
   - View full consultation history filtered by patient

---

## 4. Setup & Run Instructions

### Step 1: MySQL Database Setup

Ensure MySQL 8 is running on `localhost:3306`.

Option A — **Automatic Database Creation (Recommended):**
The backend JDBC URL includes `createDatabaseIfNotExist=true` and `spring.jpa.hibernate.ddl-auto=update`, and `DataSeeder` automatically populates sample doctors, patients, appointments, and a sample consultation when tables are empty.

Option B — **Manual SQL Setup:**
Run the SQL scripts in order:
```sql
SOURCE database/schema.sql;
SOURCE database/sample-data.sql;
```

Configure your MySQL username/password in [`backend/src/main/resources/application.properties`](backend/src/main/resources/application.properties) or pass environment variables `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`:
```properties
spring.datasource.url=${DB_URL:jdbc:mysql://localhost:3306/opd_management?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true}
spring.datasource.username=${DB_USERNAME:opd_user}
spring.datasource.password=${DB_PASSWORD:}
```

### Step 2: Run the Spring Boot Backend

From the `backend/` folder:

```powershell
cd backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
.\mvnw.cmd spring-boot:run
```

Backend starts on **`http://localhost:8080`**.

To run the automated backend integration tests (uses H2 in-memory MySQL-mode database):
```powershell
cd backend
.\mvnw.cmd test
```

### Step 3: Run the Angular Frontend

From the `frontend/` folder:

```powershell
cd frontend
npm install
npm start
```

Open **`http://localhost:4200`** in your browser.  
The Angular dev server uses `proxy.conf.json` to forward `/api/*` requests to `http://localhost:8080`.

---

## 5. REST API Documentation

### Dashboard
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/summary` | Returns summary counts and today's appointments list |

### Patients
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/patients` | List all patients (optional `?search=` by name or phone) |
| `GET` | `/api/patients/{id}` | Get patient by ID |
| `POST` | `/api/patients` | Register a new patient (`name`, `gender`, `age`, `phone`) |
| `PUT` | `/api/patients/{id}` | Update patient details |
| `DELETE` | `/api/patients/{id}` | Delete a patient (blocked if appointments/consultations exist) |

### Doctors
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/doctors` | List all doctors |
| `POST` | `/api/doctors` | Add a new doctor (`name`, `specialization`, `phone`) |

### Appointments
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/appointments` | List appointments (optional `?date=YYYY-MM-DD`, `?status=SCHEDULED\|COMPLETED\|CANCELLED`) |
| `GET` | `/api/appointments/today` | List today's appointments ordered by time |
| `GET` | `/api/appointments/{id}` | Get appointment details |
| `POST` | `/api/appointments` | Book an appointment (`patientId`, `doctorId`, `appointmentDate`, `appointmentTime`, `reason`) |
| `PATCH` | `/api/appointments/{id}/status` | Update appointment status (`{ "status": "CANCELLED" }`) |
| `DELETE` | `/api/appointments/{id}` | Cancel an appointment |

### Consultations
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/consultations` | List all completed consultations |
| `GET` | `/api/consultations/patient/{patientId}` | View completed consultations for a specific patient |
| `GET` | `/api/consultations/appointment/{appointmentId}` | View consultation for a specific appointment |
| `POST` | `/api/consultations` | Save consultation (`appointmentId`, `bloodPressure`, `temperature`, `diagnosis`, `notes`) and mark appointment `COMPLETED` |

---

## 6. Demo Workflow Checklist

1. Open **Patient Registration** and add a new patient.
2. Open **Patient List** and verify the newly registered patient appears.
3. Use the search bar to search by the patient's name or phone number.
4. Click **Book** (or open **Appointment Booking**), select the patient, choose a doctor, date (today), and time slot, and confirm.
5. Verify duplicate booking prevention by attempting to book the same doctor at the same date and time.
6. Open **Appointment List** (or **Dashboard**) and see the appointment in **Today's Appointments** with status `SCHEDULED`.
7. Click **Consult** on the appointment row.
8. Enter **Blood Pressure** (e.g., `120/80 mmHg`) and **Temperature** (e.g., `98.6 °F`).
9. Enter **Diagnosis** and **Consultation Notes**.
10. Click **Save & Mark Completed**.
11. Open **Consultation History** for that patient and verify the saved vitals, diagnosis, and notes are persisted.
