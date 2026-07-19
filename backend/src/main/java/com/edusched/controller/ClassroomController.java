package com.edusched.controller;

import com.edusched.dto.request.ClassroomRequest;
import com.edusched.dto.response.ClassroomResponse;
import com.edusched.service.ClassroomService;
import com.edusched.utils.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/classrooms")
@RequiredArgsConstructor
@Tag(name = "Classrooms", description = "Classroom management APIs")
@SecurityRequirement(name = "bearerAuth")
public class ClassroomController {

    private final ClassroomService classroomService;

    @GetMapping
    @Operation(summary = "Get all classrooms")
    public ResponseEntity<ApiResponse<List<ClassroomResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.success(classroomService.getAll()));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get classroom by ID")
    public ResponseEntity<ApiResponse<ClassroomResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(classroomService.getById(id)));
    }

    @PostMapping
    @Operation(summary = "Create a new classroom")
    public ResponseEntity<ApiResponse<ClassroomResponse>> create(
            @Valid @RequestBody ClassroomRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Classroom created", classroomService.create(request)));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update a classroom")
    public ResponseEntity<ApiResponse<ClassroomResponse>> update(
            @PathVariable Long id, @Valid @RequestBody ClassroomRequest request) {
        return ResponseEntity.ok(ApiResponse.success("Classroom updated", classroomService.update(id, request)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a classroom")
    public ResponseEntity<ApiResponse<Void>> delete(@PathVariable Long id) {
        classroomService.delete(id);
        return ResponseEntity.ok(ApiResponse.success("Classroom deleted", null));
    }
}
