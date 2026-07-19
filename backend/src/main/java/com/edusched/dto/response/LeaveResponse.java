package com.edusched.dto.response;

import com.edusched.enums.LeaveStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LeaveResponse {
    private Long id;
    private TeacherResponse teacher;
    private LocalDate date;
    private String reason;
    private LeaveStatus status;
    private String substituteTeacherName;
    private String adminNote;
}
