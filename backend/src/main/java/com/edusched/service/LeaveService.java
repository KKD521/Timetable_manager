package com.edusched.service;

import com.edusched.dto.request.LeaveRequest;
import com.edusched.dto.response.LeaveResponse;
import com.edusched.dto.response.TeacherResponse;
import com.edusched.entity.Leave;
import com.edusched.entity.Teacher;
import com.edusched.enums.LeaveStatus;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.LeaveRepository;
import com.edusched.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveService {

    private final LeaveRepository leaveRepository;
    private final TeacherRepository teacherRepository;
    private final ModelMapper modelMapper;

    public List<LeaveResponse> getAll() {
        return leaveRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<LeaveResponse> getByTeacher(Long teacherId) {
        return leaveRepository.findByTeacherId(teacherId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public LeaveResponse apply(LeaveRequest request) {
        Teacher teacher = teacherRepository.findById(request.getTeacherId())
                .orElseThrow(() -> new ResourceNotFoundException("Teacher", "id", request.getTeacherId()));

        Leave leave = Leave.builder()
                .teacher(teacher)
                .date(request.getDate())
                .reason(request.getReason())
                .status(LeaveStatus.PENDING)
                .build();

        return toResponse(leaveRepository.save(leave));
    }

    @Transactional
    public LeaveResponse updateStatus(Long id, LeaveStatus status, String adminNote, String substituteTeacherName) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave", "id", id));
        leave.setStatus(status);
        if (adminNote != null) leave.setAdminNote(adminNote);
        if (substituteTeacherName != null) leave.setSubstituteTeacherName(substituteTeacherName);
        return toResponse(leaveRepository.save(leave));
    }

    private LeaveResponse toResponse(Leave leave) {
        LeaveResponse resp = modelMapper.map(leave, LeaveResponse.class);
        if (leave.getTeacher() != null) {
            resp.setTeacher(modelMapper.map(leave.getTeacher(), TeacherResponse.class));
        }
        return resp;
    }
}
