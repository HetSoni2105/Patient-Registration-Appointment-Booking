package com.hospital.opd.service;

import com.hospital.opd.dto.ConsultationRequestDTO;
import com.hospital.opd.dto.ConsultationResponseDTO;
import com.hospital.opd.entity.Appointment;
import com.hospital.opd.entity.AppointmentStatus;
import com.hospital.opd.entity.Consultation;
import com.hospital.opd.exception.BusinessRuleException;
import com.hospital.opd.exception.DuplicateResourceException;
import com.hospital.opd.exception.ResourceNotFoundException;
import com.hospital.opd.repository.AppointmentRepository;
import com.hospital.opd.repository.ConsultationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;
    private final AppointmentService appointmentService;
    private final PatientService patientService;

    public ConsultationService(
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository,
            AppointmentService appointmentService,
            PatientService patientService) {
        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
        this.appointmentService = appointmentService;
        this.patientService = patientService;
    }

    @Transactional(readOnly = true)
    public List<ConsultationResponseDTO> getAllConsultations() {
        return consultationRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ConsultationResponseDTO> getConsultationsByPatient(Long patientId) {
        patientService.findEntityById(patientId);
        return consultationRepository.findByPatientIdOrderByCreatedAtDesc(patientId).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ConsultationResponseDTO getConsultationByAppointment(Long appointmentId) {
        Consultation consultation = consultationRepository.findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Consultation not found for appointment ID: " + appointmentId));
        return toResponse(consultation);
    }

    @Transactional
    public ConsultationResponseDTO createConsultation(ConsultationRequestDTO request) {
        Appointment appointment = appointmentService.findEntityById(request.getAppointmentId());

        if (appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new BusinessRuleException("Cannot record consultation for a cancelled appointment");
        }
        if (appointment.getStatus() != AppointmentStatus.SCHEDULED) {
            throw new BusinessRuleException("Only SCHEDULED appointments can be completed via consultation");
        }
        if (consultationRepository.existsByAppointmentId(appointment.getId())) {
            throw new DuplicateResourceException(
                    "Consultation has already been completed for appointment ID: " + appointment.getId());
        }

        Consultation consultation = new Consultation(
                appointment,
                appointment.getPatient(),
                appointment.getDoctor(),
                request.getBloodPressure().trim(),
                request.getTemperature().trim(),
                request.getDiagnosis().trim(),
                request.getNotes() != null ? request.getNotes().trim() : null
        );

        Consultation saved = consultationRepository.save(consultation);
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        return toResponse(saved);
    }

    private ConsultationResponseDTO toResponse(Consultation consultation) {
        return new ConsultationResponseDTO(
                consultation.getId(),
                consultation.getAppointment().getId(),
                consultation.getAppointment().getAppointmentDate(),
                consultation.getAppointment().getAppointmentTime(),
                consultation.getPatient().getId(),
                consultation.getPatient().getName(),
                consultation.getPatient().getGender(),
                consultation.getPatient().getAge(),
                consultation.getPatient().getPhone(),
                consultation.getDoctor().getId(),
                consultation.getDoctor().getName(),
                consultation.getDoctor().getSpecialization(),
                consultation.getBloodPressure(),
                consultation.getTemperature(),
                consultation.getDiagnosis(),
                consultation.getNotes(),
                consultation.getCreatedAt()
        );
    }
}
