package com.edusched.controller;

import com.edusched.dto.request.GenerateTimetableRequest;
import com.edusched.dto.response.TimetableResponse;
import com.edusched.service.TimetableService;
import com.edusched.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/timetable")
@RequiredArgsConstructor
@Tag(name = "Timetable", description = "Timetable generation and retrieval")
@SecurityRequirement(name = "bearerAuth")
public class TimetableController {

    private final TimetableService timetableService;

    @GetMapping
    @Operation(summary = "Get all timetable entries")
    public ResponseEntity<ApiResponse<List<TimetableResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getAll()));
    }

    @PostMapping("/generate")
    @Operation(summary = "Generate timetable for a section")
    public ResponseEntity<ApiResponse<List<TimetableResponse>>> generate(
            @Valid @RequestBody GenerateTimetableRequest request) {
        List<TimetableResponse> result = timetableService.generate(request);
        return ResponseEntity.ok(
                ApiResponse.success("Timetable generated successfully with " + result.size() + " entries", result));
    }

    @GetMapping("/section/{sectionId}")
    @Operation(summary = "Get timetable for a specific section")
    public ResponseEntity<ApiResponse<List<TimetableResponse>>> getBySectionId(
            @PathVariable Long sectionId) {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getBySectionId(sectionId)));
    }

    @GetMapping("/faculty/{teacherId}")
    @Operation(summary = "Get timetable for a specific teacher / faculty")
    public ResponseEntity<ApiResponse<List<TimetableResponse>>> getByTeacherId(
            @PathVariable Long teacherId) {
        return ResponseEntity.ok(ApiResponse.success(timetableService.getByTeacherId(teacherId)));
    }
}
