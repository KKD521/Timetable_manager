package com.edusched.service;

import com.edusched.dto.request.SubjectRequest;
import com.edusched.dto.response.DepartmentResponse;
import com.edusched.dto.response.SubjectResponse;
import com.edusched.entity.Department;
import com.edusched.entity.Subject;
import com.edusched.exception.DuplicateResourceException;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.DepartmentRepository;
import com.edusched.repository.SubjectRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final DepartmentRepository departmentRepository;
    private final ModelMapper modelMapper;

    public List<SubjectResponse> getAll() {
        return subjectRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public SubjectResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public SubjectResponse create(SubjectRequest request) {
        if (request.getCode() != null && subjectRepository.existsByCode(request.getCode())) {
            throw new DuplicateResourceException("Subject", "code", request.getCode());
        }
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Subject subject = Subject.builder()
                .name(request.getName())
                .code(request.getCode())
                .weeklyHours(request.getWeeklyHours())
                .type(request.getType())
                .semester(request.getSemester())
                .department(dept)
                .build();

        return toResponse(subjectRepository.save(subject));
    }

    @Transactional
    public SubjectResponse update(Long id, SubjectRequest request) {
        Subject subject = findById(id);
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        subject.setName(request.getName());
        subject.setCode(request.getCode());
        subject.setWeeklyHours(request.getWeeklyHours());
        subject.setType(request.getType());
        subject.setSemester(request.getSemester());
        subject.setDepartment(dept);

        return toResponse(subjectRepository.save(subject));
    }

    @Transactional
    public void delete(Long id) {
        subjectRepository.delete(findById(id));
    }

    private Subject findById(Long id) {
        return subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject", "id", id));
    }

    private SubjectResponse toResponse(Subject subject) {
        SubjectResponse resp = modelMapper.map(subject, SubjectResponse.class);
        if (subject.getDepartment() != null) {
            resp.setDepartment(modelMapper.map(subject.getDepartment(), DepartmentResponse.class));
        }
        return resp;
    }
}
