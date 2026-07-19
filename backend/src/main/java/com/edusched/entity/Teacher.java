package com.edusched.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "teachers")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Teacher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    private String phone;

    private String specialization;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "department_id")
    private Department department;

    @Builder.Default
    private Integer maxLecturesPerDay = 4;

    /**
     * JSON string storing availability per day.
     * Example: {"Monday":["08:00","09:00"],"Tuesday":["10:00","11:00"]}
     */
    @Column(columnDefinition = "TEXT")
    private String availability;

    @Builder.Default
    private String status = "active";
}
