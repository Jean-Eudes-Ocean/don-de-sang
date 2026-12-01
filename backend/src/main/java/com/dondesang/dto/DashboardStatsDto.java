package com.dondesang.dto;

import com.dondesang.model.BloodStock;
import java.util.List;
import java.util.Map;

public class DashboardStatsDto {
    private long totalDonors;
    private long totalDrives;
    private long totalDonationsCompleted;
    private int activeUrgentCallsCount;
    private double urgentCallsConversionRate;
    private double donorEngagementRate;
    private List<BloodStock> bloodStocks;
    private Map<String, Long> donationsByMonth;

    public DashboardStatsDto() {}

    public long getTotalDonors() {
        return totalDonors;
    }

    public void setTotalDonors(long totalDonors) {
        this.totalDonors = totalDonors;
    }

    public long getTotalDrives() {
        return totalDrives;
    }

    public void setTotalDrives(long totalDrives) {
        this.totalDrives = totalDrives;
    }

    public long getTotalDonationsCompleted() {
        return totalDonationsCompleted;
    }

    public void setTotalDonationsCompleted(long totalDonationsCompleted) {
        this.totalDonationsCompleted = totalDonationsCompleted;
    }

    public int getActiveUrgentCallsCount() {
        return activeUrgentCallsCount;
    }

    public void setActiveUrgentCallsCount(int activeUrgentCallsCount) {
        this.activeUrgentCallsCount = activeUrgentCallsCount;
    }

    public double getUrgentCallsConversionRate() {
        return urgentCallsConversionRate;
    }

    public void setUrgentCallsConversionRate(double urgentCallsConversionRate) {
        this.urgentCallsConversionRate = urgentCallsConversionRate;
    }

    public double getDonorEngagementRate() {
        return donorEngagementRate;
    }

    public void setDonorEngagementRate(double donorEngagementRate) {
        this.donorEngagementRate = donorEngagementRate;
    }

    public List<BloodStock> getBloodStocks() {
        return bloodStocks;
    }

    public void setBloodStocks(List<BloodStock> bloodStocks) {
        this.bloodStocks = bloodStocks;
    }

    public Map<String, Long> getDonationsByMonth() {
        return donationsByMonth;
    }

    public void setDonationsByMonth(Map<String, Long> donationsByMonth) {
        this.donationsByMonth = donationsByMonth;
    }
}
