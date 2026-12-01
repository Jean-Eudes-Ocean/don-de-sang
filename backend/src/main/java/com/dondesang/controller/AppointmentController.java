package com.dondesang.controller;

import com.dondesang.dto.AppointmentRequest;
import com.dondesang.dto.AppointmentResponse;
import com.dondesang.dto.CheckInRequest;
import com.dondesang.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    @PostMapping("/book/{donorId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AppointmentResponse> bookAppointment(@PathVariable Long donorId,
                                                               @Valid @RequestBody AppointmentRequest request) {
        return ResponseEntity.ok(appointmentService.bookAppointment(donorId, request));
    }

    @GetMapping("/donor/{donorId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<AppointmentResponse>> getAppointmentsByDonor(@PathVariable Long donorId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDonor(donorId));
    }

    @GetMapping("/drive/{driveId}")
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<List<AppointmentResponse>> getAppointmentsByDrive(@PathVariable Long driveId) {
        return ResponseEntity.ok(appointmentService.getAppointmentsByDrive(driveId));
    }

    @PostMapping("/check-in")
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<AppointmentResponse> checkInDonor(@RequestBody CheckInRequest request) {
        return ResponseEntity.ok(appointmentService.checkIn(request));
    }

    @PatchMapping("/{appointmentId}/cancel")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<AppointmentResponse> cancelAppointment(@PathVariable Long appointmentId) {
        return ResponseEntity.ok(appointmentService.cancelAppointment(appointmentId));
    }
}
