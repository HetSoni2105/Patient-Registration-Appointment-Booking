package com.hospital.opd.repository;

import com.hospital.opd.entity.Appointment;
import com.hospital.opd.entity.AppointmentStatus;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<Appointment> findAllByOrderByAppointmentDateDescAppointmentTimeAsc();

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<Appointment> findByAppointmentDateOrderByAppointmentTimeAsc(LocalDate appointmentDate);

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<Appointment> findByStatusOrderByAppointmentDateAscAppointmentTimeAsc(AppointmentStatus status);

    @EntityGraph(attributePaths = {"patient", "doctor"})
    List<Appointment> findByAppointmentDateAndStatusOrderByAppointmentTimeAsc(
            LocalDate appointmentDate, AppointmentStatus status);

    boolean existsByDoctorIdAndAppointmentDateAndAppointmentTimeAndStatusNot(
            Long doctorId, LocalDate appointmentDate, LocalTime appointmentTime, AppointmentStatus excludedStatus);

    boolean existsByPatientId(Long patientId);

    long countByAppointmentDateAndStatusNot(LocalDate appointmentDate, AppointmentStatus excludedStatus);

    long countByStatus(AppointmentStatus status);
}
