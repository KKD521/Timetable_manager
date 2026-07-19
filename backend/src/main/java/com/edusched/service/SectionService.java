package com.edusched.service;

import com.edusched.dto.request.SectionRequest;
import com.edusched.dto.response.DepartmentResponse;
import com.edusched.dto.response.SectionResponse;
import com.edusched.entity.Department;
import com.edusched.entity.Section;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.DepartmentRepository;
import com.edusched.repository.SectionRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SectionService {

    private final SectionRepository sectionRepository;
    private final DepartmentRepository departmentRepository;
    private final ModelMapper modelMapper;

    public List<SectionResponse> getAll() {
        return sectionRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public SectionResponse getById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public SectionResponse create(SectionRequest request) {
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        Section section = Section.builder()
                .name(request.getName())
                .department(dept)
                .semester(request.getSemester())
                .strength(request.getStrength())
                .roomId(request.getRoomId())
                .build();

        return toResponse(sectionRepository.save(section));
    }

    @Transactional
    public SectionResponse update(Long id, SectionRequest request) {
        Section section = findById(id);
        Department dept = departmentRepository.findById(request.getDepartmentId())
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", request.getDepartmentId()));

        section.setName(request.getName());
        section.setDepartment(dept);
        section.setSemester(request.getSemester());
        section.setStrength(request.getStrength());
        section.setRoomId(request.getRoomId());

        return toResponse(sectionRepository.save(section));
    }

    @Transactional
    public void delete(Long id) {
        sectionRepository.delete(findById(id));
    }

    private Section findById(Long id) {
        return sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Section", "id", id));
    }

    private SectionResponse toResponse(Section section) {
        SectionResponse resp = modelMapper.map(section, SectionResponse.class);
        if (section.getDepartment() != null) {
            resp.setDepartment(modelMapper.map(section.getDepartment(), DepartmentResponse.class));
        }
        return resp;
    }
}
