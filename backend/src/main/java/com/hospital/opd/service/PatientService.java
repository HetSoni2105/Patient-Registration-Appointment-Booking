package com.hospital.opd.service;

import com.hospital.opd.dto.PatientRequestDTO;
import com.hospital.opd.dto.PatientResponseDTO;
import com.hospital.opd.entity.Patient;
import com.hospital.opd.exception.ConflictException;
import com.hospital.opd.exception.DuplicateResourceException;
import com.hospital.opd.exception.ResourceNotFoundException;
import com.hospital.opd.repository.AppointmentRepository;
import com.hospital.opd.repository.ConsultationRepository;
import com.hospital.opd.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final ConsultationRepository consultationRepository;

    public PatientService(
            PatientRepository patientRepository,
            AppointmentRepository appointmentRepository,
            ConsultationRepository consultationRepository) {
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.consultationRepository = consultationRepository;
    }

    @Transactional(readOnly = true)
    public List<PatientResponseDTO> getAllPatients(String search) {
        List<Patient> patients;
        if (search != null && !search.trim().isEmpty()) {
            String query = search.trim();
            patients = patientRepository
                    .findByNameContainingIgnoreCaseOrPhoneContainingIgnoreCaseOrderByCreatedAtDesc(query, query);
        } else {
            patients = patientRepository.findAllByOrderByCreatedAtDesc();
        }
        return patients.stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PatientResponseDTO getPatientById(Long id) {
        return toResponse(findEntityById(id));
    }

    @Transactional
    public PatientResponseDTO createPatient(PatientRequestDTO request) {
        String normalizedPhone = request.getPhone().trim();
        if (patientRepository.existsByPhone(normalizedPhone)) {
            throw new DuplicateResourceException("A patient with phone number " + normalizedPhone + " already exists");
        }

        Patient patient = new Patient(
                request.getName().trim(),
                request.getGender().trim(),
                request.getAge(),
                normalizedPhone
        );
        return toResponse(patientRepository.save(patient));
    }

    @Transactional
    public PatientResponseDTO updatePatient(Long id, PatientRequestDTO request) {
        Patient patient = findEntityById(id);
        String normalizedPhone = request.getPhone().trim();
        if (patientRepository.existsByPhoneAndIdNot(normalizedPhone, id)) {
            throw new DuplicateResourceException("Another patient with phone number " + normalizedPhone + " already exists");
        }

        patient.setName(request.getName().trim());
        patient.setGender(request.getGender().trim());
        patient.setAge(request.getAge());
        patient.setPhone(normalizedPhone);
        return toResponse(patientRepository.save(patient));
    }

    @Transactional
    public void deletePatient(Long id) {
        Patient patient = findEntityById(id);
        if (appointmentRepository.existsByPatientId(id) || consultationRepository.existsByPatientId(id)) {
            throw new ConflictException(
                    "Cannot delete patient '" + patient.getName() + "' because they have existing appointments or consultations");
        }
        patientRepository.delete(patient);
    }

    @Transactional(readOnly = true)
    public Patient findEntityById(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with ID: " + id));
    }

    public PatientResponseDTO toResponse(Patient patient) {
        return new PatientResponseDTO(
                patient.getId(),
                patient.getName(),
                patient.getGender(),
                patient.getAge(),
                patient.getPhone(),
                patient.getCreatedAt()
        );
    }
}
