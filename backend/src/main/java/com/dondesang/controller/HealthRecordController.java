package com.dondesang.controller;

import com.dondesang.dto.HealthRecordRequest;
import com.dondesang.dto.HealthRecordResponse;
import com.dondesang.service.HealthRecordService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/health-records")
public class HealthRecordController {

    private final HealthRecordService healthRecordService;

    public HealthRecordController(HealthRecordService healthRecordService) {
        this.healthRecordService = healthRecordService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<HealthRecordResponse> createRecord(@Valid @RequestBody HealthRecordRequest request) {
        return ResponseEntity.ok(healthRecordService.createRecord(request));
    }

    @GetMapping("/donor/{donorId}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<List<HealthRecordResponse>> getDonorRecords(
            @PathVariable Long donorId,
            @RequestParam(required = false) Integer years) {
        return ResponseEntity.ok(healthRecordService.getDonorRecords(donorId, years));
    }

    @GetMapping("/donor/{donorId}/latest")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<HealthRecordResponse> getLatestRecord(@PathVariable Long donorId) {
        HealthRecordResponse latest = healthRecordService.getLatestRecord(donorId);
        if (latest == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(latest);
    }
}
