package com.edusched.service;

import com.edusched.dto.request.ClassroomRequest;
import com.edusched.dto.response.ClassroomResponse;
import com.edusched.entity.Classroom;
import com.edusched.exception.DuplicateResourceException;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.ClassroomRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ClassroomService {

    private final ClassroomRepository classroomRepository;
    private final ModelMapper modelMapper;

    public List<ClassroomResponse> getAll() {
        return classroomRepository.findAll().stream()
                .map(c -> modelMapper.map(c, ClassroomResponse.class))
                .collect(Collectors.toList());
    }

    public ClassroomResponse getById(Long id) {
        return modelMapper.map(findById(id), ClassroomResponse.class);
    }

    @Transactional
    public ClassroomResponse create(ClassroomRequest request) {
        if (classroomRepository.existsByRoomNumber(request.getRoomNumber())) {
            throw new DuplicateResourceException("Classroom", "roomNumber", request.getRoomNumber());
        }
        Classroom classroom = modelMapper.map(request, Classroom.class);
        return modelMapper.map(classroomRepository.save(classroom), ClassroomResponse.class);
    }

    @Transactional
    public ClassroomResponse update(Long id, ClassroomRequest request) {
        Classroom classroom = findById(id);
        modelMapper.map(request, classroom);
        return modelMapper.map(classroomRepository.save(classroom), ClassroomResponse.class);
    }

    @Transactional
    public void delete(Long id) {
        classroomRepository.delete(findById(id));
    }

    private Classroom findById(Long id) {
        return classroomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Classroom", "id", id));
    }
}
