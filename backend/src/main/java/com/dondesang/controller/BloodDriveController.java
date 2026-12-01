package com.dondesang.controller;

import com.dondesang.model.BloodDrive;
import com.dondesang.model.CollectionCenter;
import com.dondesang.service.BloodDriveService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/drives")
public class BloodDriveController {

    private final BloodDriveService bloodDriveService;

    public BloodDriveController(BloodDriveService bloodDriveService) {
        this.bloodDriveService = bloodDriveService;
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<BloodDrive>> getUpcomingDrives(@RequestParam(required = false) String city) {
        return ResponseEntity.ok(bloodDriveService.getUpcomingDrives(city));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BloodDrive> getDriveById(@PathVariable Long id) {
        return ResponseEntity.ok(bloodDriveService.getDriveById(id));
    }

    @GetMapping("/centers")
    public ResponseEntity<List<CollectionCenter>> getAllCenters() {
        return ResponseEntity.ok(bloodDriveService.getAllCenters());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<BloodDrive> createDrive(@RequestBody BloodDrive drive, @RequestParam Long centerId) {
        return ResponseEntity.ok(bloodDriveService.createDrive(drive, centerId));
    }
}
