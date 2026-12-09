package com.hospital.opd.dto;

import com.hospital.opd.entity.AppointmentStatus;
import javax.validation.constraints.NotNull;

public class AppointmentStatusRequestDTO {

    @NotNull(message = "Appointment status is required")
    private AppointmentStatus status;

    public AppointmentStatus getStatus() {
        return status;
    }

    public void setStatus(AppointmentStatus status) {
        this.status = status;
    }
}
