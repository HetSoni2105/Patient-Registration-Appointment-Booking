package com.hospital.opd;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.LocalDate;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
class OpdWorkflowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void fullEndToEndOpdWorkflow() throws Exception {
        // 1. Register a new patient
        String patientPayload = "{"
                + "\"name\":\"Siddharth Rao\","
                + "\"gender\":\"Male\","
                + "\"age\":36,"
                + "\"phone\":\"9988776655\""
                + "}";

        MvcResult patientRes = mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(patientPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Siddharth Rao"))
                .andReturn();

        long patientId = objectMapper.readTree(patientRes.getResponse().getContentAsString()).get("id").asLong();

        // 2. Search for the newly registered patient
        mockMvc.perform(get("/api/patients").param("search", "9988776655"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name").value("Siddharth Rao"));

        // 3. Fetch seeded doctor
        MvcResult doctorRes = mockMvc.perform(get("/api/doctors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(greaterThanOrEqualTo(5))))
                .andReturn();

        JsonNode doctors = objectMapper.readTree(doctorRes.getResponse().getContentAsString());
        long doctorId = doctors.get(0).get("id").asLong();
        String today = LocalDate.now().toString();

        // 4. Book appointment for patient
        String appointmentPayload = String.format(
                "{\"patientId\":%d,\"doctorId\":%d,\"appointmentDate\":\"%s\",\"appointmentTime\":\"15:30\",\"reason\":\"Persistent headache\"}",
                patientId, doctorId, today);

        MvcResult apptRes = mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(appointmentPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SCHEDULED"))
                .andReturn();

        long appointmentId = objectMapper.readTree(apptRes.getResponse().getContentAsString()).get("id").asLong();

        // 5. Prevent duplicate appointment for same doctor, date, and time
        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(appointmentPayload))
                .andExpect(status().isConflict());

        // 6. Verify appointment appears in today's list
        mockMvc.perform(get("/api/appointments/today"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[*].id", hasItem((int) appointmentId)));

        // 7. Save consultation & mark appointment completed
        String consultationPayload = String.format(
                "{\"appointmentId\":%d,\"bloodPressure\":\"122/82 mmHg\",\"temperature\":\"98.8 °F\",\"diagnosis\":\"Tension Headache\",\"notes\":\"Rest and hydration advised.\"}",
                appointmentId);

        mockMvc.perform(post("/api/consultations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(consultationPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.diagnosis").value("Tension Headache"));

        // 8. Verify appointment status changed to COMPLETED
        mockMvc.perform(get("/api/appointments/" + appointmentId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.hasConsultation").value(true));

        // 9. Verify patient consultation history
        mockMvc.perform(get("/api/consultations/patient/" + patientId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].bloodPressure").value("122/82 mmHg"));

        // 10. Verify dashboard summary
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPatients", greaterThanOrEqualTo(6)))
                .andExpect(jsonPath("$.completedConsultations", greaterThanOrEqualTo(2)));
    }

    @Test
    void patientUpdateAndDeletionRules() throws Exception {
        // Create standalone patient with no appointments
        String createPayload = "{\"name\":\"Temp Patient\",\"gender\":\"Female\",\"age\":27,\"phone\":\"9111222333\"}";
        MvcResult createRes = mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createPayload))
                .andExpect(status().isCreated())
                .andReturn();

        long patientId = objectMapper.readTree(createRes.getResponse().getContentAsString()).get("id").asLong();

        // Update patient details
        String updatePayload = "{\"name\":\"Updated Patient\",\"gender\":\"Female\",\"age\":28,\"phone\":\"9111222334\"}";
        mockMvc.perform(put("/api/patients/" + patientId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Updated Patient"))
                .andExpect(jsonPath("$.age").value(28))
                .andExpect(jsonPath("$.phone").value("9111222334"));

        // Delete patient with no dependent records succeeds (204)
        mockMvc.perform(delete("/api/patients/" + patientId))
                .andExpect(status().isNoContent());

        // Attempting to delete seeded patient #1 (has existing appointment/consultation) returns 409 Conflict
        mockMvc.perform(delete("/api/patients/1"))
                .andExpect(status().isConflict());
    }

    @Test
    void appointmentStatusTransitionsAndDuplicateRebooking() throws Exception {
        // Create a test patient and fetch a doctor
        MvcResult pRes = mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Transition Test\",\"gender\":\"Male\",\"age\":40,\"phone\":\"9333444555\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long patientId = objectMapper.readTree(pRes.getResponse().getContentAsString()).get("id").asLong();

        MvcResult dRes = mockMvc.perform(get("/api/doctors")).andReturn();
        long doctorId = objectMapper.readTree(dRes.getResponse().getContentAsString()).get(1).get("id").asLong();
        String tomorrow = LocalDate.now().plusDays(1).toString();

        String bookingPayload = String.format(
                "{\"patientId\":%d,\"doctorId\":%d,\"appointmentDate\":\"%s\",\"appointmentTime\":\"11:30\",\"reason\":\"Checkup\"}",
                patientId, doctorId, tomorrow);

        MvcResult bookRes = mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingPayload))
                .andExpect(status().isCreated())
                .andReturn();
        long apptId = objectMapper.readTree(bookRes.getResponse().getContentAsString()).get("id").asLong();

        // Direct PATCH to COMPLETED must be rejected (must go through consultation workflow)
        mockMvc.perform(patch("/api/appointments/" + apptId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"COMPLETED\"}"))
                .andExpect(status().isBadRequest());

        // Duplicate booking while SCHEDULED returns 409 Conflict (even with seconds difference)
        String duplicateWithSeconds = String.format(
                "{\"patientId\":%d,\"doctorId\":%d,\"appointmentDate\":\"%s\",\"appointmentTime\":\"11:30:45\",\"reason\":\"Duplicate\"}",
                patientId, doctorId, tomorrow);
        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(duplicateWithSeconds))
                .andExpect(status().isConflict());

        // Cancel the appointment (SCHEDULED -> CANCELLED)
        mockMvc.perform(patch("/api/appointments/" + apptId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"CANCELLED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Transitioning out of CANCELLED is rejected
        mockMvc.perform(patch("/api/appointments/" + apptId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SCHEDULED\"}"))
                .andExpect(status().isBadRequest());

        // Cancelled slot can now be rebooked without conflict
        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(bookingPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("SCHEDULED"));
    }

    @Test
    void validationRejectsInvalidInputs() throws Exception {
        // Invalid patient gender, negative age, invalid phone
        mockMvc.perform(post("/api/patients")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"\",\"gender\":\"Unknown\",\"age\":-5,\"phone\":\"123\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.name").exists())
                .andExpect(jsonPath("$.fieldErrors.gender").exists())
                .andExpect(jsonPath("$.fieldErrors.age").exists())
                .andExpect(jsonPath("$.fieldErrors.phone").exists());

        // Past appointment date rejected
        String yesterday = LocalDate.now().minusDays(1).toString();
        String pastBooking = String.format(
                "{\"patientId\":1,\"doctorId\":1,\"appointmentDate\":\"%s\",\"appointmentTime\":\"10:00\",\"reason\":\"Past\"}",
                yesterday);
        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(pastBooking))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.appointmentDate").exists());

        // Reason exceeding 255 characters rejected
        String longReason = "A".repeat(260);
        String overlongBooking = String.format(
                "{\"patientId\":1,\"doctorId\":1,\"appointmentDate\":\"%s\",\"appointmentTime\":\"16:30\",\"reason\":\"%s\"}",
                LocalDate.now().plusDays(2), longReason);
        mockMvc.perform(post("/api/appointments")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(overlongBooking))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.reason").exists());

        // Consultation notes exceeding 1000 characters rejected
        String longNotes = "N".repeat(1005);
        String overlongConsult = String.format(
                "{\"appointmentId\":2,\"bloodPressure\":\"120/80\",\"temperature\":\"98.6\",\"diagnosis\":\"Normal\",\"notes\":\"%s\"}",
                longNotes);
        mockMvc.perform(post("/api/consultations")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(overlongConsult))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.notes").exists());
    }
}
