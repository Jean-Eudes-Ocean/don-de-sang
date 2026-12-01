package com.dondesang.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "donor_id", nullable = false)
    private DonorProfile donor;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "drive_id", nullable = false)
    private BloodDrive drive;

    @Column(nullable = false)
    private LocalTime slotTime;

    @Column(unique = true, nullable = false)
    private String qrCode;

    @Column(nullable = false)
    private String status = "CONFIRMED"; // CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED

    private LocalDateTime createdAt;

    private LocalDateTime checkedInAt;

    private String notes;

    public Appointment() {
        this.createdAt = LocalDateTime.now();
        this.qrCode = "RDV-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        this.status = "CONFIRMED";
    }

    public Appointment(DonorProfile donor, BloodDrive drive, LocalTime slotTime) {
        this();
        this.donor = donor;
        this.drive = drive;
        this.slotTime = slotTime;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public DonorProfile getDonor() {
        return donor;
    }

    public void setDonor(DonorProfile donor) {
        this.donor = donor;
    }

    public BloodDrive getDrive() {
        return drive;
    }

    public void setDrive(BloodDrive drive) {
        this.drive = drive;
    }

    public LocalTime getSlotTime() {
        return slotTime;
    }

    public void setSlotTime(LocalTime slotTime) {
        this.slotTime = slotTime;
    }

    public String getQrCode() {
        return qrCode;
    }

    public void setQrCode(String qrCode) {
        this.qrCode = qrCode;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getCheckedInAt() {
        return checkedInAt;
    }

    public void setCheckedInAt(LocalDateTime checkedInAt) {
        this.checkedInAt = checkedInAt;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }
}
