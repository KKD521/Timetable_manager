package com.edusched.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class SubjectRequest {

    @NotBlank(message = "Subject name is required")
    private String name;

    private String code;

    @NotNull(message = "Weekly hours is required")
    @Positive(message = "Weekly hours must be positive")
    private Integer weeklyHours;

    private String type;

    private String semester;

    @NotNull(message = "Department ID is required")
    private Long departmentId;
}
