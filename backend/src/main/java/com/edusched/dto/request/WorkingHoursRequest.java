package com.edusched.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class WorkingHoursRequest {

    @NotBlank(message = "Start time is required")
    private String startTime;

    @NotBlank(message = "End time is required")
    private String endTime;

    @NotNull(message = "Lecture duration is required")
    @Positive(message = "Duration must be positive")
    private Integer lectureDuration;

    private String lunchStart;

    private String lunchEnd;

    private String teaBreakStart;

    private String teaBreakEnd;

    private String workingDays;   // JSON array string
}
