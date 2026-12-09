package com.hospital.opd.service;

import com.hospital.opd.dto.DoctorRequestDTO;
import com.hospital.opd.dto.DoctorResponseDTO;
import com.hospital.opd.entity.Doctor;
import com.hospital.opd.exception.ResourceNotFoundException;
import com.hospital.opd.repository.DoctorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorService {

    private final DoctorRepository doctorRepository;

    public DoctorService(DoctorRepository doctorRepository) {
        this.doctorRepository = doctorRepository;
    }

    @Transactional(readOnly = true)
    public List<DoctorResponseDTO> getAllDoctors() {
        return doctorRepository.findAllByOrderByNameAsc().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public DoctorResponseDTO createDoctor(DoctorRequestDTO request) {
        Doctor doctor = new Doctor(
                request.getName().trim(),
                request.getSpecialization().trim(),
                request.getPhone() != null ? request.getPhone().trim() : null
        );
        return toResponse(doctorRepository.save(doctor));
    }

    @Transactional(readOnly = true)
    public Doctor findEntityById(Long id) {
        return doctorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Doctor not found with ID: " + id));
    }

    private DoctorResponseDTO toResponse(Doctor doctor) {
        return new DoctorResponseDTO(
                doctor.getId(),
                doctor.getName(),
                doctor.getSpecialization(),
                doctor.getPhone(),
                doctor.getCreatedAt()
        );
    }
}
