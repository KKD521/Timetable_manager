package com.edusched.service;

import com.edusched.dto.request.WorkingHoursRequest;
import com.edusched.dto.response.WorkingHoursResponse;
import com.edusched.entity.WorkingHours;
import com.edusched.exception.ResourceNotFoundException;
import com.edusched.repository.WorkingHoursRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class WorkingHoursService {

    private final WorkingHoursRepository workingHoursRepository;
    private final ModelMapper modelMapper;

    public List<WorkingHoursResponse> getAll() {
        return workingHoursRepository.findAll().stream()
                .map(w -> modelMapper.map(w, WorkingHoursResponse.class))
                .collect(Collectors.toList());
    }

    public WorkingHoursResponse getActive() {
        return workingHoursRepository.findAll().stream().findFirst()
                .map(w -> modelMapper.map(w, WorkingHoursResponse.class))
                .orElseThrow(() -> new ResourceNotFoundException("WorkingHours configuration not found"));
    }

    @Transactional
    public WorkingHoursResponse save(WorkingHoursRequest request) {
        // Upsert — keep only one working-hours config
        WorkingHours wh = workingHoursRepository.findAll().stream().findFirst()
                .orElse(new WorkingHours());

        wh.setStartTime(request.getStartTime());
        wh.setEndTime(request.getEndTime());
        wh.setLectureDuration(request.getLectureDuration());
        wh.setLunchStart(request.getLunchStart());
        wh.setLunchEnd(request.getLunchEnd());
        wh.setTeaBreakStart(request.getTeaBreakStart());
        wh.setTeaBreakEnd(request.getTeaBreakEnd());
        wh.setWorkingDays(request.getWorkingDays());

        return modelMapper.map(workingHoursRepository.save(wh), WorkingHoursResponse.class);
    }
}
