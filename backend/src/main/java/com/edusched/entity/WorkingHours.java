package com.edusched.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "working_hours")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WorkingHours {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String startTime;   // e.g. "08:00"

    @Column(nullable = false)
    private String endTime;     // e.g. "17:00"

    @Column(nullable = false)
    private Integer lectureDuration;  // minutes: 45 or 60

    private String lunchStart;  // e.g. "12:00"

    private String lunchEnd;    // e.g. "13:00"

    private String teaBreakStart;  // e.g. "10:00"

    private String teaBreakEnd;    // e.g. "10:30"

    /**
     * JSON array of working days.
     * Example: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"]
     */
    @Column(columnDefinition = "TEXT")
    private String workingDays;
}
