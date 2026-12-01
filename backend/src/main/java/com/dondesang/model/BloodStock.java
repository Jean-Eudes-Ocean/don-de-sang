package com.dondesang.model;

import jakarta.persistence.*;

@Entity
@Table(name = "blood_stocks")
public class BloodStock {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, unique = true)
    private BloodGroup bloodGroup;

    @Column(nullable = false)
    private Integer unitsAvailable;

    @Column(nullable = false)
    private Integer safetyThreshold;

    @Column(nullable = false)
    private String status; // OPTIMAL, LOW, CRITICAL

    @Column(nullable = false)
    private Boolean urgentCallActive = false;

    public BloodStock() {}

    public BloodStock(BloodGroup bloodGroup, Integer unitsAvailable, Integer safetyThreshold) {
        this.bloodGroup = bloodGroup;
        this.unitsAvailable = unitsAvailable;
        this.safetyThreshold = safetyThreshold;
        updateStatus();
    }

    public void updateStatus() {
        if (unitsAvailable < (safetyThreshold * 0.4)) {
            this.status = "CRITICAL";
            this.urgentCallActive = true;
        } else if (unitsAvailable < safetyThreshold) {
            this.status = "LOW";
            this.urgentCallActive = true;
        } else {
            this.status = "OPTIMAL";
            this.urgentCallActive = false;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public BloodGroup getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(BloodGroup bloodGroup) {
        this.bloodGroup = bloodGroup;
        updateStatus();
    }

    public Integer getUnitsAvailable() {
        return unitsAvailable;
    }

    public void setUnitsAvailable(Integer unitsAvailable) {
        this.unitsAvailable = unitsAvailable;
        updateStatus();
    }

    public Integer getSafetyThreshold() {
        return safetyThreshold;
    }

    public void setSafetyThreshold(Integer safetyThreshold) {
        this.safetyThreshold = safetyThreshold;
        updateStatus();
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public Boolean getUrgentCallActive() {
        return urgentCallActive;
    }

    public void setUrgentCallActive(Boolean urgentCallActive) {
        this.urgentCallActive = urgentCallActive;
    }
}
