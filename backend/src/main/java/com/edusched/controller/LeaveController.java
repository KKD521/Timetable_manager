package com.edusched.controller;

import com.edusched.dto.request.LeaveRequest;
import com.edusched.dto.response.LeaveResponse;
import com.edusched.enums.LeaveStatus;
import com.edusched.service.LeaveService;
import com.edusched.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/leave")
@RequiredArgsConstructor
@Tag(name = "Leave", description = "Teacher leave application and approval")
@SecurityRequirement(name = "bearerAuth")
public class LeaveController {

    private final LeaveService leaveService;

    @GetMapping
    @Operation(summary = "Get all leave applications")
    public ResponseEntity<ApiResponse<List<LeaveResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getAll()));
    }

    @GetMapping("/teacher/{teacherId}")
    @Operation(summary = "Get leave applications for a specific teacher")
    public ResponseEntity<ApiResponse<List<LeaveResponse>>> getByTeacher(
            @PathVariable Long teacherId) {
        return ResponseEntity.ok(ApiResponse.success(leaveService.getByTeacher(teacherId)));
    }

    @PostMapping
    @Operation(summary = "Apply for leave")
    public ResponseEntity<ApiResponse<LeaveResponse>> apply(
            @Valid @RequestBody LeaveRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Leave application submitted", leaveService.apply(request)));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Approve or reject a leave application (Admin only)")
    public ResponseEntity<ApiResponse<LeaveResponse>> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        LeaveStatus status = LeaveStatus.valueOf(body.getOrDefault("status", "PENDING").toUpperCase());
        String adminNote = body.get("adminNote");
        String substitute = body.get("substituteTeacherName");
        return ResponseEntity.ok(ApiResponse.success("Leave status updated",
                leaveService.updateStatus(id, status, adminNote, substitute)));
    }
}
