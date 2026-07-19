package com.edusched.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SectionRequest {

    @NotBlank(message = "Section name is required")
    private String name;

    @NotNull(message = "Department ID is required")
    private Long departmentId;

    @NotBlank(message = "Semester is required")
    private String semester;

    private Integer strength;

    private String roomId;
}
