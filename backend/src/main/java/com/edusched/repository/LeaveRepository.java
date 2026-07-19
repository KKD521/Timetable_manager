package com.edusched.repository;

import com.edusched.entity.Leave;
import com.edusched.enums.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Long> {
    List<Leave> findByTeacherId(Long teacherId);
    List<Leave> findByStatus(LeaveStatus status);
    List<Leave> findByTeacherIdAndDate(Long teacherId, LocalDate date);
}
