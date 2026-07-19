package com.edusched.repository;

import com.edusched.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TimetableRepository extends JpaRepository<Timetable, Long> {

    List<Timetable> findBySectionId(Long sectionId);

    List<Timetable> findByTeacherId(Long teacherId);

    List<Timetable> findBySectionIdAndSemester(Long sectionId, String semester);

    List<Timetable> findByTeacherIdAndDay(Long teacherId, String day);

    boolean existsByTeacherIdAndDayAndTimeSlotId(Long teacherId, String day, Long timeSlotId);

    boolean existsByClassroomIdAndDayAndTimeSlotId(Long classroomId, String day, Long timeSlotId);

    boolean existsBySectionIdAndDayAndTimeSlotId(Long sectionId, String day, Long timeSlotId);

    @Query("SELECT COUNT(t) FROM Timetable t WHERE t.teacher.id = :teacherId AND t.day = :day")
    long countByTeacherAndDay(@Param("teacherId") Long teacherId, @Param("day") String day);

    void deleteBySectionId(Long sectionId);

    @Query("SELECT t FROM Timetable t WHERE t.section.department.id = :deptId AND t.semester = :semester")
    List<Timetable> findByDepartmentAndSemester(@Param("deptId") Long deptId, @Param("semester") String semester);
}
