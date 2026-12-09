USE opd_management;

-- Note: The Spring Boot DataSeeder automatically inserts sample data on first run
-- if the tables are empty. You can also run this script manually if needed.

INSERT INTO doctors (name, specialization, phone) VALUES
('Dr. Aarav Mehta', 'General Medicine', '9876501001'),
('Dr. Priya Nair', 'Cardiology', '9876501002'),
('Dr. Rohan Kulkarni', 'Orthopedics', '9876501003'),
('Dr. Sneha Iyer', 'Pediatrics', '9876501004'),
('Dr. Vikram Shah', 'Dermatology', '9876501005');

INSERT INTO patients (name, gender, age, phone) VALUES
('Ananya Sharma', 'Female', 29, '9820112233'),
('Rajesh Patel', 'Male', 54, '9820112244'),
('Meera Deshmukh', 'Female', 41, '9820112255'),
('Karan Verma', 'Male', 33, '9820112266'),
('Neha Joshi', 'Female', 24, '9820112277');

INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, status, reason) VALUES
(1, 1, CURDATE(), '09:30:00', 'COMPLETED', 'Persistent mild fever and sore throat'),
(2, 2, CURDATE(), '10:30:00', 'SCHEDULED', 'Routine blood pressure follow-up'),
(3, 3, CURDATE(), '11:00:00', 'SCHEDULED', 'Right knee joint stiffness'),
(4, 5, CURDATE(), '14:00:00', 'CANCELLED', 'Skin rash checkup');

INSERT INTO consultations (appointment_id, patient_id, doctor_id, blood_pressure, temperature, diagnosis, notes) VALUES
(1, 1, 1, '118/78 mmHg', '100.2 °F', 'Acute Viral Pharyngitis', 'Advised warm saline gargles, hydration, and paracetamol 500mg SOS for 3 days.');
