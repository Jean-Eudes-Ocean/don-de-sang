package com.dondesang.repository;

import com.dondesang.model.DonorProfile;
import com.dondesang.model.HealthRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface HealthRecordRepository extends JpaRepository<HealthRecord, Long> {
    List<HealthRecord> findByDonorOrderByDonationDateDesc(DonorProfile donor);

    List<HealthRecord> findByDonorOrderByDonationDateAsc(DonorProfile donor);

    @Query("SELECT hr FROM HealthRecord hr WHERE hr.donor = :donor AND hr.donationDate >= :sinceDate ORDER BY hr.donationDate ASC")
    List<HealthRecord> findByDonorSince(@Param("donor") DonorProfile donor, @Param("sinceDate") LocalDate sinceDate);

    Optional<HealthRecord> findFirstByDonorOrderByDonationDateDesc(DonorProfile donor);
}
