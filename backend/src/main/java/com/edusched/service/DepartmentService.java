package com.edusched.service;

import com.edusched.dto.request.DepartmentRequest;
import com.edusched.dto.response.DepartmentResponse;
import com.edusched.entity.Department;
import com.edusched.exception.DuplicateResourceException;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.DepartmentRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final ModelMapper modelMapper;

    public List<DepartmentResponse> getAll() {
        return departmentRepository.findAll().stream()
                .map(d -> modelMapper.map(d, DepartmentResponse.class))
                .collect(Collectors.toList());
    }

    public DepartmentResponse getById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        return modelMapper.map(dept, DepartmentResponse.class);
    }

    @Transactional
    public DepartmentResponse create(DepartmentRequest request) {
        if (departmentRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Department", "name", request.getName());
        }
        Department dept = modelMapper.map(request, Department.class);
        return modelMapper.map(departmentRepository.save(dept), DepartmentResponse.class);
    }

    @Transactional
    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        modelMapper.map(request, dept);
        return modelMapper.map(departmentRepository.save(dept), DepartmentResponse.class);
    }

    @Transactional
    public void delete(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department", "id", id));
        departmentRepository.delete(dept);
    }
}
