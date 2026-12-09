package com.hospital.opd.config;

import com.hospital.opd.entity.*;
import com.hospital.opd.repository.AppointmentRepository;
import com.hospital.opd.repository.ConsultationRepository;
import com.hospital.opd.repository.DoctorRepository;
import com.hospital.opd.repository.PatientRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.List;

@Component
@ConditionalOnProperty(name = "app.seed.enabled", havingValue = "true")
public class DataSeeder implements CommandLineRunner {

    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;

    public DataSeeder(
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            ConsultationRepository consultationRepository) {
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (doctorRepository.count() > 0 || patientRepository.count() > 0) {
            return;
        }

        List<Doctor> doctors = doctorRepository.saveAll(Arrays.asList(
                new Doctor("Dr. Aarav Mehta", "General Medicine", "9876501001"),
                new Doctor("Dr. Priya Nair", "Cardiology", "9876501002"),
                new Doctor("Dr. Rohan Kulkarni", "Orthopedics", "9876501003"),
                new Doctor("Dr. Sneha Iyer", "Pediatrics", "9876501004"),
                new Doctor("Dr. Vikram Shah", "Dermatology", "9876501005")
        ));

        List<Patient> patients = patientRepository.saveAll(Arrays.asList(
                new Patient("Ananya Sharma", "Female", 29, "9820112233"),
                new Patient("Rajesh Patel", "Male", 54, "9820112244"),
                new Patient("Meera Deshmukh", "Female", 41, "9820112255"),
                new Patient("Karan Verma", "Male", 33, "9820112266"),
                new Patient("Neha Joshi", "Female", 24, "9820112277")
        ));

        LocalDate today = LocalDate.now();

        Appointment completedAppt = new Appointment(
                patients.get(0),
                doctors.get(0),
                today,
                LocalTime.of(9, 30),
                "Persistent mild fever and sore throat"
        );
        completedAppt.setStatus(AppointmentStatus.COMPLETED);

        Appointment scheduledAppt1 = new Appointment(
                patients.get(1),
                doctors.get(1),
                today,
                LocalTime.of(10, 30),
                "Routine blood pressure follow-up"
        );

        Appointment scheduledAppt2 = new Appointment(
                patients.get(2),
                doctors.get(2),
                today,
                LocalTime.of(11, 0),
                "Right knee joint stiffness"
        );

        Appointment cancelledAppt = new Appointment(
                patients.get(3),
                doctors.get(4),
                today,
                LocalTime.of(14, 0),
                "Skin rash checkup"
        );
        cancelledAppt.setStatus(AppointmentStatus.CANCELLED);

        List<Appointment> savedAppointments = appointmentRepository.saveAll(
                Arrays.asList(completedAppt, scheduledAppt1, scheduledAppt2, cancelledAppt)
        );

        Consultation sampleConsultation = new Consultation(
                savedAppointments.get(0),
                patients.get(0),
                doctors.get(0),
                "118/78 mmHg",
                "100.2 °F",
                "Acute Viral Pharyngitis",
                "Advised warm saline gargles, hydration, and paracetamol 500mg SOS for 3 days."
        );
        consultationRepository.save(sampleConsultation);
    }
}
