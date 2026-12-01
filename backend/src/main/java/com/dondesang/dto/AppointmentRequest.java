package com.dondesang.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalTime;

public class AppointmentRequest {
    @NotNull
    private Long driveId;

    @NotNull
    private LocalTime slotTime;

    public AppointmentRequest() {}

    public Long getDriveId() {
        return driveId;
    }

    public void setDriveId(Long driveId) {
        this.driveId = driveId;
    }

    public LocalTime getSlotTime() {
        return slotTime;
    }

    public void setSlotTime(LocalTime slotTime) {
        this.slotTime = slotTime;
    }
}
