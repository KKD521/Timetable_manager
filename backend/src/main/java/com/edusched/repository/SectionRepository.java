package com.edusched.repository;

import com.edusched.entity.Section;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SectionRepository extends JpaRepository<Section, Long> {
    List<Section> findByDepartmentId(Long departmentId);
    List<Section> findByDepartmentIdAndSemester(Long departmentId, String semester);
}
