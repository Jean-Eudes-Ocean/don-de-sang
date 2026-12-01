package com.dondesang.repository;

import com.dondesang.model.BloodDrive;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BloodDriveRepository extends JpaRepository<BloodDrive, Long> {
    List<BloodDrive> findByDateGreaterThanEqualOrderByDateAscStartTimeAsc(LocalDate date);

    @Query("SELECT bd FROM BloodDrive bd WHERE bd.date >= :startDate AND bd.status <> 'CANCELLED' ORDER BY bd.date ASC, bd.startTime ASC")
    List<BloodDrive> findUpcomingDrives(@Param("startDate") LocalDate startDate);

    @Query("SELECT bd FROM BloodDrive bd WHERE bd.date >= :startDate AND bd.status <> 'CANCELLED' AND LOWER(bd.center.city) LIKE LOWER(CONCAT('%', :city, '%')) ORDER BY bd.date ASC, bd.startTime ASC")
    List<BloodDrive> findUpcomingByCity(@Param("startDate") LocalDate startDate, @Param("city") String city);
}
