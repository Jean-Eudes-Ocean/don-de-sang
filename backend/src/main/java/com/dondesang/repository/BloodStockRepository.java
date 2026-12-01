package com.dondesang.repository;

import com.dondesang.model.BloodGroup;
import com.dondesang.model.BloodStock;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BloodStockRepository extends JpaRepository<BloodStock, Long> {
    Optional<BloodStock> findByBloodGroup(BloodGroup bloodGroup);
    List<BloodStock> findByUrgentCallActiveTrue();
    List<BloodStock> findByStatus(String status);
}
