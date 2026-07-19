package com.edusched.controller;

import com.edusched.dto.request.WorkingHoursRequest;
import com.edusched.dto.response.WorkingHoursResponse;
import com.edusched.service.WorkingHoursService;
import com.edusched.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/working-hours")
@RequiredArgsConstructor
@Tag(name = "Working Hours", description = "Academic schedule configuration")
@SecurityRequirement(name = "bearerAuth")
public class WorkingHoursController {

    private final WorkingHoursService workingHoursService;

    @GetMapping
    @Operation(summary = "Get current working hours configuration")
    public ResponseEntity<ApiResponse<WorkingHoursResponse>> get() {
        return ResponseEntity.ok(ApiResponse.success(workingHoursService.getActive()));
    }

    @PutMapping
    @Operation(summary = "Save / update working hours configuration")
    public ResponseEntity<ApiResponse<WorkingHoursResponse>> save(
            @Valid @RequestBody WorkingHoursRequest request) {
        return ResponseEntity.ok(
                ApiResponse.success("Working hours saved", workingHoursService.save(request)));
    }
}
