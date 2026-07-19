package com.edusched.service;

import com.edusched.dto.request.TeacherRequest;
import com.edusched.dto.response.DepartmentResponse;
import com.edusched.dto.response.TeacherResponse;
import com.edusched.entity.Department;
import com.edusched.entity.Teacher;
import com.edusched.exception.DuplicateResourceException;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.DepartmentRepository;
import com.edusched.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final DepartmentRepository departmentRepository;
    private final ModelMapper modelMapper;

    public List<TeacherResponse> getAll() {
        return teacherRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public TeacherResponse getById(Long id) {
        return toResponse(findTeacherById(id));
    }

    @Transactional
    public TeacherResponse create(TeacherRequest request) {
        if (teacherRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Teacher", "email", request.getEmail());
        }
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Teacher teacher = Teacher.builder()
                .name(request.getName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .specialization(request.getSpecialization())
                .department(dept)
                .maxLecturesPerDay(request.getMaxLecturesPerDay() != null ? request.getMaxLecturesPerDay() : 4)
                .availability(request.getAvailability())
                .status(request.getStatus() != null ? request.getStatus() : "active")
                .build();

        return toResponse(teacherRepository.save(teacher));
    }

    @Transactional
    public TeacherResponse update(Long id, TeacherRequest request) {
        Teacher teacher = findTeacherById(id);
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        teacher.setName(request.getName());
        teacher.setEmail(request.getEmail());
        teacher.setPhone(request.getPhone());
        teacher.setSpecialization(request.getSpecialization());
        teacher.setDepartment(dept);
        if (request.getMaxLecturesPerDay() != null) teacher.setMaxLecturesPerDay(request.getMaxLecturesPerDay());
        if (request.getAvailability() != null) teacher.setAvailability(request.getAvailability());
        if (request.getStatus() != null) teacher.setStatus(request.getStatus());

        return toResponse(teacherRepository.save(teacher));
    }

    @Transactional
    public void delete(Long id) {
        teacherRepository.delete(findTeacherById(id));
    }

    private Teacher findTeacherById(Long id) {
        return teacherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", id));
    }

    private TeacherResponse toResponse(Teacher teacher) {
        TeacherResponse resp = modelMapper.map(teacher, TeacherResponse.class);
        if (teacher.getDepartment() != null) {
            resp.setDepartment(modelMapper.map(teacher.getDepartment(), DepartmentResponse.class));
        }
        return resp;
    }
}
