package com.dondesang.repository;

import com.dondesang.model.BloodGroup;
import com.dondesang.model.DonorProfile;
import com.dondesang.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DonorProfileRepository extends JpaRepository<DonorProfile, Long> {
    Optional<DonorProfile> findByUser(User user);
    Optional<DonorProfile> findByUserId(Long userId);
    Optional<DonorProfile> findByDonorCardNumber(String donorCardNumber);
    Optional<DonorProfile> findByQrCodeToken(String qrCodeToken);
    List<DonorProfile> findByBloodGroup(BloodGroup bloodGroup);
}
