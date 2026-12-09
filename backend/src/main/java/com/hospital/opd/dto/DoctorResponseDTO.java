package com.hospital.opd.dto;

import java.time.LocalDateTime;

public class DoctorResponseDTO {
    private Long id;
    private String name;
    private String specialization;
    private String phone;
    private LocalDateTime createdAt;

    public DoctorResponseDTO(Long id, String name, String specialization, String phone, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.specialization = specialization;
        this.phone = phone;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getSpecialization() {
        return specialization;
    }

    public String getPhone() {
        return phone;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
