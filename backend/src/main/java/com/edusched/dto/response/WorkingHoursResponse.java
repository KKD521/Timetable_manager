package com.edusched.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkingHoursResponse {
    private Long id;
    private String startTime;
    private String endTime;
    private Integer lectureDuration;
    private String lunchStart;
    private String lunchEnd;
    private String teaBreakStart;
    private String teaBreakEnd;
    private String workingDays;
}
