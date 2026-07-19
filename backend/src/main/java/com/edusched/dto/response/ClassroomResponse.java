package com.edusched.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ClassroomResponse {
    private Long id;
    private String roomNumber;
    private Integer capacity;
    private String building;
    private String floor;
    private String type;
    private String status;
}
