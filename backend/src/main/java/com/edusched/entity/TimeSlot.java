package com.edusched.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "time_slots")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimeSlot {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String startTime;   // e.g. "08:00"

    @Column(nullable = false)
    private String endTime;     // e.g. "09:00"

    private Integer slotOrder;  // 1, 2, 3 … for sorting

    private Boolean isBreak;    // true for tea/lunch breaks

    private String breakLabel;  // "TEA BREAK" / "LUNCH INTERVAL"
}
