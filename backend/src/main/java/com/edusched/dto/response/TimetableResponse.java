package com.edusched.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimetableResponse {
    private Long id;
    private String day;
    private TimeSlotResponse timeSlot;
    private TeacherResponse teacher;
    private SubjectResponse subject;
    private ClassroomResponse classroom;
    private SectionResponse section;
    private String semester;
    private String academicYear;
}
