package com.hospital.opd.repository;

import com.hospital.opd.entity.Consultation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.Set;

@Repository
public interface ConsultationRepository extends JpaRepository<Consultation, Long> {

    List<Consultation> findAllByOrderByCreatedAtDesc();

    List<Consultation> findByPatientIdOrderByCreatedAtDesc(Long patientId);

    Optional<Consultation> findByAppointmentId(Long appointmentId);

    @Query("SELECT c.appointment.id FROM Consultation c WHERE c.appointment.id IN :appointmentIds")
    Set<Long> findAppointmentIdsWithConsultation(@Param("appointmentIds") List<Long> appointmentIds);

    boolean existsByAppointmentId(Long appointmentId);

    boolean existsByPatientId(Long patientId);
}
