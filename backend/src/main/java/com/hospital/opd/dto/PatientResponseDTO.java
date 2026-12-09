package com.hospital.opd.dto;

import java.time.LocalDateTime;

public class PatientResponseDTO {
    private Long id;
    private String name;
    private String gender;
    private Integer age;
    private String phone;
    private LocalDateTime createdAt;

    public PatientResponseDTO(Long id, String name, String gender, Integer age, String phone, LocalDateTime createdAt) {
        this.id = id;
        this.name = name;
        this.gender = gender;
        this.age = age;
        this.phone = phone;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getGender() {
        return gender;
    }

    public Integer getAge() {
        return age;
    }

    public String getPhone() {
        return phone;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
