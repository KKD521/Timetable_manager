package com.edusched.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class TeacherRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    private String phone;

    private String specialization;

    @NotNull(message = "Department ID is required")
    private Long departmentId;

    private Integer maxLecturesPerDay;

    private String availability;   // JSON string

    private String status;
}
