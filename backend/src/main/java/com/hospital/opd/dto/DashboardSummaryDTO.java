package com.hospital.opd.dto;

import java.util.List;

public class DashboardSummaryDTO {
    private long totalPatients;
    private long todaysAppointments;
    private long completedConsultations;
    private long pendingAppointments;
    private List<AppointmentResponseDTO> todaysAppointmentsList;

    public DashboardSummaryDTO(
            long totalPatients,
            long todaysAppointments,
            long completedConsultations,
            long pendingAppointments,
            List<AppointmentResponseDTO> todaysAppointmentsList) {
        this.totalPatients = totalPatients;
        this.todaysAppointments = todaysAppointments;
        this.completedConsultations = completedConsultations;
        this.pendingAppointments = pendingAppointments;
        this.todaysAppointmentsList = todaysAppointmentsList;
    }

    public long getTotalPatients() {
        return totalPatients;
    }

    public long getTodaysAppointments() {
        return todaysAppointments;
    }

    public long getCompletedConsultations() {
        return completedConsultations;
    }

    public long getPendingAppointments() {
        return pendingAppointments;
    }

    public List<AppointmentResponseDTO> getTodaysAppointmentsList() {
        return todaysAppointmentsList;
    }
}
