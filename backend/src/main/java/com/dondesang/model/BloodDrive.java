package com.dondesang.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "blood_drives")
public class BloodDrive {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "center_id", nullable = false)
    private CollectionCenter center;

    @Column(nullable = false)
    private String title;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false)
    private LocalDate date;

    @Column(nullable = false)
    private LocalTime startTime;

    @Column(nullable = false)
    private LocalTime endTime;

    @Column(nullable = false)
    private Integer maxCapacity; // Jauge totale

    @Column(nullable = false)
    private Integer currentBookings = 0; // Nombre de réservations actuelles

    @Column(nullable = false)
    private String status = "OPEN"; // OPEN, FULL, COMPLETED, CANCELLED

    @Version
    private Long version;

    public BloodDrive() {}

    public BloodDrive(CollectionCenter center, String title, String description, LocalDate date, LocalTime startTime, LocalTime endTime, Integer maxCapacity) {
        this.center = center;
        this.title = title;
        this.description = description;
        this.date = date;
        this.startTime = startTime;
        this.endTime = endTime;
        this.maxCapacity = maxCapacity;
        this.currentBookings = 0;
        this.status = "OPEN";
    }

    public boolean canBook() {
        return "OPEN".equalsIgnoreCase(this.status) && this.currentBookings < this.maxCapacity;
    }

    public void incrementBooking() {
        this.currentBookings++;
        if (this.currentBookings >= this.maxCapacity) {
            this.status = "FULL";
        }
    }

    public void decrementBooking() {
        if (this.currentBookings > 0) {
            this.currentBookings--;
            if ("FULL".equalsIgnoreCase(this.status) && this.currentBookings < this.maxCapacity) {
                this.status = "OPEN";
            }
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public CollectionCenter getCenter() {
        return center;
    }

    public void setCenter(CollectionCenter center) {
        this.center = center;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public LocalDate getDate() {
        return date;
    }

    public void setDate(LocalDate date) {
        this.date = date;
    }

    public LocalTime getStartTime() {
        return startTime;
    }

    public void setStartTime(LocalTime startTime) {
        this.startTime = startTime;
    }

    public LocalTime getEndTime() {
        return endTime;
    }

    public void setEndTime(LocalTime endTime) {
        this.endTime = endTime;
    }

    public Integer getMaxCapacity() {
        return maxCapacity;
    }

    public void setMaxCapacity(Integer maxCapacity) {
        this.maxCapacity = maxCapacity;
    }

    public Integer getCurrentBookings() {
        return currentBookings;
    }

    public void setCurrentBookings(Integer currentBookings) {
        this.currentBookings = currentBookings;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
