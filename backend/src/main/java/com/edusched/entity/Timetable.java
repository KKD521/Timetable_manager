package com.edusched.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "timetable",
       uniqueConstraints = {
           @UniqueConstraint(columnNames = {"teacher_id", "day", "time_slot_id"},
                            name = "uk_teacher_day_slot"),
           @UniqueConstraint(columnNames = {"classroom_id", "day", "time_slot_id"},
                            name = "uk_room_day_slot"),
           @UniqueConstraint(columnNames = {"section_id", "day", "time_slot_id"},
                            name = "uk_section_day_slot")
       })
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Timetable {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher teacher;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "classroom_id", nullable = false)
    private Classroom classroom;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "section_id", nullable = false)
    private Section section;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "time_slot_id", nullable = false)
    private TimeSlot timeSlot;

    @Column(nullable = false)
    private String day;   // "Monday", "Tuesday", etc.

    private String academicYear;

    private String semester;
}
