package com.dondesang.service;

import com.dondesang.model.BloodDrive;
import com.dondesang.model.CollectionCenter;
import com.dondesang.repository.BloodDriveRepository;
import com.dondesang.repository.CollectionCenterRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class BloodDriveService {

    private final BloodDriveRepository bloodDriveRepository;
    private final CollectionCenterRepository collectionCenterRepository;

    public BloodDriveService(BloodDriveRepository bloodDriveRepository, CollectionCenterRepository collectionCenterRepository) {
        this.bloodDriveRepository = bloodDriveRepository;
        this.collectionCenterRepository = collectionCenterRepository;
    }

    public List<BloodDrive> getUpcomingDrives(String city) {
        LocalDate today = LocalDate.now();
        if (city != null && !city.isBlank()) {
            return bloodDriveRepository.findUpcomingByCity(today, city.trim());
        }
        return bloodDriveRepository.findUpcomingDrives(today);
    }

    public BloodDrive getDriveById(Long id) {
        return bloodDriveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Collecte introuvable"));
    }

    public List<CollectionCenter> getAllCenters() {
        return collectionCenterRepository.findAll();
    }

    @Transactional
    public BloodDrive createDrive(BloodDrive drive, Long centerId) {
        CollectionCenter center = collectionCenterRepository.findById(centerId)
                .orElseThrow(() -> new RuntimeException("Centre de collecte introuvable"));
        drive.setCenter(center);
        drive.setCurrentBookings(0);
        drive.setStatus("OPEN");
        return bloodDriveRepository.save(drive);
    }
}
