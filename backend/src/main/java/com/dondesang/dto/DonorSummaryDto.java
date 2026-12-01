package com.dondesang.dto;

import java.time.LocalDate;

public class DonorSummaryDto {
    private Long id;
    private String fullName;
    private String email;
    private String bloodGroup;
    private String donorCardNumber;
    private Integer totalDonations;
    private LocalDate lastDonationDate;
    private LocalDate nextEligibleDate;

    public DonorSummaryDto() {}

    public DonorSummaryDto(Long id, String fullName, String email, String bloodGroup,
                           String donorCardNumber, Integer totalDonations,
                           LocalDate lastDonationDate, LocalDate nextEligibleDate) {
        this.id = id;
        this.fullName = fullName;
        this.email = email;
        this.bloodGroup = bloodGroup;
        this.donorCardNumber = donorCardNumber;
        this.totalDonations = totalDonations;
        this.lastDonationDate = lastDonationDate;
        this.nextEligibleDate = nextEligibleDate;
    }

    public Long getId() {
        return id;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public String getDonorCardNumber() {
        return donorCardNumber;
    }

    public Integer getTotalDonations() {
        return totalDonations;
    }

    public LocalDate getLastDonationDate() {
        return lastDonationDate;
    }

    public LocalDate getNextEligibleDate() {
        return nextEligibleDate;
    }
}
