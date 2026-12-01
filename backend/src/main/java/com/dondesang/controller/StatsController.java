package com.dondesang.controller;

import com.dondesang.dto.DashboardStatsDto;
import com.dondesang.model.BloodStock;
import com.dondesang.service.StatsService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StatsController {

    private final StatsService statsService;

    public StatsController(StatsService statsService) {
        this.statsService = statsService;
    }

    @GetMapping("/stats/dashboard")
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<DashboardStatsDto> getDashboardStats() {
        return ResponseEntity.ok(statsService.getDashboardStats());
    }

    @GetMapping("/stocks")
    public ResponseEntity<List<BloodStock>> getAllStocks() {
        return ResponseEntity.ok(statsService.getAllStocks());
    }

    @PatchMapping("/stocks/{id}")
    @PreAuthorize("hasAnyRole('ROLE_STAFF', 'ROLE_ADMIN')")
    public ResponseEntity<BloodStock> updateStock(
            @PathVariable Long id,
            @RequestParam(required = false) Integer unitsAvailable,
            @RequestParam(required = false) Integer safetyThreshold) {
        return ResponseEntity.ok(statsService.updateStock(id, unitsAvailable, safetyThreshold));
    }
}
