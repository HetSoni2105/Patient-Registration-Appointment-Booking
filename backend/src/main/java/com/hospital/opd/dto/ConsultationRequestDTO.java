package com.hospital.opd.dto;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

public class ConsultationRequestDTO {

    @NotNull(message = "Appointment ID is required")
    private Long appointmentId;

    @NotBlank(message = "Blood pressure is required")
    @Size(max = 30, message = "Blood pressure must not exceed 30 characters")
    private String bloodPressure;

    @NotBlank(message = "Temperature is required")
    @Size(max = 30, message = "Temperature must not exceed 30 characters")
    private String temperature;

    @NotBlank(message = "Diagnosis is required")
    @Size(max = 255, message = "Diagnosis must not exceed 255 characters")
    private String diagnosis;

    @Size(max = 1000, message = "Consultation notes must not exceed 1000 characters")
    private String notes;

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public String getBloodPressure() {
        return bloodPressure;
    }

    public void setBloodPressure(String bloodPressure) {
        this.bloodPressure = bloodPressure;
    }

    public String getTemperature() {
        return temperature;
    }

    public void setTemperature(String temperature) {
        this.temperature = temperature;
    }

    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
