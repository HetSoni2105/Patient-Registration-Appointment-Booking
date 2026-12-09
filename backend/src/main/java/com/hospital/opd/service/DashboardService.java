package com.hospital.opd.service;

import com.hospital.opd.dto.AppointmentResponseDTO;
import com.hospital.opd.dto.DashboardSummaryDTO;
import com.hospital.opd.entity.AppointmentStatus;
import com.hospital.opd.repository.AppointmentRepository;
import com.hospital.opd.repository.ConsultationRepository;
import com.hospital.opd.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class DashboardService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;
    private final AppointmentService appointmentService;

    public DashboardService(
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            ConsultationRepository consultationRepository,
            AppointmentService appointmentService) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
        this.appointmentService = appointmentService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryDTO getDashboardSummary() {
        long totalPatients = patientRepository.count();
        long todaysAppointments = appointmentRepository.countByAppointmentDateAndStatusNot(
                LocalDate.now(), AppointmentStatus.CANCELLED);
        long completedConsultations = consultationRepository.count();
        long pendingAppointments = appointmentRepository.countByStatus(AppointmentStatus.SCHEDULED);
        List<AppointmentResponseDTO> todaysList = appointmentService.getTodaysAppointments();

        return new DashboardSummaryDTO(
                totalPatients,
                todaysAppointments,
                completedConsultations,
                pendingAppointments,
                todaysList
        );
    }
}
