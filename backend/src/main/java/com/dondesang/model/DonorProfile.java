package com.dondesang.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "donor_profiles")
public class DonorProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Enumerated(EnumType.STRING)
    @Column(name = "blood_group")
    private BloodGroup bloodGroup;

    private LocalDate dateOfBirth;

    private String gender; // M, F, OTHER

    @Column(nullable = false)
    private Integer totalDonations = 0;

    private LocalDate lastDonationDate;

    private LocalDate nextEligibleDate;

    @Column(unique = true, nullable = false)
    private String donorCardNumber;

    @Column(unique = true, nullable = false)
    private String qrCodeToken;

    private String emergencyContact;

    private Double heightCm;

    private Double weightKg;

    public DonorProfile() {
        this.donorCardNumber = "DS-" + LocalDate.now().getYear() + "-" + (int)(10000 + Math.random() * 90000);
        this.qrCodeToken = UUID.randomUUID().toString();
        this.totalDonations = 0;
    }

    public DonorProfile(User user, BloodGroup bloodGroup, LocalDate dateOfBirth, String gender, String emergencyContact) {
        this();
        this.user = user;
        this.bloodGroup = bloodGroup;
        this.dateOfBirth = dateOfBirth;
        this.gender = gender;
        this.emergencyContact = emergencyContact;
    }

    // Helper to calculate eligibility
    public void recordNewDonation(LocalDate date) {
        this.totalDonations = (this.totalDonations == null ? 0 : this.totalDonations) + 1;
        this.lastDonationDate = date;
        // Legal delay: 56 days (8 weeks) for whole blood
        this.nextEligibleDate = date.plusDays(56);
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public BloodGroup getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(BloodGroup bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public LocalDate getDateOfBirth() {
        return dateOfBirth;
    }

    public void setDateOfBirth(LocalDate dateOfBirth) {
        this.dateOfBirth = dateOfBirth;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public Integer getTotalDonations() {
        return totalDonations;
    }

    public void setTotalDonations(Integer totalDonations) {
        this.totalDonations = totalDonations;
    }

    public LocalDate getLastDonationDate() {
        return lastDonationDate;
    }

    public void setLastDonationDate(LocalDate lastDonationDate) {
        this.lastDonationDate = lastDonationDate;
    }

    public LocalDate getNextEligibleDate() {
        return nextEligibleDate;
    }

    public void setNextEligibleDate(LocalDate nextEligibleDate) {
        this.nextEligibleDate = nextEligibleDate;
    }

    public String getDonorCardNumber() {
        return donorCardNumber;
    }

    public void setDonorCardNumber(String donorCardNumber) {
        this.donorCardNumber = donorCardNumber;
    }

    public String getQrCodeToken() {
        return qrCodeToken;
    }

    public void setQrCodeToken(String qrCodeToken) {
        this.qrCodeToken = qrCodeToken;
    }

    public String getEmergencyContact() {
        return emergencyContact;
    }

    public void setEmergencyContact(String emergencyContact) {
        this.emergencyContact = emergencyContact;
    }

    public Double getHeightCm() {
        return heightCm;
    }

    public void setHeightCm(Double heightCm) {
        this.heightCm = heightCm;
    }

    public Double getWeightKg() {
        return weightKg;
    }

    public void setWeightKg(Double weightKg) {
        this.weightKg = weightKg;
    }
}
