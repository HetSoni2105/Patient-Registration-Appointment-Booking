package com.hospital.opd.service;

import com.hospital.opd.dto.AppointmentRequestDTO;
import com.hospital.opd.dto.AppointmentResponseDTO;
import com.hospital.opd.entity.Appointment;
import com.hospital.opd.entity.AppointmentStatus;
import com.hospital.opd.entity.Doctor;
import com.hospital.opd.entity.Patient;
import com.hospital.opd.exception.BusinessRuleException;
import com.hospital.opd.exception.DuplicateResourceException;
import com.hospital.opd.exception.ResourceNotFoundException;
import com.hospital.opd.repository.AppointmentRepository;
import com.hospital.opd.repository.ConsultationRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.temporal.ChronoUnit;
import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;
    private final PatientService patientService;
    private final DoctorService doctorService;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            ConsultationRepository consultationRepository,
            PatientService patientService,
            DoctorService doctorService) {
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
        this.patientService = patientService;
        this.doctorService = doctorService;
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponseDTO> getAppointments(LocalDate date, AppointmentStatus status) {
        List<Appointment> appointments;
        if (date != null && status != null) {
            appointments = appointmentRepository.findByAppointmentDateAndStatusOrderByAppointmentTimeAsc(date, status);
        } else if (date != null) {
            appointments = appointmentRepository.findByAppointmentDateOrderByAppointmentTimeAsc(date);
        } else if (status != null) {
            appointments = appointmentRepository.findByStatusOrderByAppointmentDateAscAppointmentTimeAsc(status);
        } else {
            appointments = appointmentRepository.findAllByOrderByAppointmentDateDescAppointmentTimeAsc();
        }
        return toResponseList(appointments);
    }

    @Transactional(readOnly = true)
    public List<AppointmentResponseDTO> getTodaysAppointments() {
        List<Appointment> appointments = appointmentRepository
                .findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate.now());
        return toResponseList(appointments);
    }

    @Transactional(readOnly = true)
    public AppointmentResponseDTO getAppointmentById(Long id) {
        return toResponse(findEntityById(id));
    }

    @Transactional
    public AppointmentResponseDTO bookAppointment(AppointmentRequestDTO request) {
        Patient patient = patientService.findEntityById(request.getPatientId());
        Doctor doctor = doctorService.findEntityById(request.getDoctorId());
        LocalTime normalizedTime = request.getAppointmentTime().truncatedTo(ChronoUnit.MINUTES);

        boolean slotTaken = appointmentRepository
                .existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
                        doctor.getId(),
                        request.getAppointmentDate(),
                        normalizedTime,
                        AppointmentStatus.CANCELLED
                );

        if (slotTaken) {
            throw new DuplicateResourceException(
                    doctor.getName() + " already has an appointment booked on "
                            + request.getAppointmentDate() + " at " + normalizedTime);
        }

        String reason = request.getReason() != null ? request.getReason().trim() : null;
        Appointment appointment = new Appointment(
                patient,
                doctor,
                request.getAppointmentDate(),
                normalizedTime,
                reason
        );
        try {
            return toResponse(appointmentRepository.saveAndFlush(appointment));
        } catch (DataIntegrityViolationException ex) {
            throw new DuplicateResourceException(
                    doctor.getName() + " already has an appointment booked on "
                            + request.getAppointmentDate() + " at " + normalizedTime);
        }
    }

    @Transactional
    public AppointmentResponseDTO updateStatus(Long id, AppointmentStatus newStatus) {
        Appointment appointment = findEntityById(id);

        if (newStatus == AppointmentStatus.COMPLETED) {
            throw new BusinessRuleException(
                    "Appointments can only be marked COMPLETED by saving a consultation");
        }
        if (appointment.getStatus() != AppointmentStatus.SCHEDULED) {
            throw new BusinessRuleException(
                    "Cannot change status of an appointment that is already " + appointment.getStatus());
        }

        appointment.setStatus(newStatus);
        appointment.syncSlotKey();
        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public void cancelAppointment(Long id) {
        updateStatus(id, AppointmentStatus.CANCELLED);
    }

    @Transactional(readOnly = true)
    public Appointment findEntityById(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found with ID: " + id));
    }

    private List<AppointmentResponseDTO> toResponseList(List<Appointment> appointments) {
        if (appointments.isEmpty()) {
            return Collections.emptyList();
        }
        List<Long> ids = appointments.stream().map(Appointment::getId).collect(Collectors.toList());
        Set<Long> consultedIds = consultationRepository.findAppointmentIdsWithConsultation(ids);
        return appointments.stream()
                .map(appt -> toResponse(appt, consultedIds.contains(appt.getId())))
                .collect(Collectors.toList());
    }

    public AppointmentResponseDTO toResponse(Appointment appointment) {
        boolean hasConsultation = consultationRepository.existsByAppointmentId(appointment.getId());
        return toResponse(appointment, hasConsultation);
    }

    private AppointmentResponseDTO toResponse(Appointment appointment, boolean hasConsultation) {
        return new AppointmentResponseDTO(
                appointment.getId(),
                appointment.getPatient().getId(),
                appointment.getPatient().getName(),
                appointment.getPatient().getGender(),
                appointment.getPatient().getAge(),
                appointment.getPatient().getPhone(),
                appointment.getDoctor().getId(),
                appointment.getDoctor().getName(),
                appointment.getDoctor().getSpecialization(),
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getStatus(),
                appointment.getReason(),
                hasConsultation,
                appointment.getCreatedAt()
        );
    }
}
