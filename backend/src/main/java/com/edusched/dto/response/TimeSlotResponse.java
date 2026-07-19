package com.edusched.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimeSlotResponse {
    private Long id;
    private String startTime;
    private String endTime;
    private Integer slotOrder;
    private Boolean isBreak;
    private String breakLabel;
}
