package com.dondesang.repository;

import com.dondesang.model.Appointment;
import com.dondesang.model.BloodDrive;
import com.dondesang.model.DonorProfile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByDonorOrderByDriveDateDescSlotTimeDesc(DonorProfile donor);
    List<Appointment> findByDriveOrderBySlotTimeAsc(BloodDrive drive);
    Optional<Appointment> findByQrCode(String qrCode);
    Boolean existsByDonorAndDrive(DonorProfile donor, BloodDrive drive);
    Boolean existsByDonorAndDriveAndStatusNot(DonorProfile donor, BloodDrive drive, String status);
    Optional<Appointment> findFirstByDonorAndStatusOrderByDriveDateAscSlotTimeAsc(DonorProfile donor, String status);
    List<Appointment> findByStatus(String status);
}
