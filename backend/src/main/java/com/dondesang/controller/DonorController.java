package com.dondesang.controller;

import com.dondesang.dto.DonorSummaryDto;
import com.dondesang.model.DonorProfile;
import com.dondesang.service.DonorService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/donors")
public class DonorController {

    private final DonorService donorService;

    public DonorController(DonorService donorService) {
        this.donorService = donorService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<List<DonorSummaryDto>> getAllDonors() {
        return ResponseEntity.ok(donorService.getAllDonorsSummary());
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<DonorProfile> getDonorProfile(@PathVariable Long id) {
        return ResponseEntity.ok(donorService.getProfileById(id));
    }

    @GetMapping("/{id}/dashboard")
    @PreAuthorize("isAuthenticated()")
    public ResponseEntity<Map<String, Object>> getDonorDashboard(@PathVariable Long id) {
        return ResponseEntity.ok(donorService.getDonorDashboardInfo(id));
    }

    @PatchMapping("/{id}/blood-group")
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<DonorProfile> updateBloodGroup(@PathVariable Long id, @RequestParam String bloodGroup) {
        return ResponseEntity.ok(donorService.updateBloodGroup(id, bloodGroup));
    }
}
