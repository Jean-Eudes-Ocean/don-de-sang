package com.dondesang.repository;

import com.dondesang.model.CollectionCenter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CollectionCenterRepository extends JpaRepository<CollectionCenter, Long> {
    List<CollectionCenter> findByType(String type);
    List<CollectionCenter> findByCityIgnoreCase(String city);
}
